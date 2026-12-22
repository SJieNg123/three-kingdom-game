# 原始碼索引

以下依實際組裝順序列出。行號以V25.2 分檔版為準，修改後可能改變。

## 共用模組

不屬於戰場的 ES 模組，戰場檔案各自匯入用到的名稱。src/core 不依賴遊戲狀態，src/combat 存放戰鬥相關的狀態與邏輯，src/render 是 Three.js 工具，src/audio 是音效，src/state 是多個檔案共同改寫的戰場與選單狀態。

### [math.js](src/core/math.js)　數學工具

`clamp` L5　·　`lerp` L6　·　`smooth` L7　·　`dirDistance` L9

### [random.js](src/core/random.js)　可重現的亂數產生器

`rng` L4　·　`rand` L5　·　`pick` L9　·　`reseed` L11

### [fighter.js](src/combat/fighter.js)　玩家武將的戰鬥狀態

`createActor` L5　·　`fighter` L56　·　`resetTechnique` L58　·　`resetHurt` L75

### [profiles.js](src/combat/profiles.js)　角色的時間與格擋參數

`PLAYER` L5　·　`OFFICER` L38　·　`officerProfile` L57

### [reach.js](src/combat/reach.js)　攻擊的高度範圍

`REACH` L6　·　`withinHeight` L14

### [rules.js](src/combat/rules.js)　戰鬥狀態與轉換規則

`TIMING` L12　·　`STATES` L16　·　`stateOf` L27　·　`isHurt` L40　·　`canAct` L45　·　`canUkemi` L50　·　`canGuard` L58　·　`tickTechnique` L63　·　`tickHurt` L78　·　`releaseTechnique` L84　·　`cancelTechnique` L90　·　`raiseGuard` L98　·　`openParry` L102　·　`takeParry` L115　·　`useCounter` L126　·　`clearParry` L134　·　`guardHit` L141　·　`spendGuard` L152　·　`startCharge` L162　·　`growCharge` L171　·　`beginRoll` L179　·　`takeHit` L192　·　`beginUkemi` L205

### [kit.js](src/render/kit.js)　Three.js 工具：場景、鏡頭、燈光、材質、幾何與色盤

`fit` L15　·　`canvas` L19　·　`ink` L25　·　`scene` L48　·　`tex` L63　·　`mesh` L69　·　`group` L76　·　`wrapHorizon` L82　·　`armor` L93　·　`rgb` L116　·　`tone` L120　·　`Model` L123　·　`plane` L217　·　`FIGURE` L230

### [sound.js](src/audio/sound.js)　戰鬥音效與戰鼓

`unlock` L13　·　`note` L29　·　`sfx` L56　·　`drums` L94

### [game.js](src/state/game.js)　多個戰場檔案共同改寫的狀態

`game` L11

### [style.js](src/render/style.js)　可愛畫風試作（`?style=cute`）

`CUTE` L8　·　`CHIBI` L15　·　`cartoonSky` L36　·　`outliner` L50

### [overlay.js](src/state/overlay.js)　戰場與選單共用的戰後畫面狀態

`overlay` L39　·　`overlayChanged` L40　·　`subscribeOverlay` L46

### [menu.js](src/state/menu.js)　多個選單檔案共同改寫的狀態與畫面訂閱

`ui` L3　·　`changed` L25　·　`subscribe` L35　·　`currentVersion` L39

## 戰場

每個檔案都是 ES 模組，從 [index.js](src/battle/index.js) 匯入其他戰場檔案的名稱。index.js 依下列順序匯出全部檔案，各檔案也照這個順序執行。

### [rendering.js](src/battle/rendering.js)　WebGL 2 渲染器與天空（出戰時建立）

`renderer` L26　·　`sky` L39

### [scenery.js](src/battle/scenery.js)　城樓、旗幟、樹木與火盆

`stoneMap` L23　·　`wall` L89　·　`tower` L107　·　`bannerMap` L254　·　`flag` L295　·　`brazier` L314　·　`mapleMap` L329　·　`tree` L353

### [terrain.js](src/battle/terrain.js)　原野地表、地圖縮放與城池尺寸

`terrain252` L23　·　`onField` L137　·　`expand251` L146

### [garrison.js](src/battle/garrison.js)　據點守軍、武將兵力與敗退撤兵

