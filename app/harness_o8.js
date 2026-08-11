function logAudit(action, targetWid, targetLabel, summary){
  STATE.auditLog = STATE.auditLog || [];
  STATE.auditLog.unshift({
    id: 'al'+Date.now()+Math.random().toString(36).slice(2,7),
    ts: Date.now(),
    actor: STATE.username || (STATE.role||'system'),
    action: action,
    wid: targetWid || null,
    targetLabel: targetLabel || '',
    summary: summary || ''
  });
  if(STATE.auditLog.length>500) STATE.auditLog.length=500;
}

function ownerActivityLogEntries(widFilter){
  var log=STATE.auditLog||[];
  if(!widFilter || widFilter==='all') return log;
  return log.filter(function(e){ return e.wid===widFilter; });
}

function ownerSaveWholesaler(wid,isNew){
  var name=document.getElementById('ow_name').value||'Untitled';
  var cat=document.getElementById('ow_cat').value||'—';
  var loc=document.getElementById('ow_loc').value||'—';
  var plan=((document.getElementById('ow_plan')||{}).value||'').trim();
  var paidUntil=((document.getElementById('ow_paiduntil')||{}).value||'').trim();
  var isPublic=!!((document.getElementById('ow_public')||{}).checked);
  /* O8: capture the BEFORE state (edit only) so the audit entry can name
     exactly which fields changed. Billing fields (plan/paidUntil) are
     reported as "changed", never with their actual value -- same masking
     rule the research spec calls out by name for sensitive fields. */
  var before = isNew ? null : wholesaler(wid);
  var beforeSnap = before ? {name:before.name, cat:before.cat, loc:before.loc, plan:before.plan, paidUntil:before.paidUntil, public:before.public} : null;
  if(isNew){ STATE.wholesalers.push({id:wid,name:name,cat:cat,loc:loc,active:true,plan:plan,paidUntil:paidUntil,public:isPublic});
    STATE.products[wid]=STATE.products[wid]||[]; STATE.catalogs[wid]=STATE.catalogs[wid]||[]; STATE.invMoves[wid]=STATE.invMoves[wid]||[]; }
  else { var w=wholesaler(wid); if(w){ w.name=name; w.cat=cat; w.loc=loc; w.plan=plan; w.paidUntil=paidUntil; w.public=isPublic; } }
  renderOwner(); toast(isNew?'Wholesaler added — set up their login below.':'Saved.'); flashSaved();
  if(isNew){
    logAudit('wholesaler_created', wid, name, 'Added wholesaler '+name+' ('+cat+', '+loc+')'+((plan||paidUntil)?' — billing details set.':'.'));
  } else if(beforeSnap){
    var changed=[];
    if(beforeSnap.name!==name) changed.push('name');
    if(beforeSnap.cat!==cat) changed.push('category');
    if(beforeSnap.loc!==loc) changed.push('location');
    if(beforeSnap.plan!==plan || beforeSnap.paidUntil!==paidUntil) changed.push('billing details'); /* masked -- values never logged */
    var parts=[]; if(changed.length) parts.push(changed.join(', ')+' changed');
    if(!!beforeSnap.public!==isPublic) parts.push(isPublic?'made public':'made non-public');
    if(parts.length) logAudit('wholesaler_updated', wid, name, 'Updated '+name+' — '+parts.join('; ')+'.');
  }
  /* new wholesalers go straight back into the edit sheet (now isNew=false) so the
     login section appears immediately, instead of dead-ending on a closed sheet. */
  if(isNew) ownerEditWholesaler(wid); else closeSheet();
}

function approveWholesalerSignup(id){
  var r=(STATE.wholesalerSignups||[]).filter(function(x){return x.id===id;})[0]; if(!r) return;
  r.status='approved'; r.approvedAt=Date.now();
  if(typeof persist==='function') persist();
  renderOwner(); toast('Approved — finish setting them up below.'); flashSaved();
  logAudit('signup_approved', null, r.name, 'Approved wholesaler application from '+r.name+'.');
  ownerEditWholesaler(null, { name:r.name, cat:r.cat, loc:r.loc });
}

