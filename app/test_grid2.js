// Round 2: tests for the fixes made after independent review found real gaps
// in round 1 (writer paths, revert-on-uncheck, attribute escaping).
var STATE = { locations: {}, products: {} };
var document = { _els: {}, getElementById: function(id){ return this._els[id] || null; } };
global.STATE = STATE; global.document = document;

var F = require('./harness_funcs.js');
for (var k in F) global[k] = F[k];

var pass = 0, fail = 0;
function ok(cond, label){ if(cond){ pass++; } else { fail++; console.log('FAIL:', label); } }

var WID = 'w1';
function reset(){
  STATE.locations[WID] = [{id:'L1', name:'Main'}];
  STATE.products[WID] = [];
}
function freshProduct(){
  return { id:'p1', name:'Test Tee', ref:'REF1', price:20, cost:10,
    cols:[{name:'Blue',hex:'#00f'},{name:'Black',hex:'#000'},{name:'White',hex:'#fff'}],
    colours:[0,1,2], stock:[10,20,30], sizes:['S','M','L'] };
}

// ===== Test A: blockedByVariantStock correctly gates a map-shaped location =====
(function(){
  reset();
  var p = freshProduct();
  ensureLoc(p, WID); reconcileLocToStock(p, WID);
  ok(blockedByVariantStock(p,'L1')===false, 'A1: plain array location is not blocked');
  global._epGrid = true; document._els['ep_sizes']={value:'S, M, L'};
  global._epCellStock = { 0:{S:4,M:3,L:3}, 1:{S:5,M:10,L:5}, 2:{S:10,M:10,L:10} };
  applyGridStockToProduct(p, WID);
  ok(blockedByVariantStock(p,'L1')===true, 'A2: map-shaped location IS blocked');
  ok(locStockOf(p,WID,'L1',1)===20, 'A3: locStockOf still reads the correct colour total through a map (variant-aware read)');
})();

// ===== Test B: unchecking the grid on an already-split product actually
// reverts it, so a freshly typed plain total takes effect (the "silent
// discard" bug found in review) =====
(function(){
  reset();
  var p = freshProduct();
  ensureLoc(p, WID); reconcileLocToStock(p, WID);
  global._epGrid = true; document._els['ep_sizes']={value:'S, M, L'};
  global._epCellStock = { 0:{S:4,M:3,L:3}, 1:{S:5,M:10,L:5}, 2:{S:10,M:10,L:10} };
  applyGridStockToProduct(p, WID);
  ok(isMapStock(p.loc.L1), 'B1: product is map-shaped after the split');

  // Wholesaler unchecks the box and types a brand-new total for Blue (was 10 -> now 99).
  global._epGrid = false;
  revertGridIfTurnedOff(p, WID);   // must run BEFORE reconcileLocToStock, as in the real save path
  ok(Array.isArray(p.loc.L1), 'B2: default location reverts to a plain array once unchecked');
  ok(p.sizingStatus===undefined && p.stockSchema===undefined, 'B3: size flags cleared on revert');
  p.stock = [99, 20, 30];               // simulates the wholesaler's newly typed total
  reconcileLocToStock(p, WID);          // must now actually apply it, not defer to a stale map
  ok(p.stock[0]===99, 'B4: the freshly typed total actually takes effect after reverting ('+p.stock[0]+' vs 99)');
})();

// ===== Test C: order-confirm honesty -- deducting against a map-shaped
// location must not silently mislabel pickFrom as if it worked =====
(function(){
  reset();
  var p = freshProduct();
  ensureLoc(p, WID); reconcileLocToStock(p, WID);
  global._epGrid = true; document._els['ep_sizes']={value:'S, M, L'};
  global._epCellStock = { 0:{S:4,M:3,L:3}, 1:{S:5,M:10,L:5}, 2:{S:10,M:10,L:10} };
  applyGridStockToProduct(p, WID);
  // Simulate the guarded deduction loop's logic directly (advanceOrder itself
  // is wired to STATE.orders/DOM and not worth extracting whole for this).
  var idx=0, need=5, def=defaultLocId(WID), locs=wLocations(WID);
  var order=[def].concat(locs.map(function(L){return L.id;}).filter(function(x){return x!==def;}));
  var fromParts=[], blocked=false;
  order.forEach(function(lid){ if(need<=0) return;
    if(blockedByVariantStock(p,lid)){ blocked=true; return; }
    var have=(p.loc[lid]||[])[idx]||0; var take=Math.min(have,need); if(take>0){ p.loc[lid][idx]=have-take; need-=take; fromParts.push(take+' @ '+lid); } });
  var sizeTrackedNoDeduct = (blocked && need>0);
  ok(sizeTrackedNoDeduct===true, 'C1: a size-tracked location correctly flags as not-deducted instead of silently succeeding');
  ok(p.loc.L1['Blue|S']===4, 'C2: the map is untouched by the blocked deduction attempt (no corruption)');
})();

// ===== Test D: jsAttrEsc actually neutralises a quote inside an inline
// JS-string-in-HTML-attribute context (the injection the reviewer found) =====
(function(){
  var evil = "S'); alert(1); //";
  var escaped = jsAttrEsc(evil);
  // Simulate what a browser does: parse as HTML attribute value (decode
  // entities), THEN treat the result as JS source inside 'single quotes'.
  var htmlDecoded = escaped
    .replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"');
  // The single quote must NOT appear unescaped (i.e. not preceded by a backslash)
  // in the HTML-decoded string, or it would close the JS string literal early.
  var bareQuote = /[^\\]'/.test(htmlDecoded) || htmlDecoded.charAt(0)==="'";
  ok(bareQuote===false, "D1: no unescaped quote survives HTML-decoding into the JS-string context: "+JSON.stringify(htmlDecoded));
  // And it must actually be a *valid*, evaluable JS string literal once wrapped.
  var jsSrc = "'"+htmlDecoded+"'";
  var val;
  try { val = eval(jsSrc); ok(val===evil, 'D2: round-trips to the exact original string once evaluated as JS: '+JSON.stringify(val)); }
  catch(e){ ok(false, 'D2: threw evaluating as JS -- '+e.message); }
})();

console.log('\n'+pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