`planGarrison` L51　·　`moraleBand` L76　·　`routOnDefeat` L83

### [layouts.js](src/battle/layouts.js)　三關據點、道路與補給資料

`addRoute` L142　·　`trackAt` L178　·　`opposite` L183　·　`waypoints` L186

### [roads-posts.js](src/battle/roads-posts.js)　道路、驛站與糧倉模型

`routeDecor` L22　·　`campProps` L58　·　`makePost` L134　·　`point` L277　·　`layRoad` L285

### [navigation.js](src/battle/navigation.js)　跨野尋路、牆角繞行與進城判斷

`inside252` L7　·　`clear252` L10　·　`graph252` L35　·　`openPath252` L55　·　`legs252` L107　·　`routeTo` L116　·　`guideTarget` L120　·　`guideWalk` L138　·　`approach252` L145　·　`planTrip` L174

### [forts.js](src/battle/forts.js)　城牆建模、入口配置與場景建立

`makeFort` L63　·　`hideForeground` L198　·　`buildField` L208　·　`world` L303　·　`fieldVisual` L356

### [atmosphere.js](src/battle/atmosphere.js)　批次繪製、天候與落葉

`radial` L8　·　`batch` L27　·　`sprites` L37　·　`put` L55　·　`flush` L64　·　`weather` L72　·　`autumn` L251

### [hero.js](src/battle/hero.js)　呂布模型、武器與披風

`blade` L22　·　`capeTex` L79　·　`buildHero` L155

### [horses.js](src/battle/horses.js)　坐騎模型、養成效果與步態

`redHare` L37　·　`nearTerrain` L173　·　`terrainPiece` L179　·　`prepare21` L225　·　`rideKill21` L239　·　`saddleModel21` L247　·　`post21` L259　·　`pin21` L266　·　`relayHorses` L286　·　`horsePose` L296

### [heroes.js](src/battle/heroes.js)　關羽、諸葛亮與其他武將造型

`guanModel` L49　·　`scholarlyAttire` L181　·　`rigCopy` L265　·　`dress` L325　·　`specialPose` L359　·　`dress22` L695　·　`motion22` L704

### [hero-effects.js](src/battle/hero-effects.js)　武將外觀、變身與特效

`styleGuest` L38　·　`skinHero` L59　·　`demonPower` L86　·　`soulArc` L115　·　`shatter` L181　·　`renderStorm` L202　·　`cloth` L249

### [soldier-stats.js](src/battle/soldier-stats.js)　關卡狀態、兵種數值與近遠程支援

`season` L72　·　`unitStats` L123　·　`dmg` L184　·　`heroAttack` L187　·　`heroDefense` L197　·　`swordModel` L206　·　`shieldModel` L232　·　`archerModel` L259　·　`arrowModel` L283　·　`fireArrow` L298　·　`projectiles` L326　·　`renderArrows` L346　·　`clearSupport` L405　·　`bannerCry` L408　·　`rally` L438　·　`scout` L470　·　`lob` L484　·　`rockStep` L523　·　`supportVisual` L550

### [soldier-ai.js](src/battle/soldier-ai.js)　特殊兵種、編隊與攻擊行為

`roster23` L50　·　`chief23` L59　·　`captain23` L62　·　`formation23` L66　·　`front23` L71　·　`cancel23` L76　·　`lock23` L81　·　`release23` L90　·　`bolt23` L96　·　`march23` L122　·　`special23` L129　·　`actionAI` L253

### [soldiers.js](src/battle/soldiers.js)　士兵模型、物件池與重生

`soldiers` L32　·　`spawn` L107　·　`joint` L183　·　`armTo` L192

### [soldier-rendering.js](src/battle/soldier-rendering.js)　特殊兵種渲染、武器與四肢

`kitBatch23` L33　·　`resetBatches23` L39　·　`finishBatches23` L42　·　`make23` L48　·　`attach23` L195　·　`warn23` L199　·　`body23` L232　·　`arms23` L328　·　`gear` L407

### [field-columns.js](src/battle/field-columns.js)　野外行軍隊伍與截擊

`fieldRanks252` L32　·　`drawRanks252` L189　·　`fieldFoes252` L239

### [animation.js](src/battle/animation.js)　士兵繪製與主角動作

