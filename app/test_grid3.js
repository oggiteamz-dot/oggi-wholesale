// Round 3: verifies the stockSchema collision (found in second independent
// review) is actually fixed -- migrateProductStock/revertProductStock must
// no longer touch a product that was split via the new grid feature.
var STATE = { locations: {}, products: {} };
var document = { _els: {}, getElementById: function(id){ return this._els[id] || null; } };
global.STATE = STATE; global.document = document;

var F = require('./harness_funcs.js');
for (var k in F) global[k] = F[k];

var pass = 0, fail = 0;
function ok(cond, label){ if(cond){ pass++; } else { fail++; console.log('FAIL:', label); } }

var WID = 'w1';
STATE.locations[WID] = [{id:'L1', name:'Main'}];
STATE.products[WID] = [];

(function(){
  var p = { id:'p1', name:'Test Tee', ref:'REF1', price:20, cost:10,
    cols:[{name:'Blue',hex:'#00f'},{name:'Black',hex:'#000'},{name:'White',hex:'#fff'}],
    colours:[0,1,2], stock:[10,20,30], sizes:['S','M','L'] };
  ensureLoc(p, WID); reconcileLocToStock(p, WID);
  global._epGrid = true;
  document._els['ep_sizes'] = { value: 'S, M, L' };
  global._epCellStock = { 0:{S:4,M:3,L:3}, 1:{S:5,M:10,L:5}, 2:{S:10,M:10,L:10} };
  applyGridStockToProduct(p, WID);
  ok(p.stockSchema===undefined, 'E1: applyGridStockToProduct no longer sets stockSchema (removed the collision)');
  ok(JSON.stringify(p.stock)==='[10,20,30]', 'E2: stock correct right after the split');

  // This is exactly what variantSelfTest() does to every product, and is
  // documented in the file as a normal thing to run from the console.
  migrateProductStock(p);
  revertProductStock(p);

  ok(JSON.stringify(p.stock)==='[10,20,30]', 'E3: running migrate+revert (as variantSelfTest does) no longer wipes p.stock -- got '+JSON.stringify(p.stock));
  ok(isMapStock(p.loc.L1) && p.loc.L1['Blue|S']===4, 'E4: the real per-size split in p.loc is untouched by migrate+revert');
})();

console.log('\n'+pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
