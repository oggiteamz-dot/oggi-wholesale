function ownerToggleActive(id, fromProfile){
  var w=STATE.wholesalers.filter(function(x){return x.id===id;})[0]; if(!w) return;
  if(w.active){ openDeactivateWholesaler(id, fromProfile); return; }
  w.active=true; w.deactivatedReason=null; w.deactivatedAt=null; w.deactivatedBy=null;
  renderOwner(); if(fromProfile) ownerOpenProfile(id);
  toast('Reactivated.'); flashSaved();
  syncWholesalerActiveToRealTable(id, true);
}

function openDeactivateWholesaler(id, fromProfile){
  var w=STATE.wholesalers.filter(function(x){return x.id===id;})[0]; if(!w) return;
  var s=document.getElementById('sheetBody');
  s.innerHTML='<div class="grab"></div><div class="h1">Deactivate '+esc(w.name)+'</div>'
    +'<p class="muted">They\'ll be signed out immediately (and any future sign-in blocked) and hidden from buyers. The reason is shown to them when they try to sign in — give one worth reading.</p>'
    +'<div class="field"><label>Reason</label><textarea id="deact_reason" rows="3" placeholder="e.g. Overdue on payment since June, or Account closed at their own request"></textarea></div>'
    +'<button class="btn" onclick="confirmDeactivateWholesaler(\''+id+'\','+(fromProfile?'true':'false')+')">Deactivate</button>'
    +'<button class="btn ghost" style="margin-top:10px;" onclick="'+(fromProfile?('ownerOpenProfile(\''+id+'\')'):'closeSheet()')+'">Cancel</button>';
  document.getElementById('sheet').classList.add('show');
}

function confirmDeactivateWholesaler(id, fromProfile){
  var w=STATE.wholesalers.filter(function(x){return x.id===id;})[0]; if(!w) return;
  var reason=((document.getElementById('deact_reason')||{}).value||'').trim();
  if(!reason){ toast('Enter a reason — it\'s shown to them when they try to sign in.'); return; }
  w.active=false; w.deactivatedReason=reason; w.deactivatedAt=Date.now(); w.deactivatedBy=STATE.username||'owner';
  renderOwner();
  if(fromProfile) ownerOpenProfile(id); else closeSheet();
  toast('Deactivated.'); flashSaved();
  syncWholesalerActiveToRealTable(id, false);
}

async function enforceWholesalerActive(){
  if((STATE.role!=='wholesaler' && STATE.role!=='sales') || !STATE.wid) return;
  var w=wholesaler(STATE.wid);
  if(!w || w.active!==false) return;
  var msg='This account has been deactivated.'+(w.deactivatedReason?(' Reason: '+w.deactivatedReason+'.'):'')+' Contact the platform owner if you believe this is a mistake.';
  await signOut();
  var errEl=document.getElementById('lg_err'); if(errEl) errEl.textContent=msg;
}

function syncWholesalerActiveToRealTable(wid, active){
  try{
    if(!sb || typeof sb.from!=='function') return;
    sb.from('wholesalers').update({active:active}).eq('wid', wid).then(function(){}, function(){});
  }catch(e){}
}

async function signOut(){
  STATE.authed=false; STATE.role=null; STATE.wid=null; STATE.previewWid=null;
  document.getElementById('login').style.display='flex';
  document.getElementById('util').style.display='none';
  document.getElementById('appwrap').style.display='none';
  document.getElementById('lg_pass').value="";
  if(sb){ try{ await sb.auth.signOut(); }catch(e){} }
  if(typeof persist==='function') persist();
}

function buyerCanBrowse(wid){ var w=wholesaler(wid); if(!w || w.active===false) return false; return (STATE.buyer.connected.indexOf(wid)>=0) || wholesalerIsPublic(w); }

function buyerVisibleWholesalerIds(){
  var conn=((STATE.buyer&&STATE.buyer.connected)||[]).filter(function(id){ var w=wholesaler(id); return w && w.active!==false; });
  var pub=STATE.wholesalers.filter(function(w){ return wholesalerIsPublic(w) && w.active!==false; }).map(function(w){return w.id;});
  var set={}; conn.concat(pub).forEach(function(id){ set[id]=true; });
  return Object.keys(set);
}

