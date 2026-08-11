// Standalone logic test for the 2 Aug 2026 overnight fix, CODE-TRUTH item O9
// ("deactivation reason + notice — ABSENT, only a bare on/off"). Uses the REAL
// extracted function bodies from the modified index.html (harness_o9.js), not
// reimplementations.
var pass = 0, fail = 0;
function ok(cond, label){ if(cond){ pass++; } else { fail++; console.log('FAIL:', label); } }

var STATE, elVals, toasts, renders, saves, sheetShown, sheetClosed, catalogOpens, signOuts, authSignOuts;
function el(id, val){ elVals[id] = { value: val }; }
global.document = {
  getElementById: function(id){
    if(id==='sheetBody') return { innerHTML: '' };
    if(id==='sheet') return { classList: { add: function(){ sheetShown = true; } } };
    if(id==='lg_err') return elVals._errEl || (elVals._errEl = { textContent:'' });
    if(id==='login') return { style:{} };
    if(id==='util') return { style:{} };
    if(id==='appwrap') return { style:{} };
    if(id==='lg_pass') return { value:'' };
    return elVals[id] || null;
  }
};
global.toast = function(m){ toasts.push(m); };
global.renderOwner = function(){ renders++; };
global.renderBuyer = function(){ renders++; };
global.flashSaved = function(){ saves++; };
global.closeSheet = function(){ sheetClosed = true; };
global.clientBlocked = function(){ return false; };
global.openCatalog = function(wid,cid){ catalogOpens.push([wid,cid]); };
global.window = { scrollTo: function(){} };
global.persist = function(){};

function resetGlobals(){
  toasts=[]; renders=0; saves=0; elVals={}; sheetShown=false; sheetClosed=false; catalogOpens=[]; signOuts=0; authSignOuts=0;
  STATE = {
    role: 'buyer', wid: null, previewWid: null,
    wholesalers: [
      { id:'w1', name:'Active Co', cat:'Menswear', active:true, public:true },
      { id:'w2', name:'Shut Down Co', cat:'Shoes', active:false, deactivatedReason:'Overdue on payment since June', public:true }
    ],
    buyer: { name:'SQUARE Retail', connected:['w1','w2'] },
    catalogs: { w1:[{id:'c1',launched:true}], w2:[{id:'c2',launched:true}] },
    bnav: {},
    authed: true, username: 'w2-user'
  };
  global.STATE = STATE;
  global.sb = { auth: { signOut: function(){ authSignOuts++; return Promise.resolve({}); } } };
}

var F = require('./harness_o9.js');
for (var k in F) global[k] = F[k];

// ===== ownerToggleActive / openDeactivateWholesaler / confirmDeactivateWholesaler =====
(function(){
  resetGlobals();
  // deactivating an ACTIVE wholesaler opens the reason sheet, does NOT flip active yet
  ownerToggleActive('w1');
  ok(STATE.wholesalers[0].active===true, 'ownerToggleActive: deactivating does not flip .active until a reason is confirmed');
  ok(sheetShown===true, 'ownerToggleActive: deactivating opens the reason-capture sheet');
  ok(renders===0 && saves===0, 'ownerToggleActive: no render/save fires just from opening the sheet');

  // confirming with a BLANK reason refuses
  el('deact_reason', '   ');
  confirmDeactivateWholesaler('w1');
  ok(STATE.wholesalers[0].active===true, 'confirmDeactivateWholesaler: a blank/whitespace-only reason never deactivates');
  ok(toasts[toasts.length-1].indexOf('Enter a reason')>=0, 'confirmDeactivateWholesaler: clear toast asking for a reason');

  // confirming with a real reason deactivates for real
  el('deact_reason', 'Overdue on payment since June');
  confirmDeactivateWholesaler('w1');
  ok(STATE.wholesalers[0].active===false, 'confirmDeactivateWholesaler: a real reason actually deactivates');
  ok(STATE.wholesalers[0].deactivatedReason==='Overdue on payment since June', 'confirmDeactivateWholesaler: reason stored verbatim');
  ok(typeof STATE.wholesalers[0].deactivatedAt==='number', 'confirmDeactivateWholesaler: deactivatedAt timestamp recorded');
  ok(sheetClosed===true && renders===1 && saves===1, 'confirmDeactivateWholesaler: closes the sheet, renders, saves');

  // reactivating needs no reason, clears the deactivation record
  ownerToggleActive('w1');
  ok(STATE.wholesalers[0].active===true, 'ownerToggleActive: reactivating flips .active immediately, no sheet needed');
  ok(STATE.wholesalers[0].deactivatedReason===null && STATE.wholesalers[0].deactivatedAt===null, 'ownerToggleActive: reactivating clears the deactivation record');
})();