`drawMen` L47　·　`pose` L185　·　`animateRig` L228

### [camera.js](src/battle/camera.js)　視角、持續橫移與鏡頭避障

`resetCamera` L62　·　`rotateKey` L81　·　`relativeMove` L90　·　`registerWall` L108　·　`clearance` L125　·　`freeBearing` L144　·　`updateOrbit` L166　·　`lens` L222　·　`lateralOffset` L295　·　`draw` L298

### [effects.js](src/battle/effects.js)　粒子、攻擊光效與震波

`emit` L44　·　`strikeFX` L48　·　`ringFire` L86　·　`updateParticles` L118　·　`arcTex` L178　·　`effects` L247

### [session.js](src/battle/session.js)　按鍵、訊息與戰況初值

`msg` L12

### [officers.js](src/battle/officers.js)　敵將生成、決策、武器與傷害

`officerModel` L94　·　`initChampion` L267　·　`championPose` L288　·　`blastPlayer` L346　·　`enemyPulse` L358　·　`rivalAI` L372　·　`poseOfficer` L455　·　`makeOfficer` L539　·　`staggerOfficer` L579　·　`syncKnock` L585　·　`airHeight` L593　·　`officerBody` L597　·　`raiseOfficerGuard` L603　·　`enterOfficer` L607　·　`officerAI` L621　·　`dodge` L730　·　`officerHit` L754

### [officer-hud.js](src/battle/officer-hud.js)　敵將提示、運鏡與戰鬥重設

`officerHUD` L19　·　`officerLabel` L54　·　`officerPan` L73　·　`officerTimers` L100　·　`resetEncounter` L110

### [riding-combat.js](src/battle/riding-combat.js)　跳躍、騎乘與衝撞

`clash` L49　·　`renderClashes` L76　·　`jumpStep` L85　·　`resetRide` L126　·　`toggleRide` L133　·　`rideStatus` L168　·　`onTroopDeath` L183　·　`onCaptainDeath` L198　·　`ramTarget` L239　·　`ram` L286　·　`rideStep` L308

### [abilities.js](src/battle/abilities.js)　扇擊、琴音、格擋與受傷

`inFan` L64　·　`gust` L101　·　`drawArts` L166　·　`pluck` L210　·　`hurl` L221　·　`songPulse` L264　·　`captainDefense` L342　·　`interruptRun` L345　·　`blockHit` L350　·　`stance` L358　·　`actionHUD` L370　·　`resetArts` L387　·　`hurtHero` L404

### [combat.js](src/battle/combat.js)　攻擊命中、連擊與敵兵行為

`range22` L81　·　`attack22` L96　·　`bonus22` L139　·　`lastPulse22` L146　·　`volley22` L160　·　`renderVolley22` L185　·　`impact22` L210　·　`heroFeet` L238　·　`strikeBand` L242　·　`knock` L245　·　`enemyAI` L386

### [items.js](src/battle/items.js)　掉落道具與增益效果

`potionModel` L26　·　`threshold` L95　·　`resetItems` L98　·　`dropped` L108　·　`itemTimers` L149　·　`pickups` L158　·　`renderItems` L205　·　`itemStatus` L255

### [morale.js](src/battle/morale.js)　士氣、補給風險與傷亡

`mapState231` L63　·　`risks231` L104　·　`causes231` L126　·　`title231` L129　·　`news231` L132　·　`shift231` L137　·　`drain231` L146　·　`losses231` L165　·　`fallen231` L176　·　`shock231` L198　·　`moralePower231` L208　·　`guard231` L221　·　`replace231` L234　·　`officerPower231` L239　·　`report` L251　·　`averageSpirit` L247

### [formations.js](src/battle/formations.js)　軍陣、集結與射擊

`initialize13` L136　·　`bonus13` L152　·　`fieldPower13` L158　·　`canRush13` L169　·　`startRush13` L178　·　`muster13` L206　·　`morale13` L228　·　`stance13` L269　·　`order13` L278　·　`lineOrigin13` L319　·　`goal13` L334　·　`leaders13` L343　·　`position13` L395　·　`station13` L409　·　`redManeuver13` L498　·　`redRank13` L517　·　`shoot13` L551　·　`arrowHit13` L576

### [tactics.js](src/battle/tactics.js)　戰術預估、執行與敵軍反制