function openSupplier(wid){
  /* O9: applies UNCONDITIONALLY, before the connected/public branch below --
     an ALREADY-connected buyer skips that branch entirely (the condition is
     STATE.buyer.connected.indexOf(wid)<0), so without this explicit check
     first, an existing customer of a since-deactivated wholesaler could
     still open and order from their catalog same as always. */
  var _w=wholesaler(wid);
  if(!_w || _w.active===false){ toast('This supplier is currently inactive.'); return; }
  if(STATE.role!=='sales' && !STATE.previewWid && STATE.buyer.connected.indexOf(wid)<0){
    if(!buyerCanBrowse(wid)){ toast('Request access first.'); return; }
    STATE.buyer.connected.push(wid);   /* Omni Access / any public wholesaler -- silent first-open connect, no approval needed */
  }
  /* Jul 25 — a client the wholesaler has blocked can no longer even open the catalog (restores the
     old Client Manager's Active/Blocked field). salesUse() carries the equivalent check for reps. */
  if(STATE.role!=='sales' && !STATE.previewWid && clientBlocked(wid,STATE.buyer.name)){ toast('This wholesaler has paused your account. Contact them directly.'); return; }
  var launched=(STATE.catalogs[wid]||[]).filter(function(c){return c.launched;});
  if(launched.length===1){ openCatalog(wid,launched[0].id); return; }
  STATE.bnav.screen="catalogs"; STATE.bnav.wid=wid; renderBuyer(); window.scrollTo(0,0);
}

function wholesalerIsPublic(w){ return !!(w && w.public); }

function wholesaler(id){ return STATE.wholesalers.filter(function(w){return w.id===id;})[0]; }

function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }

async function placeOrder(){ var c=STATE.cart; if(c.lines.length===0)return;
  /* O9 (2 Aug 2026, found by independent review) — final safety net: a
     favorited product, a deep-linked product page, or a cart built before
     the wholesaler was deactivated can all still reach this function
     without ever passing through openSupplier's own block. This is the one
     point every cart checkout actually creates a real order, so it's the
     right place to catch what an earlier UI entry point missed — same
     defense-in-depth reasoning as the clientBlocked/MOQ checks right below. */
  var _pw=wholesaler(c.wid); if(_pw && _pw.active===false){ toast('This supplier is currently inactive — the order can\'t be placed.'); return; }
  /* Jul 25 — final safety net: refuse a blocked client's order even if some other entry point
     missed it (openSupplier/salesUse already stop them earlier; this is defense in depth). */
  if(clientBlocked(c.wid, activeClientName())){ toast('This account is blocked by the wholesaler.'); return; }
  /* Jul 26 — final safety net for per-product MOQ: addToCart already blocks a
     below-minimum line at the source, but a product's MOQ may have been
     raised by the wholesaler AFTER the line was added -- never trust the
     cart snapshot at submit time (same reasoning as the clientBlocked check
     above it). */
  var belowMoq=c.lines.filter(function(l){ var lp=findProduct(c.wid,l.pid); return lp && moqRemaining(lp,l.pcs)>0; });
  if(belowMoq.length){ var bm=belowMoq[0]; var bmp=findProduct(c.wid,bm.pid); toast(bm.name+' needs at least '+productMoq(bmp)+' pcs — please update the quantity.'); return; }
  /* restored: require buyer contact so the wholesaler can reach them */
  var nm=((document.getElementById('cust_name')||{}).value||'').trim();
  var sh=((document.getElementById('cust_shop')||{}).value||'').trim();
  var ph=((document.getElementById('cust_phone')||{}).value||'').trim();
  if(!nm||!ph){ toast('Please add your name and phone.'); return; }
  var pcs=0,total=0; c.lines.forEach(function(l){pcs+=l.pcs;total+=l.total;});
  var oid="o"+Date.now();
  toast('Sending…');
  /* upload each line's voice note (proper storage) → keep only the short URL on the order */
  var outLines=[];
  for(var i=0;i<c.lines.length;i++){ var l=c.lines[i];
    var vurl = l.voiceId ? await uploadVoice(oid, i, AUDIO_BLOBS[l.voiceId]) : '';
    /* keep pid on each line so inventory can attribute the sale to the right product/variant */
    /* B2 — one out-line per colour. The note and the voice note belong to the
       line as a whole, so they ride on the first colour only; duplicating them
       would show the wholesaler the same voice message several times over. */
    var _sp=lineColourSplit(findProduct(c.wid,l.pid), l);
    _sp.forEach(function(part, k){
      outLines.push({ c:part.c, q:part.q, pid:l.pid, note:(k===0?(l.note||''):''), voice:(k===0?vurl:'') });
    });
  }
  var buyerName=(STATE.role==='sales'&&STATE.sales)?STATE.sales.name:STATE.buyer.name;
  /* Jul 25 (regression-sweep item #7) — the old Orders Viewer tracked WHICH rep sold an order as
     its own field, separate from which client it's for; the 2.0 rewrite only ever kept the client.
     STATE.username already holds the logged-in rep's own identity (set at login) — just wasn't
     being written onto the order. Empty string for a direct buyer order (not a rep sale). */
  var repName=(STATE.role==='sales')?(STATE.username||''):'';
  STATE.orders.unshift({ id:oid, wid:c.wid, buyer:buyerName, rep:repName, cust:{name:nm,shop:sh,phone:ph}, when:"Just now", pcs:pcs, total:total, status:"new", lines:outLines, note:(c.note||'') });
  c.lines.forEach(function(l){ if(l.voiceId) delete AUDIO_BLOBS[l.voiceId]; });
  /* Salesperson item 5 (Jul 26) -- when a rep submits, reset THAT client's
     own held cart in STATE.salesCarts (not just the STATE.cart pointer),
     so a just-submitted order doesn't linger as a stale draft the next
     time this rep switches back to this client. */
  if(STATE.role==='sales' && STATE.sales && STATE.sales.name){
    STATE.salesCarts = STATE.salesCarts || {};
    STATE.salesCarts[STATE.sales.name] = {wid:null,lines:[]};
    STATE.cart = STATE.salesCarts[STATE.sales.name];
  } else {
    STATE.cart={wid:null,lines:[]};
  }
  persist();
  var ce=document.getElementById('cele'); if(ce){ ce.classList.add('show'); setTimeout(function(){ce.classList.remove('show');},2200); }
  setTimeout(function(){ STATE.bnav.tab="home"; STATE.bnav.screen="home"; renderBuyer(); },900);
}