// ===== enforceWholesalerActive: the actual enforcement (not just a UI label) =====
(function(){
  resetGlobals();
  STATE.role='wholesaler'; STATE.wid='w1';   // w1 is active
  return enforceWholesalerActive().then(function(){
    ok(authSignOuts===0, 'enforceWholesalerActive: an ACTIVE wholesaler is never signed out');
    ok(STATE.authed===true, 'enforceWholesalerActive: session left alone for an active wholesaler');

    resetGlobals();
    STATE.role='wholesaler'; STATE.wid='w2';   // w2 is inactive, has a reason
    return enforceWholesalerActive().then(function(){
      ok(authSignOuts===1, 'enforceWholesalerActive: an INACTIVE wholesaler session is signed out for real (calls the real supabase signOut)');
      ok(STATE.authed===false && STATE.role===null, 'enforceWholesalerActive: STATE session actually cleared, not just a toast');
      ok(elVals._errEl.textContent.indexOf('deactivated')>=0 && elVals._errEl.textContent.indexOf('Overdue on payment since June')>=0,
        'enforceWholesalerActive: the login error shows the deactivation reason verbatim: '+elVals._errEl.textContent);

      // non-wholesaler roles and a missing wid are safe no-ops
      resetGlobals(); STATE.role='buyer';
      return enforceWholesalerActive().then(function(){
        ok(authSignOuts===0, 'enforceWholesalerActive: a buyer session is never touched');
      });
    });
  });
})()

// ===== buyerCanBrowse / buyerVisibleWholesalerIds: inactive overrides connected AND public =====
.then(function(){
  resetGlobals();
  ok(buyerCanBrowse('w1')===true, 'buyerCanBrowse: an active, connected, public wholesaler is browsable');
  ok(buyerCanBrowse('w2')===false, 'buyerCanBrowse: an INACTIVE wholesaler is never browsable, even though connected AND public');
  ok(buyerCanBrowse('nope')===false, 'buyerCanBrowse: an unknown id is safely false, not a crash');

  var ids = buyerVisibleWholesalerIds();
  ok(ids.indexOf('w1')>=0, 'buyerVisibleWholesalerIds: an active public wholesaler is visible');
  ok(ids.indexOf('w2')<0, 'buyerVisibleWholesalerIds: an inactive wholesaler is EXCLUDED even though the buyer is already connected to it: '+JSON.stringify(ids));

  // inactive-but-connected, NOT public -- still excluded (connected alone isn't enough once inactive)
  STATE.wholesalers[1].public = false;
  var ids2 = buyerVisibleWholesalerIds();
  ok(ids2.indexOf('w2')<0, 'buyerVisibleWholesalerIds: inactive + connected + not-public is still excluded');
})