function declineWholesalerSignup(id){
  var r=(STATE.wholesalerSignups||[]).filter(function(x){return x.id===id;})[0]; if(!r) return;
  r.status='declined';
  if(typeof persist==='function') persist();
  renderOwner(); toast('Declined.'); flashSaved();
  logAudit('signup_declined', null, r.name, 'Declined wholesaler application from '+r.name+'.');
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
  logAudit('deactivated', id, w.name, 'Deactivated '+w.name+' — '+reason);
}

function ownerToggleActive(id, fromProfile){
  var w=STATE.wholesalers.filter(function(x){return x.id===id;})[0]; if(!w) return;
  if(w.active){ openDeactivateWholesaler(id, fromProfile); return; }
  w.active=true; w.deactivatedReason=null; w.deactivatedAt=null; w.deactivatedBy=null;
  renderOwner(); if(fromProfile) ownerOpenProfile(id);
  toast('Reactivated.'); flashSaved();
  syncWholesalerActiveToRealTable(id, true);
  logAudit('reactivated', id, w.name, 'Reactivated '+w.name+'.');
}

function wholesaler(id){ return STATE.wholesalers.filter(function(w){return w.id===id;})[0]; }

function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }

function esc2(s){ return typeof esc==='function' ? esc(s) : String(s==null?'':s); }

function exportAuditLogCSV(){
  var s=STATE.onav||{}; var entries=ownerActivityLogEntries(s.actF||'all');
  if(!entries.length){ toast('No activity to export'); return; }
  var rows=[['When','Actor','Action','Wholesaler','Summary']];
  entries.forEach(function(e){
    rows.push([new Date(e.ts).toLocaleString(), e.actor||'', e.action||'', e.targetLabel||'', e.summary||'']);
  });
  downloadCSV(rows, 'activity-log.csv');
}

function auditActionLabel(action){
  var labels={
    deactivated:'Deactivated', reactivated:'Reactivated',
    wholesaler_created:'Wholesaler added', wholesaler_updated:'Wholesaler updated',
    login_created:'Login created', login_reset:'Login reset',
    signup_approved:'Application approved', signup_declined:'Application declined'
  };
  return labels[action] || action || 'Activity';
}

function ownerActivityLogView(){
  var s=STATE.onav||{}; var f=s.actF||'all';
  var entries=ownerActivityLogEntries(f);
  var opts='<option value="all">All wholesalers</option>'+STATE.wholesalers.map(function(w){
    return '<option value="'+esc2(w.id)+'"'+(f===w.id?' selected':'')+'>'+esc2(w.name)+'</option>';
  }).join('');
  var head='<div class="row" style="border:none;padding:0 0 10px;gap:8px;">'
    +'<select onchange="setOwnerActivityFilter(this.value)" style="flex:1;">'+opts+'</select>'
    +'<button class="sbtn" style="flex:none;" onclick="exportAuditLogCSV()">Export CSV</button></div>';
  if(!entries.length) return head+'<div class="card"><div class="empty">No activity logged yet'+(f!=='all'?' for this wholesaler':'')+'.</div></div>';
  var html=head;
  entries.forEach(function(e){
    html+='<div class="card" style="padding:10px 14px;"><div class="row" style="border:none;padding:0;">'
      +'<div class="grow"><div class="n" style="font-size:13px;">'+esc(auditActionLabel(e.action))+(e.targetLabel?' <span class="muted">— '+esc(e.targetLabel)+'</span>':'')+'</div>'
      +'<div style="font-size:13px;margin-top:2px;">'+esc(e.summary)+'</div>'
      +'<small>'+esc(new Date(e.ts).toLocaleString())+' · by '+esc(e.actor||'—')+'</small></div></div></div>';
  });
  return html;
}

module.exports = {logAudit, ownerActivityLogEntries, ownerSaveWholesaler, approveWholesalerSignup, declineWholesalerSignup, confirmDeactivateWholesaler, ownerToggleActive, wholesaler, esc, esc2, exportAuditLogCSV, auditActionLabel, ownerActivityLogView};