function submitBuyerReorder(){
  /* Buyer-initiated twin of submitReorder -- same drop rules (zero-qty /
     archived / deleted lines never make it into the new order), same
     reorderLinePrice discount application, and returns to buyerHome rather
     than re-rendering the seller console.
     Salesperson item 6 (Jul 26) fix -- rep attribution was hardcoded to
     rep:'' regardless of role, silently dropping a rep's orders out of
     items 2/3's rep-scoped views once (1) above let a rep reach this path
     at all. Now computed the same way placeOrder() already does. */
  var d=STATE.reorderDraft; if(!d) return;
  /* O9 (2 Aug 2026, found by independent review) — this is a SEPARATE
     order-creation path from placeOrder() (favorites bulk-add, "usual
     order," and reorder-from-history all funnel through here, pushing
     straight to STATE.orders without ever touching the cart or
     openSupplier). Needs its own copy of the same final safety net. */
  var _pw=wholesaler(d.wid); if(_pw && _pw.active===false){ toast('This supplier is currently inactive — the order can\'t be placed.'); STATE.reorderDraft=null; closeSheet(); return; }
  var keep=d.lines.filter(function(l){ var p=findProduct(d.wid,l.pid); return (+l.q||0)>0 && p && !p.archived; });
  if(!keep.length){ toast('Add at least one item with a quantity.'); return; }
  var pcs=0,total=0;
  var outLines=keep.map(function(l){
    var p=findProduct(d.wid,l.pid); var price=reorderLinePrice(d.wid,d.buyer,p);
    pcs+=(+l.q||0); total+=(+l.q||0)*price;
    return { c:l.c, q:+l.q, pid:l.pid, note:'', voice:'' };
  });
  var oid='o'+Date.now();
  var repName=(STATE.role==='sales')?(STATE.username||''):'';
  var fromUsual=!!d.usualOrder;                                  /* item 6 -- rep-curated usual-order load */
  var fromFavorites=!fromUsual && !d.srcId;   /* item 10 -- favorites bulk-add reuses this same submit path with no source order */
  STATE.orders.unshift({ id:oid, wid:d.wid, buyer:d.buyer, rep:repName, cust:d.cust||{}, when:'Just now', pcs:pcs, total:total, status:'new', lines:outLines, reorderOf:d.srcId });
  STATE.reorderDraft=null;
  closeSheet();
  STATE.bnav.tab='home'; STATE.bnav.screen='home';
  var msg = fromUsual ? ('Order sent — from '+esc(d.buyer)+"'s usual order.")
          : fromFavorites ? 'Order sent — added from your favorites.'
          : 'Order sent — reordered from your last order.';
  renderBuyer(); toast(msg); flashSaved();
}

module.exports = {ownerToggleActive, openDeactivateWholesaler, confirmDeactivateWholesaler, enforceWholesalerActive, syncWholesalerActiveToRealTable, signOut, buyerCanBrowse, buyerVisibleWholesalerIds, openSupplier, wholesalerIsPublic, wholesaler, esc, placeOrder, submitBuyerReorder};