// ===== openSupplier: the unconditional hard block, regardless of connection status =====
.then(function(){
  resetGlobals();
  // w2 is inactive AND already connected -- the exact case the old code would
  // have let straight through (the connected-check branch is skipped entirely
  // when already connected, so only an explicit unconditional check catches this)
  openSupplier('w2');
  ok(toasts[toasts.length-1]==='This supplier is currently inactive.', 'openSupplier: an inactive, ALREADY-CONNECTED supplier is still blocked (the real-world bug this fix closes)');
  ok(catalogOpens.length===0, 'openSupplier: never opens the catalog for an inactive supplier');
  ok(STATE.bnav.wid===undefined, 'openSupplier: bnav is never pointed at the inactive supplier');

  // w1 is active and connected -- normal flow still works, single launched catalog opens directly
  openSupplier('w1');
  ok(catalogOpens.length===1 && catalogOpens[0][0]==='w1' && catalogOpens[0][1]==='c1', 'openSupplier: an active supplier with one launched catalog opens it directly (regression, unaffected by this fix)');

  // unknown wholesaler id -- safe, no crash
  resetGlobals();
  var threw=false;
  try{ openSupplier('ghost'); }catch(e){ threw=true; }
  ok(!threw, 'openSupplier: an unknown wholesaler id does not crash');
  ok(toasts[toasts.length-1]==='This supplier is currently inactive.', 'openSupplier: an unknown id is treated the same as inactive (fails safe, never assumes active)');
})

// ===== ownerToggleActive/openDeactivateWholesaler/confirmDeactivateWholesaler:
// the fromProfile fix (independent review found the profile-view's chained
// "ownerToggleActive();ownerOpenProfile()" onclick would overwrite the
// reason-capture sheet with the profile view in the same click, before the
// owner ever saw it) =====
.then(function(){
  resetGlobals();
  var profileOpens = [];
  global.ownerOpenProfile = function(id){ profileOpens.push(id); };

  // deactivating from the LIST view (no fromProfile) -- sheet stays up, no profile re-open
  openDeactivateWholesaler('w1');
  ok(sheetShown===true, 'openDeactivateWholesaler: sheet shown for the plain list-view path');
  ok(profileOpens.length===0, 'openDeactivateWholesaler: list-view path never re-opens a profile (nothing to overwrite the sheet)');

  // confirming from the list view: closes the sheet, doesn't reopen a profile
  el('deact_reason','Closed shop');
  confirmDeactivateWholesaler('w1');
  ok(sheetClosed===true && profileOpens.length===0, 'confirmDeactivateWholesaler: list-view path closes the sheet plainly (regression, matches pre-fix behavior)');

  // deactivating FROM the profile view: the reason sheet must NOT be
  // immediately clobbered by a re-render of the profile (the actual bug)
  resetGlobals(); profileOpens=[]; global.ownerOpenProfile = function(id){ profileOpens.push(id); };
  openDeactivateWholesaler('w1', true);
  ok(sheetShown===true, 'openDeactivateWholesaler: sheet shown for the from-profile path too');
  ok(profileOpens.length===0, 'openDeactivateWholesaler: opening the reason form from a profile does NOT immediately re-open (and clobber) the profile in the same call');

  // confirming from the profile: returns to a (now refreshed) profile view
  // instead of just closeSheet()
  el('deact_reason','Overdue');
  confirmDeactivateWholesaler('w1', true);
  ok(profileOpens.length===1 && profileOpens[0]==='w1', 'confirmDeactivateWholesaler: from-profile path returns to the profile (showing the now-updated Inactive state + reason), not a bare closeSheet');

  // reactivating from the profile also returns to the profile
  resetGlobals(); profileOpens=[]; global.ownerOpenProfile = function(id){ profileOpens.push(id); };
  ownerToggleActive('w2', true);   // w2 starts inactive in the fixture
  ok(STATE.wholesalers[1].active===true, 'ownerToggleActive: reactivate-from-profile still actually reactivates');
  ok(profileOpens.length===1 && profileOpens[0]==='w2', 'ownerToggleActive: reactivate-from-profile returns to the profile to show the refreshed Active state');

  // reactivating from the LIST view does not spuriously open a profile
  resetGlobals(); profileOpens=[]; global.ownerOpenProfile = function(id){ profileOpens.push(id); };
  ownerToggleActive('w2');
  ok(profileOpens.length===0, 'ownerToggleActive: reactivate-from-list never opens a profile the owner didn\'t ask for');
})

