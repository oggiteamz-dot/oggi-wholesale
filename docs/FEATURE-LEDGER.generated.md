# FEATURE LEDGER — GENERATED. DO NOT EDIT BY HAND.

> Produced by `scripts/inventory.py` from the actual source code.
> Any hand edit will be overwritten and will fail the gate.
> This file exists because the previous hand-written ledger drifted until
> 294 of 500 functions were undocumented and every line number was wrong.

- Generated: 2026-08-11
- Files: 2 · Lines: 6,265
- Functions: 574
- Declared features: 7
- Routes: 0 · Screens: 0
- Database tables: 0 · Policies: 0
- Edge functions: 0

## 1. Declared features

| ID | Feature | Declared in |
|---|---|---|
| FEAT-0001 | Cap stock in all four selling modes | `features/FEAT-0001.yml:1` |
| FEAT-0002 | Per-size stock on every product | `features/FEAT-0002.yml:1` |
| FEAT-0003 | One database row per tenant instead of one for everyone | `features/FEAT-0003.yml:1` |
| FEAT-0004 | A wholesaler can only ever see their own data | `features/FEAT-0004.yml:1` |
| FEAT-0005 | Tell someone when a save does not reach the cloud | `features/FEAT-0005.yml:1` |
| FEAT-0006 | A new-arrivals announcement actually reaches the buyer | `features/FEAT-0006.yml:1` |
| FEAT-0007 | A stock count survives an interruption | `features/FEAT-0007.yml:1` |

## 2. Duplicate definitions — EDIT THE ACTIVE ONE

| Function | ACTIVE (this one runs) | Dead copies |
|---|---|---|
| `addToCart` | `app/index.html:2234` | `app/index.html:1653` |
| `advanceOrder` | `app/index.html:2457` | `app/index.html:1890` |
| `approveReq` | `app/index.html:2536` | `app/index.html:1905` |
| `buyerProduct` | `app/index.html:2138` | `app/index.html:1438` |
| `denyReq` | `app/index.html:2539` | `app/index.html:1908` |
| `editProduct` | `app/index.html:2341` | `app/index.html:1921` |
| `openProduct` | `app/index.html:2134` | `app/index.html:1431` |
| `openSupplier` | `app/index.html:2069` | `app/index.html:1346` |
| `opt` | `app/index.html:4034` | `app/index.html:1923`, `app/index.html:2349` |
| `ownerTab` | `app/index.html:2935` | `app/index.html:1967` |
| `recalc` | `app/index.html:2154` | `app/index.html:1558` |
| `renderBuyer` | `app/index.html:2050` | `app/index.html:972` |
| `renderOwner` | `app/index.html:2922` | `app/index.html:1848`, `app/index.html:1951` |
| `renderSeller` | `app/index.html:2249` | `app/index.html:1847`, `app/index.html:1856` |
| `saveProduct` | `app/index.html:2377` | `app/index.html:1936` |
| `sellerOrders` | `app/index.html:2444` | `app/index.html:1874` |
| `sellerProducts` | `app/index.html:2324` | `app/index.html:1909` |
| `sellerTab` | `app/index.html:2274` | `app/index.html:1873` |

## 3. Routes

_none detected_

## 4. Screens

_none detected_

## 5. Database

**Tables**

_none detected_

**Row-level security policies**

_none detected — if this product stores customer data, that is a security hole_

## 6. Server functions (deployed units)

_none_

## 7. Every function, by file