`reset24` L106　·　`route24` L118　·　`ticket24` L142　·　`notify24` L170　·　`muster24` L175　·　`finish24` L206　·　`deploy24` L231　·　`close24` L261　·　`release24` L264　·　`stepField24` L302　·　`advance24` L334　·　`schemes24` L380　·　`detachment24` L421　·　`forming24` L424　·　`wing24` L427　·　`position24` L433　·　`maneuver24` L457　·　`zones24` L509

### [tactics-ui.js](src/battle/tactics-ui.js)　戰術面板與操作

`status24` L22　·　`warSignal24` L30　·　`uiMode24` L56　·　`toggleBoard24` L62　·　`team24` L88　·　`select24` L93　·　`key24` L120　·　`glyph24` L144　·　`selector24` L159　·　`showBoard24` L184　·　`paint24` L286

### [logistics.js](src/battle/logistics.js)　戰役開局、補給網與道路加成

`warSetup` L37　·　`onStation` L141　·　`supplyGraph` L155　·　`connected` L172　·　`roadRate` L175　·　`legCost` L179　·　`knownRoad` L189　·　`supplyCheck` L192　·　`supplyTick` L197　·　`supplyPower` L228　·　`signal` L231　·　`logisticsReset` L234　·　`traveler` L246　·　`logisticsHUD` L282　·　`supplyText` L313　·　`refresh10` L324

### [map-icons.js](src/battle/map-icons.js)　據點提示與地圖圖示

`nodeAt` L6　·　`nodeTip` L10　·　`pointerSite` L35　·　`restoreTip` L49　·　`mapRoads` L54　·　`drawSite` L78

### [campaign.js](src/battle/campaign.js)　派兵、行軍、攻防與戰略時鐘

`armyPath` L59　·　`sendTo` L62　·　`deployRaid` L81　·　`retire` L95　·　`takeLoss` L105　·　`nextBlue` L120　·　`invade` L146　·　`march` L208　·　`warFinish` L271　·　`conquered` L279　·　`loseFort` L315　·　`dealFallen` L331　·　`routed` L344　·　`officerLost` L349　·　`sector` L383　·　`campaignStep` L448


### [patrols.js](src/battle/patrols.js)　敵我巡邏小隊、途中交戰

`patrolSetup` L33　·　`newPatrol` L36　·　`walkOn` L59　·　`patrolArrive` L78　·　`patrolTick` L87　·　`disband` L148

### [overview.js](src/battle/overview.js)　俯瞰模式與軍團狀態

`canLook13` L58　·　`toggleHigh13` L69　·　`planView13` L83　·　`indicators13` L103　·　`controls13` L164　·　`rankUI13` L212　·　`hud13` L257　·　`map13` L273　·　`createCorps` L278

### [allies.js](src/battle/allies.js)　友軍編隊、攻擊與繪製

`joinCompany` L65　·　`syncFriends` L122　·　`soldierTarget` L130　·　`activeFriend` L156　·　`smallSparks` L165　·　`hurtFriend` L169　·　`allyStrike` L191　·　`friendsStep` L229　·　`drawFriends` L303

### [council.js](src/battle/council.js)　戰況預測、軍議與調兵

`warHud` L42　·　`uiMode231` L61　·　`toggle231` L69　·　`select231` L80　·　`forecast231` L93　·　`preview231` L104　·　`symbol231` L120　·　`reason231` L123　·　`showForecast231` L142　·　`mark231` L253　·　`browse231` L292　·　`lineUp` L308　·　`showOrders` L355　·　`chooseMap` L436

### [map.js](src/battle/map.js)　小地圖、全圖與據點旗色

`markers` L26　·　`paintMap` L73　·　`toggleChart` L206

### [zones.js](src/battle/zones.js)　戰區切換、戰場重設與占領

`flagColor` L41　·　`moveScenery` L53　·　`changeTown` L64　·　`updateZone` L120　·　`startField` L133　·　`capture` L169　·　`areaTick` L198

### [gate-model.js](src/battle/gate-model.js)　城門、攻城器械與雲梯模型

`fortPort` L29　·　`siegeEngine` L148　·　`outward` L281　·　`placeAt` L284

### [gates.js](src/battle/gates.js)　警戒、門扇開合、碰撞與搶門