// ===== enforceWholesalerActive: FIX -- now also covers sales reps, not just
// the wholesaler's own login (independent review: reps were entirely
// unchecked, a real open path for indefinite post-deactivation ordering) =====
.then(function(){
  resetGlobals();
  STATE.role='sales'; STATE.wid='w2'; STATE.username='sara';   // a rep of the now-inactive w2
  return enforceWholesalerActive().then(function(){
    ok(authSignOuts===1, 'enforceWholesalerActive: a REP of a deactivated wholesaler is signed out too, not just the wholesaler\'s own login');
    ok(STATE.authed===false, 'enforceWholesalerActive: the rep session is actually cleared');
    ok(elVals._errEl.textContent.indexOf('deactivated')>=0, 'enforceWholesalerActive: the rep sees the same deactivation notice');

    resetGlobals();
    STATE.role='sales'; STATE.wid='w1';   // a rep of an ACTIVE wholesaler
    return enforceWholesalerActive().then(function(){
      ok(authSignOuts===0, 'enforceWholesalerActive: a rep of an ACTIVE wholesaler is never touched');
    });
  });
})

// ===== placeOrder / submitBuyerReorder: FIX -- final safety net catches
// orders that never went through openSupplier at all (favorites, deep links,
// carts built before deactivation, reorder-from-history) =====
.then(function(){
  resetGlobals();
  var reachedClientBlocked = 0;
  global.clientBlocked = function(){ reachedClientBlocked++; throw new Error('REACHED_CLIENTBLOCKED'); };
  global.activeClientName = function(){ return 'Test Buyer'; };

  // inactive wholesaler: placeOrder must bail BEFORE ever reaching clientBlocked
  STATE.cart = { wid:'w2', lines:[{pid:'p1', pcs:1, total:10}] };
  return placeOrder().catch(function(){}).then(function(){
    ok(toasts[toasts.length-1]==="This supplier is currently inactive — the order can't be placed.", 'placeOrder: refuses to place an order for an inactive supplier, even with a populated cart (favorites/deep-link/stale-cart bypass case): '+JSON.stringify(toasts));
    ok(reachedClientBlocked===0, 'placeOrder: bails out BEFORE the clientBlocked check runs at all -- proves the new guard runs first, not after');

    // active wholesaler: execution proceeds PAST the new guard (proven by
    // reaching the deliberately-throwing clientBlocked stub)
    resetGlobals();
    reachedClientBlocked=0;
    global.clientBlocked = function(){ reachedClientBlocked++; throw new Error('REACHED_CLIENTBLOCKED'); };
    STATE.cart = { wid:'w1', lines:[{pid:'p1', pcs:1, total:10}] };
    return placeOrder().catch(function(e){
      ok(e && e.message==='REACHED_CLIENTBLOCKED', 'placeOrder: an ACTIVE wholesaler correctly proceeds past the new guard into the existing clientBlocked check (no false positive): '+(e&&e.message));
    }).then(function(){
      ok(!toasts.some(function(t){return t.indexOf('currently inactive')>=0;}), 'placeOrder: no false "inactive" toast for an active wholesaler');
    });
  });
})
.then(function(){
  resetGlobals();
  STATE.reorderDraft = { wid:'w2', buyer:'Test Buyer', lines:[{pid:'p1', c:0, q:1}] };
  submitBuyerReorder();
  ok(toasts[toasts.length-1]==="This supplier is currently inactive — the order can't be placed.", 'submitBuyerReorder: same final safety net on the SEPARATE reorder/favorites order-creation path (does not funnel through placeOrder)');
  ok(STATE.reorderDraft===null, 'submitBuyerReorder: clears the draft on refusal rather than leaving a stuck half-open sheet');
  ok(STATE.orders===undefined || !(STATE.orders||[]).length, 'submitBuyerReorder: no order was actually created for the inactive supplier');
})

