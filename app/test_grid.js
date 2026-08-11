// Standalone logic test for the F3 stage 3 (product-editor size-split grid) patch.
// Uses the REAL extracted function bodies from the modified index.html, not
// reimplementations, so a pass here reflects the shipped code.
var STATE = { locations: {}, products: {} };
var document = { _els: {}, getElementById: function(id){ return this._els[id] || null; } };
global.STATE = STATE;
global.document = document;

var F = require('./harness_funcs.js');
for (var k in F) global[k] = F[k];

var pass = 0, fail = 0;
function ok(cond, label){ if(cond){ pass++; } else { fail++; console.log('FAIL:', label); } }

// ---- fixture: a wholesaler with one location, a 3-colour product ----
var WID = 'w1';
STATE.locations[WID] = [{id:'L1', name:'Main'}];
STATE.products[WID] = [];

function freshProduct(){
  return { id:'p1', name:'Test Tee', ref:'REF1', price:20, cost:10,
    cols:[{name:'Blue',hex:'#00f'},{name:'Black',hex:'#000'},{name:'White',hex:'#fff'}],
    colours:[0,1,2], stock:[10,20,30], sizes:['S','M','L'] };
}

// ===== Test 1: grid mode OFF -> byte-identical legacy behaviour =====
(function(){
  var p = freshProduct();
  global._epGrid = false; global._epCellStock = {};
  ensureLoc(p, WID);
  reconcileLocToStock(p, WID);
  ok(Array.isArray(p.loc.L1), 'T1: loc stays a plain array when grid is off');
  ok(JSON.stringify(p.stock)==='[10,20,30]', 'T1: p.stock unchanged when grid is off');
  ok(hasVariantStock(p, WID)===false, 'T1: hasVariantStock false when grid is off');
})();

// ===== Test 2: grid mode ON, full split entered -> totals preserved exactly =====
(function(){
  var p = freshProduct();
  ensureLoc(p, WID);
  reconcileLocToStock(p, WID); // normal path first, as saveProduct does
  global._epGrid = true;
  global._epCellStock = {
    0: { S:4, M:3, L:3 },   // Blue  total 10
    1: { S:5, M:10, L:5 },  // Black total 20
    2: { S:10, M:10, L:10 } // White total 30
  };
  document._els['ep_sizes'] = { value: 'S, M, L' };
  applyGridStockToProduct(p, WID);
  ok(isMapStock(p.loc.L1), 'T2: default location becomes map-shaped');
  var totalBefore = 10+20+30;
  var totalAfter = Object.keys(p.loc.L1).reduce(function(a,k){return a+p.loc.L1[k];},0);
  ok(totalBefore===totalAfter, 'T2: grand total preserved ('+totalBefore+' vs '+totalAfter+')');
  ok(JSON.stringify(p.stock)==='[10,20,30]', 'T2: p.stock projection still correct per colour after conversion: '+JSON.stringify(p.stock));
  ok(p.loc.L1['Blue|S']===4 && p.loc.L1['Black|M']===10 && p.loc.L1['White|L']===10, 'T2: individual cell values round-trip');
  ok(p.sizingStatus==='ok' && p.stockSchema===undefined, 'T2: flags set correctly (stockSchema deliberately left untouched -- see test_grid3.js for why)');

  // Re-open the editor on this now-map-shaped product: grid must repopulate
  // from real data, not zeros. (_epCols mirrors what editProduct() seeds it
  // with from p.cols when the sheet opens.)
  global._epCols = p.cols.slice();
  var reopened = epCellStockFromProduct(p, WID);
  ok(reopened[0].S===4 && reopened[1].M===10 && reopened[2].L===10, 'T2: reopening the editor reads back the real split');
})();

// ===== Test 3: safety guard blocks silent stock loss =====
(function(){
  var p = freshProduct(); // Blue=10, Black=20, White=30
  ensureLoc(p, WID); reconcileLocToStock(p, WID);
  global._epGrid = true;
  global._epStockOriginal = p.stock.slice(); // [10,20,30], captured at editor-open time
  global._epCellStock = { 0:{S:10,M:0,L:0}, 1:{S:0,M:0,L:0} /* Black left at 0! */, 2:{S:30,M:0,L:0} };
  var safe = gridStockIsSafeToSave();
  ok(safe===false, 'T3: guard refuses to save when a colour with prior stock is left at zero');

  global._epCellStock[1] = { S:20, M:0, L:0 }; // fixed
  ok(gridStockIsSafeToSave()===true, 'T3: guard passes once every colour is accounted for');
})();

// ===== Test 4: new product (isNew) with grid on, no prior stock -> guard never blocks =====
(function(){
  global._epGrid = true;
  global._epStockOriginal = [0,0,0]; // brand-new product, nothing to lose
  global._epCellStock = { 0:{S:0,M:0,L:0}, 1:{S:0,M:0,L:0}, 2:{S:0,M:0,L:0} };
  ok(gridStockIsSafeToSave()===true, 'T4: new product with all-zero grid is never blocked (nothing to lose)');
})();

// ===== Test 5: mixed shapes -- a second location stays array-shaped, sums correctly =====
(function(){
  var p = freshProduct();
  ensureLoc(p, WID); reconcileLocToStock(p, WID);
  STATE.locations[WID] = [{id:'L1',name:'Main'},{id:'L2',name:'Outlet'}];
  ensureLoc(p, WID);
  p.loc.L2 = [1,2,3]; // legacy array stock at the second location
  global._epGrid = true;
  document._els['ep_sizes'] = { value: 'S, M, L' };
  global._epCellStock = { 0:{S:4,M:3,L:3}, 1:{S:5,M:10,L:5}, 2:{S:10,M:10,L:10} };
  applyGridStockToProduct(p, WID);
  ok(isMapStock(p.loc.L1) && Array.isArray(p.loc.L2), 'T5: L1 map-shaped, L2 stays a plain array (mixed shapes)');
  ok(JSON.stringify(p.stock)==='[11,22,33]', 'T5: p.stock sums both locations correctly across mixed shapes: '+JSON.stringify(p.stock));
  STATE.locations[WID] = [{id:'L1', name:'Main'}]; // reset fixture
})();

console.log('\n'+pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