`resetWatch252` L24　·　`warn252` L28　·　`aperture252` L41　·　`watch252` L44　·　`nearest252` L91　·　`rush252` L103　·　`collide252` L125　·　`doorLabel252` L146　·　`gateMap252` L157　·　`sideOf` L179　·　`depth11` L182　·　`lateral11` L185　·　`contested` L188

### [street-model.js](src/battle/street-model.js)　街巷、內門、火藥桶與絞盤模型

`set25` L22　·　`scene25` L205

### [wall-battle.js](src/battle/wall-battle.js)　城牆戰、巷戰與內外門切換

`crew25` L72　·　`occupy25` L105　·　`leaveWall25` L119　·　`inner25` L131　·　`wallWalk25` L172　·　`stepCrew25` L185　·　`finishGuard25` L295　·　`impact25` L304　·　`powder25` L336　·　`strike25` L358　·　`auto25` L409　·　`drawCrew25` L426　·　`line25` L452

### [siege.js](src/battle/siege.js)　攻城進度、器械與城門耐久

`newSiege` L54　·　`resetSieges` L93　·　`arriveGate` L103　·　`portBurst` L118　·　`woodBlast` L137　·　`unseal` L163　·　`woundGate` L216　·　`hurtMachine` L231　·　`siegeAttack` L269　·　`aimVolley` L330　·　`bowTick` L354　·　`siegeShot` L391　·　`machineTick` L397　·　`distantSiege` L480

### [siege-input.js](src/battle/siege-input.js)　攻城指令、登梯與玩家碰撞

`requestSiege` L40　·　`traverseLadder` L104　·　`ladderPose` L120　·　`frontCollision` L137　·　`siegeAutomation` L149　·　`watchWall` L178

### [siege-view.js](src/battle/siege-view.js)　門扇動畫、攻城部隊與提示

`drawSiege` L59　·　`showSiegeTroops` L217　·　`siegeHUD` L330　·　`fieldHud` L396　·　`stepHaste` L423　·　`windVisual` L486

### [duels.js](src/battle/duels.js)　武將單挑、場地與圍觀軍士

`crowd12` L146　·　`floorOffset` L229　·　`offer12` L240　·　`clear12` L256　·　`tauntReason12` L277　·　`tauntTick12` L282　·　`refuse12` L309　·　`within12` L315　·　`silence12` L325　·　`challenge12` L338　·　`resolve12` L417　·　`release12` L451　·　`parry12` L487　·　`counter12` L503　·　`tick12` L511　·　`border12` L541　·　`face12` L550　·　`steer12` L569　·　`duelLens12` L593　·　`duelHint12` L620　·　`hud12` L644　·　`readyGuard12` L694　·　`demoGuard12` L699

### [objectives.js](src/battle/objectives.js)　戰場軍令、護送與伏兵

`reset14` L87　·　`alert14` L142　·　`record14` L147　·　`rescue14` L174　·　`saveVanguard14` L189　·　`escort14` L204　·　`finishEscort14` L217　·　`ambush14` L235　·　`enemies14` L279　·　`cartFight14` L282　·　`drive14` L362　·　`raid14` L379　·　`finishRaid14` L387　·　`surprise14` L413　·　`advance14` L430　·　`driveAuto14` L486　·　`cast14` L517　·　`targets14` L579　·　`drawRaiders14` L585　·　`draw14` L728　·　`map14` L872　·　`clock14` L897　·　`guide14` L901　·　`point14` L921　·　`hud14` L954　·　`panel14` L1044　·　`choose14` L1107

### [defense.js](src/battle/defense.js)　城防部署、守備與反撲

`stock15` L73　·　`init15` L87　·　`defend15` L111　·　`fell15` L125　·　`spot15` L134　·　`urgent15` L169　·　`priority231` L183　·　`forecast15` L192　·　`advanceFront15` L226　·　`cost15` L254　·　`valid15` L258　·　`dispatch15` L287　·　`auto15` L344　·　`sentry15` L353　·　`fort15` L360　·　`drawGuard15` L363　·　`launch15` L374　·　`landing15` L389　·　`barrage15` L418　·　`tick15` L464　·　`draw15` L545　·　`trace15` L601　·　`hud15` L643　·　`panel15` L658　·　`show15` L693　·　`atlas15` L772

