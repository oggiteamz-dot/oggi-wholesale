// Standalone logic test for the 2 Aug 2026 overnight fix, CODE-TRUTH item O8
// ("Audit / activity log — ABSENT, only a comment saying the rep summary is
// deliberately NOT one"). Uses the REAL extracted function bodies from the
// modified index.html (harness_o8.js), not reimplementations.
var pass = 0, fail = 0;
function ok(cond, label){ if(cond){ pass++; } else { fail++; console.log('FAIL:', label); } }

var STATE, elVals, toasts, renders, saves, sheetShown, sheetClosed, csvCalls;
function el(id, val){ elVals[id] = { value: val, checked: !!val }; }
function elChecked(id, checked){ elVals[id] = { value: '', checked: checked }; }
global.document = {
  getElementById: function(id){
    if(id==='sheetBody') return { innerHTML: '' };
    if(id==='sheet') return { classList: { add: function(){ sheetShown = true; } } };
    if(id==='ow_login_btn') return { disabled:false, textContent:'' };
    if(id==='ow_login_result') return { innerHTML:'' };
    return elVals[id] || { value:'', checked:false };
  }
};
global.toast = function(m){ toasts.push(m); };
global.renderOwner = function(){ renders++; };
global.flashSaved = function(){ saves++; };
global.closeSheet = function(){ sheetClosed = true; };
global.ownerEditWholesaler = function(){};
global.ownerOpenProfile = function(){};
global.persist = function(){};
global.downloadCSV = function(rows, filename){ csvCalls.push({rows:rows, filename:filename}); };
global.syncWholesalerActiveToRealTable = function(){};

function resetGlobals(){
  toasts=[]; renders=0; saves=0; elVals={}; sheetShown=false; sheetClosed=false; csvCalls=[];
  STATE = {
    role: 'owner', username: 'owner', onav: { tab:'activity' },
    wholesalers: [
      { id:'w1', name:'Active Co', cat:'Menswear', loc:'Beirut', active:true, public:true, plan:'Monthly $150', paidUntil:'2026-09-01' },
      { id:'w2', name:'Shoe Co', cat:'Shoes', loc:'Tripoli', active:true, public:false }
    ],
    products: {}, catalogs: {}, invMoves: {},
    requests: [], wholesalerSignups: [],
    auditLog: []
  };
  global.STATE = STATE;
}

var F = require('./harness_o8.js');
for (var k in F) global[k] = F[k];

// ===== logAudit core =====
(function(){
  resetGlobals();
  logAudit('test_action', 'w1', 'Active Co', 'Something happened.');
  ok(STATE.auditLog.length===1, 'logAudit: pushes exactly one entry');
  var e=STATE.auditLog[0];
  ok(e.action==='test_action' && e.wid==='w1' && e.targetLabel==='Active Co' && e.summary==='Something happened.', 'logAudit: entry fields set correctly: '+JSON.stringify(e));
  ok(e.actor==='owner', 'logAudit: actor defaults to STATE.username');
  ok(typeof e.ts==='number' && typeof e.id==='string', 'logAudit: ts/id present');

  logAudit('second', null, '', 'Second entry.');
  ok(STATE.auditLog.length===2 && STATE.auditLog[0].action==='second', 'logAudit: newest entry is unshifted to the front (reverse-chronological)');

  // bounded to 500
  resetGlobals();
  for(var i=0;i<510;i++) logAudit('bulk', 'w1', 'Active Co', 'entry '+i);
  ok(STATE.auditLog.length===500, 'logAudit: bounded to the most recent 500 entries: got '+STATE.auditLog.length);
  ok(STATE.auditLog[0].summary==='entry 509', 'logAudit: newest entries are kept, not the oldest');
})();

// ===== ownerActivityLogEntries filter =====
(function(){
  resetGlobals();
  logAudit('a','w1','Active Co','A for w1');
  logAudit('b','w2','Shoe Co','B for w2');
  logAudit('c','w1','Active Co','C for w1');
  ok(ownerActivityLogEntries('all').length===3, 'ownerActivityLogEntries: "all" returns everything');
  ok(ownerActivityLogEntries().length===3, 'ownerActivityLogEntries: no filter arg returns everything');
  var w1only=ownerActivityLogEntries('w1');
  ok(w1only.length===2 && w1only.every(function(e){return e.wid==='w1';}), 'ownerActivityLogEntries: filters to exactly one wholesaler');
  ok(ownerActivityLogEntries('nonexistent').length===0, 'ownerActivityLogEntries: unknown wid filter returns empty, not everything');
})();

// ===== confirmDeactivateWholesaler / ownerToggleActive now log =====
(function(){
  resetGlobals();
  el('deact_reason', 'Overdue on payment since June');
  confirmDeactivateWholesaler('w1');
  ok(STATE.auditLog.length===1 && STATE.auditLog[0].action==='deactivated', 'confirmDeactivateWholesaler: logs a "deactivated" entry');
  ok(STATE.auditLog[0].summary.indexOf('Overdue on payment since June')>=0, 'confirmDeactivateWholesaler: the reason appears in the summary (reason is meant to be visible, not sensitive)');
  ok(STATE.auditLog[0].wid==='w1', 'confirmDeactivateWholesaler: logged against the correct wholesaler id');

  ownerToggleActive('w1');
  ok(STATE.auditLog.length===2 && STATE.auditLog[0].action==='reactivated', 'ownerToggleActive: reactivating logs a "reactivated" entry');
})();