.then(function(){
  // ===== syncWholesalerActiveToRealTable (O9 real-table reconciliation fix) =====
  // The private-catalog-share deep-link flow (client_login/get_catalog RPCs)
  // checks a SEPARATE real public.wholesalers.active column, not the JSON
  // blob this whole feature otherwise operates on. Verifies the owner-side
  // toggle now writes through to that table too, best-effort, without ever
  // blocking or delaying the primary JSON-blob toggle.
  resetGlobals();
  var sbCalls = [];
  global.sb = {
    auth: { signOut: function(){ authSignOuts++; return Promise.resolve({}); } },
    from: function(table){
      return { update: function(patch){ return { eq: function(col, val){
        sbCalls.push({table:table, patch:patch, col:col, val:val});
        return { then: function(res, rej){ return Promise.resolve().then(res); } };
      } }; } };
    }
  };
  el('deact_reason', 'Overdue on payment since June');
  confirmDeactivateWholesaler('w1');
  ok(sbCalls.length===1, 'confirmDeactivateWholesaler: writes through to the real wholesalers table exactly once: '+JSON.stringify(sbCalls));
  ok(sbCalls[0] && sbCalls[0].table==='wholesalers' && sbCalls[0].col==='wid' && sbCalls[0].val==='w1' && sbCalls[0].patch.active===false,
    'confirmDeactivateWholesaler: real-table write sets active:false for the correct wid: '+JSON.stringify(sbCalls[0]));

  sbCalls = [];
  ownerToggleActive('w1');
  ok(sbCalls.length===1 && sbCalls[0].patch.active===true && sbCalls[0].val==='w1',
    'ownerToggleActive: reactivating writes through active:true to the real table too: '+JSON.stringify(sbCalls));

  // sb.from missing entirely (e.g. not yet initialised) must never throw and
  // must never block the JSON-blob toggle -- same resilience contract as
  // every other optional server write in this file.
  resetGlobals();
  global.sb = { auth: { signOut: function(){ return Promise.resolve({}); } } }; // no .from
  var threw = false;
  try{
    el('deact_reason', 'Test reason');
    confirmDeactivateWholesaler('w1');
  }catch(e){ threw = true; }
  ok(!threw, 'confirmDeactivateWholesaler: missing sb.from never throws (offline/not-yet-initialised degrades silently)');
  ok(STATE.wholesalers[0].active===false, 'confirmDeactivateWholesaler: the JSON-blob toggle still succeeds even when the real-table write is unavailable');

  // sb.from().update().eq() rejecting (a real network/RLS failure) must also
  // never surface as an unhandled rejection or block anything -- the .then()
  // in the implementation must pass a no-op rejection handler.
  resetGlobals();
  global.sb = {
    auth: { signOut: function(){ return Promise.resolve({}); } },
    from: function(){ return { update: function(){ return { eq: function(){
      return { then: function(res, rej){ return Promise.resolve().then(rej); } };
    } }; } }; }
  };
  var threw2 = false;
  try{
    el('deact_reason', 'Test reason');
    confirmDeactivateWholesaler('w1');
  }catch(e){ threw2 = true; }
  ok(!threw2, 'confirmDeactivateWholesaler: a rejected real-table write never throws or surfaces to the owner');
  ok(toasts[toasts.length-1]==='Deactivated.', 'confirmDeactivateWholesaler: the owner still sees the normal success toast even if the real-table sync fails silently in the background');
})

.then(function(){
  console.log('\n'+pass+' passed, '+fail+' failed');
  process.exit(fail?1:0);
})
.catch(function(e){ console.log('THREW:', e && e.stack || e); process.exit(1); });