### [combos.js](src/battle/combos.js)　連招、蓄力攻擊與翻滾

`reset16` L141　·　`call16` L157　·　`guard16` L161　·　`parry16` L167　·　`clock16` L192　·　`press16` L206　·　`tumble16` L245　·　`airTarget16` L254　·　`technique16` L275　·　`launch16` L397　·　`start16` L429　·　`motion16` L507　·　`within16` L551　·　`onContact16` L561　·　`impact16` L607　·　`pose16` L637　·　`light16` L727　·　`hud16` L750　·　`manual16` L806

### [spirit.js](src/battle/spirit.js)　武將戰意、覺醒及招式提示

`reset17` L70　·　`build17` L96　·　`parry17` L105　·　`brink17` L115　·　`power17` L130　·　`wake17` L138　·　`clock17` L195　·　`near17` L216　·　`cast17` L238　·　`join17` L259　·　`blast17` L320　·　`impact17` L342　·　`sealMap17` L383　·　`draw17` L452　·　`obstruct17` L554　·　`hud17` L572　·　`closeGuide23` L609　·　`toggleGuide23` L614　·　`page17` L625

### [loop.js](src/battle/loop.js)　戰鬥主迴圈、模擬與畫質

`fight` L106　·　`hud` L447　·　`graphics` L478　·　`simulate` L503　·　`frame` L541

### [hud.js](src/battle/hud.js)　目標血條、據點進度與士氣提示

`hitUI` L39　·　`renderEnemyUI` L75　·　`detailsUI` L103　·　`resetUI` L118　·　`clockUI` L135　·　`noticeUI` L143　·　`fieldHUD` L201

### [relics.js](src/battle/relics.js)　秘武挑戰、裝備與戰利品

`trialSnapshot201` L45　·　`toggleTrial201` L72　·　`drawTrial201` L82　·　`resetTrial201` L119　·　`endTrial201` L139　·　`armed19` L217　·　`updateChest19` L227　·　`chest19` L231　·　`risk19` L257　·　`abandon19` L260　·　`init19` L273　·　`tintBlade19` L288　·　`echo19` L325　·　`detonate19` L347　·　`clock19` L395

### [recovery.js](src/battle/recovery.js)　攻擊轉向、受身與敵將閃避

`aim19` L26　·　`facing19` L38　·　`stagger19` L43　·　`recover19` L57　·　`pose19` L67　·　`officerEvade19` L81

### [progression.js](src/battle/progression.js)　武將成長、技能與獎勵

`prepare18` L26　·　`skill18` L37　·　`rescue18` L40　·　`award18` L54　·　`noteRise18` L91

### [lifecycle.js](src/battle/lifecycle.js)　暫停、重開、鍵盤事件與戰役入口

`mode` L71　·　`menu` L89　·　`finish` L107　·　`pause` L171　·　`restart` L195　·　`toggleAudio` L260　·　`leave` L538

## 選單與持久化資料

每個檔案都是 ES 模組，從 [index.js](src/menu/index.js) 匯入其他選單檔案的名稱，並依下列順序執行。

### [home.js](src/menu/home.js)　主選單、音樂、設定與關卡資料

`resize` L5　·　`save` L51　·　`string` L66　·　`rhythm` L85　·　`gain` L105　·　`enable` L115　·　`update` L133　·　`music` L141　·　`adjust` L147　·　`choose` L152　·　`show` L156　·　`home` L165

### [weapons.js](src/menu/weapons.js)　武將資料、武器與秘武條件

`scroll18` L36　·　`salvage20` L106　·　`battlePay20` L113　·　`verdict201` L222　·　`case201` L296　·　`seek201` L310　·　`discover201` L323　·　`held19` L359　·　`checkGear19` L362　·　`forge19` L399　·　`prize19` L417　·　`continue201` L329

### [stable.js](src/menu/stable.js)　馬廄、軍馬成長與鑑馬

`yard21` L32　·　`readYard21` L40　·　`horse21` L61　·　`lead21` L151　·　`find21` L154　·　`pay21` L170　·　`badge21` L232　·　`open21` L240　·　`dialog21` L293　·　`keys21` L325　·　`report21` L350　·　`label21` L236　·　`view21` L249　·　`choose21` L261　·　`lock21` L266　·　`equip21` L272　·　`release21` L281　·　`closed21` L302　·　`guide21` L306　·　`leave21` L318　·　`stable21` L323　·　`appraise21` L364　·　`unappraise21` L370　·　`visitYard21` L375