// ===== ownerSaveWholesaler: new wholesaler + edit diff with billing masked =====
(function(){
  resetGlobals();
  el('ow_name','Brand New Co'); el('ow_cat','Denim'); el('ow_loc','Sidon'); el('ow_plan','Monthly $99'); el('ow_paiduntil','2026-10-01'); elChecked('ow_public', true);
  ownerSaveWholesaler('w3', true);
  ok(STATE.auditLog.length===1 && STATE.auditLog[0].action==='wholesaler_created', 'ownerSaveWholesaler (new): logs "wholesaler_created"');
  ok(STATE.auditLog[0].summary.indexOf('Monthly $99')===-1 && STATE.auditLog[0].summary.indexOf('2026-10-01')===-1, 'ownerSaveWholesaler (new): billing VALUES never appear in the log summary: '+STATE.auditLog[0].summary);
  ok(STATE.auditLog[0].summary.indexOf('billing details set')>=0, 'ownerSaveWholesaler (new): notes billing was set without the value: '+STATE.auditLog[0].summary);

  // edit: change name + billing, verify diff + masking
  resetGlobals();
  el('ow_name','Active Co Renamed'); el('ow_cat','Menswear'); el('ow_loc','Beirut'); el('ow_plan','Monthly $500'); el('ow_paiduntil','2027-01-01'); elChecked('ow_public', true);
  ownerSaveWholesaler('w1', false);
  var entry=STATE.auditLog[0];
  ok(entry.action==='wholesaler_updated', 'ownerSaveWholesaler (edit): logs "wholesaler_updated"');
  ok(entry.summary.indexOf('name')>=0, 'ownerSaveWholesaler (edit): notes the name changed: '+entry.summary);
  ok(entry.summary.indexOf('billing details')>=0, 'ownerSaveWholesaler (edit): notes billing changed (masked): '+entry.summary);
  ok(entry.summary.indexOf('$500')===-1 && entry.summary.indexOf('2027-01-01')===-1 && entry.summary.indexOf('150')===-1 && entry.summary.indexOf('2026-09-01')===-1,
    'ownerSaveWholesaler (edit): neither the OLD nor NEW billing value ever appears in the summary: '+entry.summary);

  // edit with NO actual changes (owner opens + saves without editing anything) must not log noise
  resetGlobals();
  el('ow_name','Active Co'); el('ow_cat','Menswear'); el('ow_loc','Beirut'); el('ow_plan','Monthly $150'); el('ow_paiduntil','2026-09-01'); elChecked('ow_public', true);
  ownerSaveWholesaler('w1', false);
  ok(STATE.auditLog.length===0, 'ownerSaveWholesaler (edit, no real change): does not log a no-op save as if something changed');
})();

// ===== approve/decline signup logging =====
(function(){
  resetGlobals();
  STATE.wholesalerSignups=[{id:'sg1', name:'New Applicant Co', cat:'Bags', loc:'Byblos', status:'pending'}];
  approveWholesalerSignup('sg1');
  ok(STATE.auditLog.length===1 && STATE.auditLog[0].action==='signup_approved' && STATE.auditLog[0].summary.indexOf('New Applicant Co')>=0, 'approveWholesalerSignup: logs the approval with the applicant name');

  resetGlobals();
  STATE.wholesalerSignups=[{id:'sg2', name:'Rejected Co', cat:'Bags', loc:'Byblos', status:'pending'}];
  declineWholesalerSignup('sg2');
  ok(STATE.auditLog.length===1 && STATE.auditLog[0].action==='signup_declined' && STATE.auditLog[0].summary.indexOf('Rejected Co')>=0, 'declineWholesalerSignup: logs the decline with the applicant name');
})();

// ===== exportAuditLogCSV =====
(function(){
  resetGlobals();
  exportAuditLogCSV();
  ok(csvCalls.length===0 && toasts[toasts.length-1]==='No activity to export', 'exportAuditLogCSV: refuses with a clear toast when there is nothing to export, does not call downloadCSV');

  resetGlobals();
  logAudit('a','w1','Active Co','A happened');
  STATE.onav.actF='all';
  exportAuditLogCSV();
  ok(csvCalls.length===1, 'exportAuditLogCSV: calls downloadCSV exactly once when there is data');
  ok(csvCalls[0].filename==='activity-log.csv', 'exportAuditLogCSV: uses a sensible filename');
  ok(csvCalls[0].rows[0].length===5 && csvCalls[0].rows.length===2, 'exportAuditLogCSV: header row + one data row: '+JSON.stringify(csvCalls[0].rows));

  // respects the current wholesaler filter
  resetGlobals();
  logAudit('a','w1','Active Co','A happened');
  logAudit('b','w2','Shoe Co','B happened');
  STATE.onav.actF='w2';
  exportAuditLogCSV();
  ok(csvCalls[0].rows.length===2 && csvCalls[0].rows[1][3]==='Shoe Co', 'exportAuditLogCSV: exports only the filtered wholesaler\'s rows: '+JSON.stringify(csvCalls[0].rows));
})();

// ===== auditActionLabel + ownerActivityLogView (independent review fixes) =====
(function(){
  ok(auditActionLabel('deactivated')==='Deactivated', 'auditActionLabel: known code maps to a friendly label');
  ok(auditActionLabel('some_future_code')==='some_future_code', 'auditActionLabel: unknown code falls back to the raw code, never blank');
  ok(auditActionLabel()==='Activity', 'auditActionLabel: no code at all falls back to a generic label, never throws');

  resetGlobals();
  logAudit('wholesaler_updated', 'w1', 'Active Co', 'Updated Active Co — name changed.');
  var html = ownerActivityLogView();
  ok(html.indexOf('Wholesaler updated')>=0, 'ownerActivityLogView: renders the friendly action label on-screen, not just in the CSV export: '+html.slice(0,400));
  ok(html.indexOf('Active Co')>=0, 'ownerActivityLogView: renders the target label on-screen');
})();

console.log('\n'+pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