| Function | File | Line |
|---|---|---|
| `activeClientName` | `app/index.html` | 2030 |
| `addEpCol` | `app/index.html` | 5497 |
| `addEpColsBulk` | `app/index.html` | 5517 |
| `addLocation` | `app/index.html` | 2732 |
| `addRep` | `app/index.html` | 5155 |
| `addToCart` | `app/index.html` | 1653 |
| `addToCart` | `app/index.html` | 2234 |
| `advanceOrder` | `app/index.html` | 1890 |
| `advanceOrder` | `app/index.html` | 2457 |
| `afterAccountRender` | `app/index.html` | 4550 |
| `afterProductRender` | `app/index.html` | 1456 |
| `alertRow` | `app/index.html` | 2561 |
| `applyBulkPrice` | `app/index.html` | 3185 |
| `applyData` | `app/index.html` | 2801 |
| `applyGridStockToProduct` | `app/index.html` | 5378 |
| `applySession` | `app/index.html` | 840 |
| `approveReq` | `app/index.html` | 1905 |
| `approveReq` | `app/index.html` | 2536 |
| `approveWholesalerSignup` | `app/index.html` | 3716 |
| `auditActionLabel` | `app/index.html` | 4105 |
| `barcodeSVG` | `app/index.html` | 5712 |
| `bcOf` | `app/index.html` | 5722 |
| `blobToDataUrl` | `app/index.html` | 4255 |
| `blockedByVariantStock` | `app/index.html` | 5413 |
| `brandCard` | `app/index.html` | 2283 |
| `brandLogoImg` | `app/index.html` | 2281 |
| `brandLogoInner` | `app/index.html` | 2282 |
| `btnIn` | `app/index.html` | 4746 |
| `buildColourKeys` | `app/index.html` | 623 |
| `buildGallery` | `app/index.html` | 1807 |
| `bulkPriceBarHtml` | `app/index.html` | 3176 |
| `bulkSelCount` | `app/index.html` | 3175 |
| `buyerAccount` | `app/index.html` | 1766 |
| `buyerActivityFeedHtml` | `app/index.html` | 1051 |
| `buyerActivityTotalUnread` | `app/index.html` | 1048 |
| `buyerActivityUnreadCounts` | `app/index.html` | 1040 |
| `buyerAnnouncementItems` | `app/index.html` | 1005 |
| `buyerApprovalItems` | `app/index.html` | 1030 |
| `buyerBackHome` | `app/index.html` | 2088 |
| `buyerCanBrowse` | `app/index.html` | 1083 |
| `buyerCart` | `app/index.html` | 1668 |
| `buyerCatalog` | `app/index.html` | 1415 |
| `buyerCatalogList` | `app/index.html` | 2089 |
| `buyerFavoriteItems` | `app/index.html` | 1217 |
| `buyerFavoritesSectionHtml` | `app/index.html` | 1250 |
| `buyerFilter` | `app/index.html` | 2127 |
| `buyerHasOrderedProduct` | `app/index.html` | 2187 |
| `buyerHome` | `app/index.html` | 1301 |
| `buyerMarketplaceCardHtml` | `app/index.html` | 1272 |
| `buyerMarketplaceCategories` | `app/index.html` | 1129 |
| `buyerMarketplaceFiltered` | `app/index.html` | 1135 |
| `buyerMarketplaceHtml` | `app/index.html` | 1280 |
| `buyerMarketplaceItemPrice` | `app/index.html` | 1144 |
| `buyerMarketplaceProducts` | `app/index.html` | 1114 |
| `buyerOrdInRange` | `app/index.html` | 4472 |
| `buyerOrderDetailHtml` | `app/index.html` | 4446 |
| `buyerOrderEditRequestHtml` | `app/index.html` | 4429 |
| `buyerOrderEditRowsHtml` | `app/index.html` | 4378 |
| `buyerOrderHistoryFiltered` | `app/index.html` | 4483 |
| `buyerOrderNoteSectionHtml` | `app/index.html` | 4414 |
| `buyerOrderSearchText` | `app/index.html` | 4474 |
| `buyerOrderStatusMatches` | `app/index.html` | 4473 |
| `buyerOrderUpdateItems` | `app/index.html` | 1018 |
| `buyerOrdersFilterBarHtml` | `app/index.html` | 4505 |
| `buyerOrdersFilterText` | `app/index.html` | 4541 |
| `buyerOrdersListHtml` | `app/index.html` | 4515 |
| `buyerProduct` | `app/index.html` | 1438 |
| `buyerProduct` | `app/index.html` | 2138 |
| `buyerProducts` | `app/index.html` | 2099 |
| `buyerRealizedOrdersWith` | `app/index.html` | 2222 |
| `buyerRecommendedProducts` | `app/index.html` | 1156 |
| `buyerReliabilityLineHtml` | `app/index.html` | 2226 |
| `buyerReorderSheetHtml` | `app/index.html` | 3057 |
| `buyerTab` | `app/index.html` | 996 |
| `buyerTabs` | `app/index.html` | 986 |
| `buyerVisibleWholesalerIds` | `app/index.html` | 1103 |
| `cancelCycleCount` | `app/index.html` | 3334 |
| `card1` | `app/index.html` | 4747 |
| `catSpecial` | `app/index.html` | 2028 |
| `catalogHasFreshAnnouncement` | `app/index.html` | 3234 |
| `cellKeyFor` | `app/index.html` | 5433 |
| `cellStockOf` | `app/index.html` | 5443 |
| `chgOpen` | `app/index.html` | 1480 |
| `chgPack` | `app/index.html` | 1499 |
| `chgPacks` | `app/index.html` | 1541 |
| `chgSeries` | `app/index.html` | 1514 |
| `clearVoice` | `app/index.html` | 4283 |
| `clientBlocked` | `app/index.html` | 2037 |
| `clientDiscount` | `app/index.html` | 2032 |
| `clientFilter` | `app/index.html` | 2503 |
| `clientNamesForWid` | `app/index.html` | 3735 |
| `clientRec` | `app/index.html` | 2031 |
| `clientUsualOrderLines` | `app/index.html` | 5030 |
| `clientVisitSummaryHtml` | `app/index.html` | 4905 |
| `clientVisits` | `app/index.html` | 4901 |
| `closeGallery` | `app/index.html` | 1821 |
| `closeScanner` | `app/index.html` | 5766 |
| `closeSheet` | `app/index.html` | 1363 |
| `cnav` | `app/index.html` | 2273 |
| `colCount` | `app/index.html` | 5263 |
| `colGrad` | `app/index.html` | 5260 |
| `colObj` | `app/index.html` | 5262 |
| `collectData` | `app/index.html` | 2800 |
| `colourIndexOfKey` | `app/index.html` | 766 |
| `confirmDeactivateWholesaler` | `app/index.html` | 3650 |
| `continueAsBuyer` | `app/index.html` | 857 |
| `copyShareLink` | `app/index.html` | 5923 |
| `copyWhatsappText` | `app/index.html` | 3272 |
| `createClientLogin` | `app/index.html` | 5929 |
| `curProduct` | `app/index.html` | 1437 |
| `currentPieces` | `app/index.html` | 1552 |
| `currentSectionKey` | `app/index.html` | 4813 |
| `dateChips` | `app/index.html` | 5562 |
| `dateRangeInputs` | `app/index.html` | 5563 |
| `daysSinceBadgeHtml` | `app/index.html` | 3287 |
| `daysSinceLastOrder` | `app/index.html` | 3282 |
| `decide` | `app/index.html` | 3606 |
| `declineWholesalerSignup` | `app/index.html` | 3724 |
| `deepLinkParams` | `app/index.html` | 6111 |
| `defaultLocId` | `app/index.html` | 552 |
| `deleteLocation` | `app/index.html` | 2740 |
| `deleteRestrictedCatalog` | `app/index.html` | 6014 |
| `denyReq` | `app/index.html` | 1908 |
| `denyReq` | `app/index.html` | 2539 |
| `dlContainer` | `app/index.html` | 6116 |
| `dlLoad` | `app/index.html` | 6122 |
| `dlLogin` | `app/index.html` | 6146 |
| `dlRenderItems` | `app/index.html` | 6157 |
| `dlShow` | `app/index.html` | 6121 |
| `dlShowLogin` | `app/index.html` | 6137 |
| `doLogin` | `app/index.html` | 874 |
| `doReceive` | `app/index.html` | 2613 |
| `doReceive2` | `app/index.html` | 2647 |
| `doTransfer` | `app/index.html` | 2692 |
| `donutSVG` | `app/index.html` | 5665 |
| `downloadCSV` | `app/index.html` | 3496 |
| `duplicateProduct` | `app/index.html` | 3201 |
| `editBc` | `app/index.html` | 5741 |
| `editCatalog` | `app/index.html` | 2405 |
| `editClient` | `app/index.html` | 4863 |
| `editProduct` | `app/index.html` | 1921 |
| `editProduct` | `app/index.html` | 2341 |
| `editRestrictedCatalog` | `app/index.html` | 6023 |
| `effPrice` | `app/index.html` | 2045 |
| `endTour` | `app/index.html` | 4715 |
| `enforceBaseLogins` | `app/index.html` | 4846 |
| `enforceWholesalerActive` | `app/index.html` | 3680 |
| `ensureAllLoc` | `app/index.html` | 565 |
| `ensureLoc` | `app/index.html` | 558 |
| `ensureTourNodes` | `app/index.html` | 4659 |
| `epCellStockFromProduct` | `app/index.html` | 5332 |
| `epCellStockUniform` | `app/index.html` | 5324 |
| `epColEditor` | `app/index.html` | 5470 |
| `epColEditorGrid` | `app/index.html` | 5479 |
| `epEyeClose` | `app/index.html` | 5541 |
| `epEyeLoad` | `app/index.html` | 5535 |
| `epEyeNav` | `app/index.html` | 5537 |
| `epEyeSample` | `app/index.html` | 5538 |
| `epEyeUse` | `app/index.html` | 5540 |
| `epEyedrop` | `app/index.html` | 5523 |
| `epGridCell` | `app/index.html` | 5355 |
| `epPhotoGrid` | `app/index.html` | 5247 |
| `epSizesList` | `app/index.html` | 5302 |
| `esc` | `app/index.html` | 4249 |
| `esc2` | `app/index.html` | 5847 |
| `exitPreview` | `app/index.html` | 2430 |
| `exportAuditLogCSV` | `app/index.html` | 4117 |
| `exportClientsCSV` | `app/index.html` | 3501 |
| `exportOrdersCSV` | `app/index.html` | 5609 |
| `exportOwnerOrdersCSV` | `app/index.html` | 4207 |
| `exportWholesalersCSV` | `app/index.html` | 3498 |
| `favoriteDraftLines` | `app/index.html` | 1233 |
| `favoriteHeartBtn` | `app/index.html` | 1206 |
| `findByBarcode` | `app/index.html` | 5724 |
| `findProduct` | `app/index.html` | 537 |
| `flashSaved` | `app/index.html` | 950 |
| `fld` | `app/index.html` | 5692 |
| `flyToCart` | `app/index.html` | 1661 |
| `gd` | `app/index.html` | 1825 |
| `genStrongPassword` | `app/index.html` | 3892 |
| `gm` | `app/index.html` | 1826 |
| `grender` | `app/index.html` | 1808 |
| `gridStockIsSafeToSave` | `app/index.html` | 5364 |
| `gu` | `app/index.html` | 1827 |
| `hasVariantStock` | `app/index.html` | 799 |
| `heroCue` | `app/index.html` | 5244 |
| `heroImg` | `app/index.html` | 5243 |
| `heroTap` | `app/index.html` | 5245 |
| `hlBadge` | `app/index.html` | 2125 |
| `hlChip` | `app/index.html` | 2126 |
| `hlOpt` | `app/index.html` | 2124 |
| `hydrate` | `app/index.html` | 2857 |
| `ic` | `app/index.html` | 988 |
| `inDateRange` | `app/index.html` | 5555 |
| `invABC` | `app/index.html` | 5655 |
| `invAlerts` | `app/index.html` | 2551 |
| `invAlertsView` | `app/index.html` | 2580 |
| `invBarcodesView` | `app/index.html` | 5726 |
| `invCountRows` | `app/index.html` | 3352 |
| `invCountScopePickerHtml` | `app/index.html` | 3342 |
| `invCountView` | `app/index.html` | 3365 |
| `invDash` | `app/index.html` | 2572 |
| `invDead` | `app/index.html` | 5651 |
| `invForecast` | `app/index.html` | 5645 |
| `invForecastView` | `app/index.html` | 5668 |
| `invHealth` | `app/index.html` | 5659 |
| `invInsightsView` | `app/index.html` | 5679 |
| `invLocationsView` | `app/index.html` | 2712 |
| `invMovements` | `app/index.html` | 2751 |
| `invReceiveView` | `app/index.html` | 2627 |
| `invSet` | `app/index.html` | 5636 |
| `invSettingsView` | `app/index.html` | 5690 |
| `invStock` | `app/index.html` | 2582 |
| `invTab` | `app/index.html` | 2571 |
| `invValuation` | `app/index.html` | 2761 |
| `invVelWindow` | `app/index.html` | 5639 |
| `invVelocity` | `app/index.html` | 2545 |
| `isFavorited` | `app/index.html` | 1191 |
| `isLoginPhoneLike` | `app/index.html` | 872 |
| `isMapStock` | `app/index.html` | 753 |
| `jsAttrEsc` | `app/index.html` | 5318 |
| `lastAnnouncementTs` | `app/index.html` | 3229 |
| `lastOrderFor` | `app/index.html` | 2997 |
| `lineBg` | `app/index.html` | 5180 |
| `lineColourSplit` | `app/index.html` | 1641 |
| `listPrice` | `app/index.html` | 2043 |
| `loadMyProfile` | `app/index.html` | 836 |
| `locAsColourArray` | `app/index.html` | 774 |
| `locMapOf` | `app/index.html` | 660 |
| `locName` | `app/index.html` | 553 |
| `locPickerHTML` | `app/index.html` | 2624 |
| `locStockOf` | `app/index.html` | 824 |
| `locTotals` | `app/index.html` | 2711 |
| `logAudit` | `app/index.html` | 2819 |
| `logClientVisit` | `app/index.html` | 4909 |
| `loginPhoneToSyntheticEmail` | `app/index.html` | 873 |
| `lowStockPillHtml` | `app/index.html` | 2201 |
| `makeDefaultLoc` | `app/index.html` | 2737 |
| `maxPackUnits` | `app/index.html` | 1592 |
| `maxPacksForColour` | `app/index.html` | 1615 |
| `maybeAutoTour` | `app/index.html` | 4722 |
| `median` | `app/index.html` | 2544 |
| `migrateProductStock` | `app/index.html` | 673 |
| `mkProduct` | `app/index.html` | 473 |
| `modeLabel` | `app/index.html` | 1428 |
| `money` | `app/index.html` | 946 |
| `moqMessageHtml` | `app/index.html` | 2166 |
| `moqRemaining` | `app/index.html` | 2165 |
| `myCatalogs` | `app/index.html` | 536 |
| `myClients` | `app/index.html` | 2275 |
| `myLocations` | `app/index.html` | 551 |
| `myProducts` | `app/index.html` | 535 |
| `myRepRequests` | `app/index.html` | 4952 |
| `myReps` | `app/index.html` | 5077 |
| `nextPhoto` | `app/index.html` | 5246 |
| `noteVoiceBlock` | `app/index.html` | 4272 |
| `notifyNewArrivals` | `app/index.html` | 3238 |
| `oBtn` | `app/index.html` | 2934 |
| `obtn` | `app/index.html` | 1966 |
| `of` | `app/index.html` | 2374 |
| `onEpSizesChange` | `app/index.html` | 5344 |
| `onScanResult` | `app/index.html` | 5769 |
| `onboardingHtml` | `app/index.html` | 3553 |
| `openApp` | `app/index.html` | 846 |
| `openBuyerOrder` | `app/index.html` | 4459 |
| `openBuyerReorder` | `app/index.html` | 3105 |
| `openCatalog` | `app/index.html` | 2098 |
| `openDeactivateWholesaler` | `app/index.html` | 3640 |
| `openFavoritesReorder` | `app/index.html` | 1239 |
| `openGallery` | `app/index.html` | 1813 |
| `openProduct` | `app/index.html` | 1431 |
| `openProduct` | `app/index.html` | 2134 |
| `openReceive` | `app/index.html` | 2594 |
| `openReorderSheet` | `app/index.html` | 3021 |
| `openRepRequests` | `app/index.html` | 5119 |
| `openRequest` | `app/index.html` | 1349 |
| `openScanner` | `app/index.html` | 5745 |
| `openSupplier` | `app/index.html` | 1346 |
| `openSupplier` | `app/index.html` | 2069 |
| `openTransfer` | `app/index.html` | 2657 |
| `openWhatsappBroadcast` | `app/index.html` | 3268 |
| `openWhatsappShare` | `app/index.html` | 3278 |
| `openWholesalerSignup` | `app/index.html` | 1381 |
| `openZone` | `app/index.html` | 1466 |
| `opt` | `app/index.html` | 1923 |
| `opt` | `app/index.html` | 2349 |
| `opt` | `app/index.html` | 4034 |
| `ordInRange` | `app/index.html` | 5559 |
| `orderBreakdown` | `app/index.html` | 1619 |
| `orderContactHtml` | `app/index.html` | 4305 |
| `orderEditRequestSellerHtml` | `app/index.html` | 2433 |
| `orderEditableForBuyer` | `app/index.html` | 4359 |
| `orderLinesHtml` | `app/index.html` | 4308 |
| `orderLinesHtmlBuyer` | `app/index.html` | 4368 |
| `orderLinesHtmlEditable` | `app/index.html` | 2951 |
| `orderNextActionLabel` | `app/index.html` | 2948 |
| `orderRealized` | `app/index.html` | 2940 |
| `orderShipCounts` | `app/index.html` | 4339 |
| `orderStatusMeta` | `app/index.html` | 2941 |
| `orderStatusPillHtml` | `app/index.html` | 2945 |
| `orderSummary` | `app/index.html` | 1647 |
| `orderTimeLabel` | `app/index.html` | 4321 |
| `orderTimelineHtml` | `app/index.html` | 4344 |
| `orderTimelineStages` | `app/index.html` | 4330 |
| `orderTs` | `app/index.html` | 5570 |
| `orderZone` | `app/index.html` | 1459 |
| `outOfStockPillHtml` | `app/index.html` | 2180 |
| `ownerActivityLogEntries` | `app/index.html` | 4073 |
| `ownerActivityLogView` | `app/index.html` | 4079 |
| `ownerCopyLoginResult` | `app/index.html` | 3968 |
| `ownerCreateLogin` | `app/index.html` | 3905 |
| `ownerDash` | `app/index.html` | 3514 |
| `ownerEditProduct` | `app/index.html` | 4026 |
| `ownerEditWholesaler` | `app/index.html` | 3797 |
| `ownerGeneratePassword` | `app/index.html` | 3901 |
| `ownerLoginMessageText` | `app/index.html` | 3982 |
| `ownerLoginTypeToggle` | `app/index.html` | 3876 |
| `ownerManage` | `app/index.html` | 4015 |
| `ownerOnboardingChecklist` | `app/index.html` | 3539 |
| `ownerOpenProfile` | `app/index.html` | 3751 |
| `ownerOrdInRange` | `app/index.html` | 5560 |
| `ownerOrders` | `app/index.html` | 1997 |
| `ownerOrdersView` | `app/index.html` | 4191 |
| `ownerRequests` | `app/index.html` | 1984 |
| `ownerRequestsView` | `app/index.html` | 4126 |
| `ownerRevenueReport` | `app/index.html` | 3474 |
| `ownerRunSearch` | `app/index.html` | 4166 |
| `ownerSaveProduct` | `app/index.html` | 4053 |
| `ownerSaveWholesaler` | `app/index.html` | 3831 |
| `ownerSearchResults` | `app/index.html` | 4141 |
| `ownerSearchView` | `app/index.html` | 4162 |
| `ownerSendLoginEmail` | `app/index.html` | 4005 |
| `ownerSendLoginWhatsApp` | `app/index.html` | 3998 |
| `ownerTab` | `app/index.html` | 1967 |
| `ownerTab` | `app/index.html` | 2935 |
| `ownerToggleActive` | `app/index.html` | 3609 |
| `ownerTotals` | `app/index.html` | 3507 |
| `ownerWholesalers` | `app/index.html` | 1968 |
| `ownerWholesalersView` | `app/index.html` | 3559 |
| `pAxes` | `app/index.html` | 636 |
| `pColourNames` | `app/index.html` | 594 |
| `padCancel` | `app/index.html` | 1836 |
| `padDone` | `app/index.html` | 1837 |
| `padKey` | `app/index.html` | 1835 |
| `parseBulkColours` | `app/index.html` | 5513 |
| `pcv` | `app/index.html` | 5261 |
| `pendingWholesalerSignups` | `app/index.html` | 3697 |
| `persist` | `app/index.html` | 2852 |
| `pickGallery` | `app/index.html` | 1822 |
| `pickListHtml` | `app/index.html` | 2968 |
| `pickProductImg` | `app/index.html` | 5227 |
| `pickProductImgs` | `app/index.html` | 5248 |
| `placeOrder` | `app/index.html` | 1703 |
| `postCycleCount` | `app/index.html` | 3390 |
| `prepackZone` | `app/index.html` | 1484 |
| `previewCatalog` | `app/index.html` | 2429 |
| `previewCustomer` | `app/index.html` | 2428 |
| `priceChangedPillHtml` | `app/index.html` | 2210 |
| `printPickList` | `app/index.html` | 2988 |
| `prodBg` | `app/index.html` | 5179 |
| `prodCount` | `app/index.html` | 827 |
| `productLowStock` | `app/index.html` | 2197 |
| `productMoq` | `app/index.html` | 2164 |
| `productOutOfStock` | `app/index.html` | 2179 |
| `productPriceChanged` | `app/index.html` | 2209 |
| `productTotalStock` | `app/index.html` | 2178 |
| `psizes` | `app/index.html` | 5623 |
| `psizesInit` | `app/index.html` | 5625 |
| `pwaCloseOverlay` | `app/index.html` | 6208 |
| `pwaHideButton` | `app/index.html` | 6201 |
| `pwaInstallClick` | `app/index.html` | 6211 |
| `pwaIsIOS` | `app/index.html` | 6184 |
| `pwaIsIOSChrome` | `app/index.html` | 6191 |
| `pwaIsStandalone` | `app/index.html` | 6183 |
| `pwaOverlay` | `app/index.html` | 6210 |
| `pwaShowButton` | `app/index.html` | 6199 |
| `q` | `app/index.html` | 4590 |
| `ratioOf` | `app/index.html` | 5624 |
| `ratioZone` | `app/index.html` | 1518 |
| `recalc` | `app/index.html` | 1558 |
| `recalc` | `app/index.html` | 2154 |
| `recalcBuyerOrderTotals` | `app/index.html` | 4363 |
| `recalcStock` | `app/index.html` | 804 |
| `reconcileLocToStock` | `app/index.html` | 812 |
| `refreshOrderCard` | `app/index.html` | 1545 |
| `refreshReceiveSize` | `app/index.html` | 2608 |
| `refreshReps` | `app/index.html` | 5083 |
| `refreshRvSize` | `app/index.html` | 2641 |
| `refreshSellerLinks` | `app/index.html` | 5849 |
| `removeBrandLogo` | `app/index.html` | 2310 |
| `removeBuyerOrderLine` | `app/index.html` | 4397 |
| `removeEpCol` | `app/index.html` | 5498 |
| `removeEpImg` | `app/index.html` | 5249 |
| `removeLine` | `app/index.html` | 1701 |
| `removeReorderLine` | `app/index.html` | 3084 |
| `removeRep` | `app/index.html` | 5165 |
| `renameLocation` | `app/index.html` | 2735 |
| `render` | `app/index.html` | 955 |
| `renderBuyer` | `app/index.html` | 972 |
| `renderBuyer` | `app/index.html` | 2050 |
| `renderEpCols` | `app/index.html` | 5496 |
| `renderInventory` | `app/index.html` | 2562 |
| `renderOwner` | `app/index.html` | 1848 |
| `renderOwner` | `app/index.html` | 1951 |
| `renderOwner` | `app/index.html` | 2922 |
| `renderRatioOut` | `app/index.html` | 1546 |
| `renderSeller` | `app/index.html` | 1847 |
| `renderSeller` | `app/index.html` | 1856 |
| `renderSeller` | `app/index.html` | 2249 |
| `reorderDraftHtml` | `app/index.html` | 3071 |
| `reorderDraftLinesFromOrder` | `app/index.html` | 3007 |
| `reorderDraftRowsHtml` | `app/index.html` | 3029 |
| `reorderLinePrice` | `app/index.html` | 3003 |
| `reorderSheetHtml` | `app/index.html` | 3048 |
| `repActivitySummaryHtml` | `app/index.html` | 5105 |
| `repLastOrderTs` | `app/index.html` | 5100 |
| `repOrderCount` | `app/index.html` | 5099 |
| `resetDemo` | `app/index.html` | 2862 |
| `resizeImageFile` | `app/index.html` | 5188 |
| `resolveRepRequest` | `app/index.html` | 5123 |
| `respondToEditRequest` | `app/index.html` | 2439 |
| `revertGridIfTurnedOff` | `app/index.html` | 5395 |
| `revertProductStock` | `app/index.html` | 706 |
| `rvCols` | `app/index.html` | 2646 |
| `salesClientFilter` | `app/index.html` | 5011 |
| `salesCoverageHtml` | `app/index.html` | 4890 |
| `salesEnterClient` | `app/index.html` | 5018 |
| `salesHasUsualOrder` | `app/index.html` | 5031 |
| `salesNewClient` | `app/index.html` | 5062 |
| `salesOpenUsualOrder` | `app/index.html` | 5047 |
| `salesPick` | `app/index.html` | 4970 |
| `salesRequestSectionHtml` | `app/index.html` | 4956 |
| `salesSaveUsualOrder` | `app/index.html` | 5032 |
| `salesSwitch` | `app/index.html` | 5069 |
| `salesUse` | `app/index.html` | 5056 |
| `sanitizeColourName` | `app/index.html` | 622 |
| `saveBcEdit` | `app/index.html` | 5742 |
| `saveCatalog` | `app/index.html` | 2423 |
| `saveClient` | `app/index.html` | 4864 |
| `saveClientVisit` | `app/index.html` | 4923 |
| `saveInvSettings` | `app/index.html` | 5699 |
| `saveLocal` | `app/index.html` | 2839 |
| `saveProduct` | `app/index.html` | 1936 |
| `saveProduct` | `app/index.html` | 2377 |
| `saveRestrictedCatalog` | `app/index.html` | 6062 |
| `sbPull` | `app/index.html` | 2835 |
| `sbPush` | `app/index.html` | 2833 |
| `sbtn` | `app/index.html` | 1872 |
| `scanCountJump` | `app/index.html` | 3450 |
| `scanFindProduct` | `app/index.html` | 5808 |
| `scanManual` | `app/index.html` | 5767 |
| `scanReceive` | `app/index.html` | 5804 |
| `sectionOpened` | `app/index.html` | 4821 |
| `seg` | `app/index.html` | 4591 |
| `sellerCatalogs` | `app/index.html` | 2391 |
| `sellerClients` | `app/index.html` | 2505 |
| `sellerCopyLoginResult` | `app/index.html` | 5972 |
| `sellerDash` | `app/index.html` | 2311 |
| `sellerGeneratePassword` | `app/index.html` | 5919 |
| `sellerLinks` | `app/index.html` | 5860 |
| `sellerLoginMessageText` | `app/index.html` | 5984 |
| `sellerLoginTypeToggle` | `app/index.html` | 5907 |
| `sellerOrders` | `app/index.html` | 1874 |
| `sellerOrders` | `app/index.html` | 2444 |
| `sellerOrdersTab` | `app/index.html` | 5572 |
| `sellerProducts` | `app/index.html` | 1909 |
| `sellerProducts` | `app/index.html` | 2324 |
| `sellerRepRequestsSectionHtml` | `app/index.html` | 5129 |
| `sellerReport` | `app/index.html` | 5585 |
| `sellerRepsSection` | `app/index.html` | 5139 |
| `sellerRequests` | `app/index.html` | 1892 |
| `sellerSendLoginEmail` | `app/index.html` | 6000 |
| `sellerSendLoginWhatsApp` | `app/index.html` | 5993 |
| `sellerTab` | `app/index.html` | 1873 |
| `sellerTab` | `app/index.html` | 2274 |
| `sendRepRequest` | `app/index.html` | 4939 |
| `seriesZone` | `app/index.html` | 1504 |
| `setBc` | `app/index.html` | 5723 |
| `setBuyerOrdF` | `app/index.html` | 4535 |
| `setBuyerOrdFrom` | `app/index.html` | 4536 |
| `setBuyerOrdStatus` | `app/index.html` | 4534 |
| `setBuyerOrdTo` | `app/index.html` | 4537 |
| `setBuyerOrderLineNote` | `app/index.html` | 4402 |
| `setBuyerOrderLineQty` | `app/index.html` | 4389 |
| `setBuyerOrderNote` | `app/index.html` | 4421 |
| `setCartNote` | `app/index.html` | 1702 |
| `setCountQty` | `app/index.html` | 3336 |
| `setDiscoverMode` | `app/index.html` | 1178 |
| `setMarketplaceCategory` | `app/index.html` | 1179 |
| `setOrdF` | `app/index.html` | 5564 |
| `setOrdFrom` | `app/index.html` | 5565 |
| `setOrdNote` | `app/index.html` | 4282 |
| `setOrdTo` | `app/index.html` | 5566 |
| `setOwnerActivityFilter` | `app/index.html` | 4078 |
| `setOwnerOrdF` | `app/index.html` | 5567 |
| `setOwnerOrdFrom` | `app/index.html` | 5568 |
| `setOwnerOrdTo` | `app/index.html` | 5569 |
| `setReorderQty` | `app/index.html` | 3079 |
| `setReport` | `app/index.html` | 5571 |
| `setRevF` | `app/index.html` | 3471 |
| `setRevFrom` | `app/index.html` | 3472 |
| `setRevTo` | `app/index.html` | 3473 |
| `setSizePreset` | `app/index.html` | 5627 |
| `setTheme` | `app/index.html` | 935 |
| `shade` | `app/index.html` | 5259 |
| `shake` | `app/index.html` | 1660 |
| `shareLink` | `app/index.html` | 5848 |
| `showErr` | `app/index.html` | 5938 |
| `signOut` | `app/index.html` | 923 |
| `sizeCellFieldHtml` | `app/index.html` | 5453 |
| `startCameraScan` | `app/index.html` | 5756 |
| `startCycleCount` | `app/index.html` | 3292 |
| `startTour` | `app/index.html` | 4651 |
| `statCard` | `app/index.html` | 1982 |
| `stockMapOf` | `app/index.html` | 653 |
| `stockVOf` | `app/index.html` | 784 |
| `stopScan` | `app/index.html` | 5765 |
| `submitBuyerOrderEditRequest` | `app/index.html` | 4439 |
| `submitBuyerReorder` | `app/index.html` | 3127 |
| `submitReorder` | `app/index.html` | 3089 |
| `submitRepRequestForm` | `app/index.html` | 4948 |
| `submitRequest` | `app/index.html` | 1364 |
| `submitWholesalerSignup` | `app/index.html` | 1395 |
| `supplierFilter` | `app/index.html` | 1343 |
| `syncWholesalerActiveToRealTable` | `app/index.html` | 3634 |
| `tb` | `app/index.html` | 4592 |
| `tfCols` | `app/index.html` | 2676 |
| `tfMax` | `app/index.html` | 2688 |
| `tfRefreshSize` | `app/index.html` | 2680 |
| `tick` | `app/index.html` | 5759 |
| `toast` | `app/index.html` | 948 |
| `togCol` | `app/index.html` | 1534 |
| `togSize` | `app/index.html` | 1533 |
| `toggleActive` | `app/index.html` | 1983 |
| `toggleActivityGroup` | `app/index.html` | 1072 |
| `toggleArchiveProduct` | `app/index.html` | 3222 |
| `toggleBulkMode` | `app/index.html` | 3164 |
| `toggleBulkSel` | `app/index.html` | 3170 |
| `toggleCatItem` | `app/index.html` | 2420 |
| `toggleClientAccess` | `app/index.html` | 2038 |
| `toggleCountSort` | `app/index.html` | 3335 |
| `toggleEpGrid` | `app/index.html` | 5350 |
| `toggleFavorite` | `app/index.html` | 1196 |
| `toggleFollowWholesaler` | `app/index.html` | 1180 |
| `toggleLaunch` | `app/index.html` | 2404 |
| `toggleLineShipped` | `app/index.html` | 2957 |
| `toggleLinkClient` | `app/index.html` | 6059 |
| `toggleLinkItem` | `app/index.html` | 6056 |
| `toggleLogVisit` | `app/index.html` | 4917 |
| `toggleOffline` | `app/index.html` | 943 |
| `toggleRec` | `app/index.html` | 4285 |
| `toggleRestrictedLaunch` | `app/index.html` | 6008 |
| `toggleTheme` | `app/index.html` | 942 |
| `tourNext` | `app/index.html` | 4710 |
| `tourPlace` | `app/index.html` | 4684 |
| `tourPrev` | `app/index.html` | 4712 |
| `tourShow` | `app/index.html` | 4672 |
| `transferSizeFieldHtml` | `app/index.html` | 5463 |
| `typeQty` | `app/index.html` | 1833 |
| `uploadBrandLogo` | `app/index.html` | 2291 |
| `uploadBrandLogoFile` | `app/index.html` | 2301 |
| `uploadProductImg` | `app/index.html` | 5213 |
| `uploadVoice` | `app/index.html` | 4259 |
| `variantKeysOf` | `app/index.html` | 756 |
| `variantSelfTest` | `app/index.html` | 720 |
| `vkey` | `app/index.html` | 645 |
| `vsum` | `app/index.html` | 590 |
| `wLocations` | `app/index.html` | 550 |
| `whatsappBroadcastSheetHtml` | `app/index.html` | 3257 |
| `whatsappBroadcastText` | `app/index.html` | 3246 |
| `wholesaler` | `app/index.html` | 947 |
| `wholesalerIsPublic` | `app/index.html` | 1080 |
| `wholesalerProductSearchBlob` | `app/index.html` | 1088 |
| `wholesalerSignupsSectionHtml` | `app/index.html` | 3701 |

## 8. Files by size

| Lines | File |
|---|---|
| 6249 | `app/index.html` |
| 16 | `app/sw.js` |