### [saves.js](src/menu/saves.js)　存檔解析、匯入匯出與戰後結算

`parse18` L45　·　`save18` L122　·　`badge18` L139　·　`clock18` L162　·　`render18` L165　·　`tab18` L173　·　`enter18` L177　·　`close18` L210　·　`settle18` L267　·　`medal18` L158　·　`ultimate18` L145　·　`storage18` L132　·　`learn18` L184　·　`clear18` L194　·　`write18` L199　·　`load18` L225　·　`accept18` L216　·　`school18` L266

### [armory.js](src/menu/armory.js)　武器庫與裝備詳情

`artwork19` L22　·　`gradeLabel19` L57　·　`openVault19` L60　·　`canDeploy19` L71　·　`renderVault19` L79　·　`vault19` L90　·　`pick19` L102　·　`lock19` L111　·　`equip19` L118　·　`sort19` L127

### [smith.js](src/menu/smith.js)　鐵匠鋪、鍛造與寶箱

`preview20` L47　·　`openShop20` L86　·　`closeShop20` L95　·　`switch20` L100　·　`render20` L112　·　`dismiss20` L149　·　`keys20` L213　·　`strike20` L240　·　`showDrops19` L283　·　`forge20` L117　·　`pickStock20` L130　·　`mark20` L139　·　`apply20` L154　·　`accept20` L168　·　`seeLoot19` L310　·　`skipLoot19` L315　·　`closeLoot19` L319

### [selection.js](src/menu/selection.js)　勢力、選將、難度與出戰

`chooseWarrior` L51　·　`pickText` L61　·　`selectStep` L64　·　`stepHouse` L69　·　`stepWarrior` L73　·　`setRank` L80　·　`chooseRank` L84　·　`launch` L88　·　`failure` L112　·　`deploy` L117

### [screens.js](src/menu/screens.js)　React 畫面掛載

其他選單檔案都執行完後，掛上 React 畫面。

## React 畫面

一棵 React 樹畫出 `#front` 裡的整個選單，狀態與規則仍在 src/menu。

### [screens.jsx](src/app/screens.jsx)　整個選單

`Symbols` L30　·　`Sparks` L71　·　`Screen` L93　·　`HeroScreen` L102　·　`Menu` L126　·　`mountScreens` L191

### [store.js](src/app/store.js)　畫面訂閱選單狀態

`useMenu` L6

### [Icon.jsx](src/app/Icon.jsx)　選單定義的 SVG 圖示

`Icon` L2

### [Heroes.jsx](src/app/Heroes.jsx)　勢力與武將選擇

`Wheel` L32　·　`Warlord` L53　·　`Heroes` L69

### [Home.jsx](src/app/Home.jsx)　標題畫面的按鈕

`Home` L5

### [Settings.jsx](src/app/Settings.jsx)　選項畫面

`rows` L6　·　`Settings` L11

### [Stable.jsx](src/app/Stable.jsx)　軍馬廄

`Coat` L28　·　`Roster` L37　·　`Abilities` L75　·　`Stable` L137

### [Armory.jsx](src/app/Armory.jsx)　武器庫

`Art` L26　·　`RelicCase` L30　·　`WeaponCard` L83　·　`Armory` L91

### [School.jsx](src/app/School.jsx)　武將養成

`Head` L41　·　`Tree` L73　·　`History` L123　·　`School` L172

### [Shop.jsx](src/app/Shop.jsx)　鐵匠鋪

`Cash` L29　·　`Symbols` L41　·　`Stock` L73　·　`Plan` L114　·　`Blade` L161　·　`Receipt` L187　·　`Shop` L222

### [Overlay.jsx](src/app/Overlay.jsx)　戰場的暫停與戰後畫面、秘武對話框

`Award` L35　·　`Horses` L51　·　`Loot` L123　·　`Overlay` L159　·　`Relic` L228

### [Missions.jsx](src/app/Missions.jsx)　選關、難度與載入畫面

`Select` L27　·　`Difficulty` L95　·　`Loading` L134
