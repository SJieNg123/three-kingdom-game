# 原始碼索引

以下依實際組裝順序列出。行號以V25.2 分檔版為準，修改後可能改變。

## 共用模組

真正的 ES 模組，由 [rendering.js](src/battle/rendering.js) 匯入後供全部戰場檔案使用。src/core 不依賴遊戲狀態，src/combat 存放戰鬥相關的狀態與邏輯，src/render 是 Three.js 工具，src/audio 是音效，src/state 是多個檔案共同改寫的狀態。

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

`fit` L14　·　`canvas` L18　·　`ink` L24　·　`scene` L47　·　`tex` L62　·　`mesh` L68　·　`group` L75　·　`wrapHorizon` L81　·　`armor` L92　·　`rgb` L115　·　`tone` L119　·　`Model` L122　·　`plane` L216

### [sound.js](src/audio/sound.js)　戰鬥音效與戰鼓

`unlock` L13　·　`note` L29　·　`sfx` L56　·　`drums` L94

### [game.js](src/state/game.js)　多個戰場檔案共同改寫的狀態

`game` L11

## 戰場

### [rendering.js](src/battle/rendering.js)　WebGL 2 渲染器與天空（出戰時建立）

`renderer` L109　·　`sky` L122

### [scenery.js](src/battle/scenery.js)　城樓、旗幟、樹木與火盆

`stoneMap` L1　·　`wall` L67　·　`tower` L85　·　`bannerMap` L232　·　`flag` L273　·　`brazier` L292　·　`mapleMap` L307　·　`tree` L331

### [terrain.js](src/battle/terrain.js)　原野地表、地圖縮放與城池尺寸

`terrain252` L16　·　`onField` L130　·　`expand251` L139

### [layouts.js](src/battle/layouts.js)　三關據點、道路與補給資料

`addRoute` L136　·　`trackAt` L172　·　`opposite` L177　·　`waypoints` L180

### [roads-posts.js](src/battle/roads-posts.js)　道路、驛站與糧倉模型

`routeDecor` L1　·　`makePost` L34　·　`point` L176　·　`layRoad` L184

### [navigation.js](src/battle/navigation.js)　跨野尋路、牆角繞行與進城判斷

`inside252` L3　·　`clear252` L6　·　`graph252` L31　·　`openPath252` L51　·　`legs252` L103　·　`routeTo` L112　·　`guideTarget` L116　·　`guideWalk` L134　·　`approach252` L141　·　`planTrip` L170

### [forts.js](src/battle/forts.js)　城牆建模、入口配置與場景建立

`makeFort` L1　·　`hideForeground` L136　·　`buildField` L146　·　`world` L240　·　`fieldVisual` L293

### [atmosphere.js](src/battle/atmosphere.js)　批次繪製、天候與落葉

`radial` L1　·　`batch` L20　·　`sprites` L30　·　`put` L48　·　`flush` L57　·　`weather` L65　·　`autumn` L210

### [hero.js](src/battle/hero.js)　呂布模型、武器與披風

`blade` L1　·　`capeTex` L58　·　`buildHero` L134

### [horses.js](src/battle/horses.js)　坐騎模型、養成效果與步態

`redHare` L17　·　`nearTerrain` L153　·　`terrainPiece` L159　·　`prepare21` L205　·　`rideKill21` L218　·　`saddleModel21` L226　·　`post21` L238　·　`pin21` L245　·　`relayHorses` L265　·　`horsePose` L275

### [heroes.js](src/battle/heroes.js)　關羽、諸葛亮與其他武將造型

`guanModel` L1　·　`scholarlyAttire` L133　·　`rigCopy` L217　·　`dress` L277　·　`specialPose` L311　·　`dress22` L647　·　`motion22` L656

### [hero-effects.js](src/battle/hero-effects.js)　武將外觀、變身與特效

`styleGuest` L1　·　`skinHero` L22　·　`demonPower` L49　·　`soulArc` L78　·　`shatter` L144　·　`renderStorm` L165　·　`cloth` L212

### [soldier-stats.js](src/battle/soldier-stats.js)　關卡狀態、兵種數值與近遠程支援

`season` L21　·　`unitStats` L64　·　`dmg` L124　·　`heroAttack` L127　·　`heroDefense` L137　·　`swordModel` L146　·　`shieldModel` L172　·　`archerModel` L199　·　`arrowModel` L223　·　`fireArrow` L238　·　`projectiles` L266　·　`renderArrows` L286　·　`clearSupport` L345　·　`bannerCry` L348　·　`rally` L378　·　`scout` L410　·　`lob` L424　·　`rockStep` L463　·　`supportVisual` L490

### [soldier-ai.js](src/battle/soldier-ai.js)　特殊兵種、編隊與攻擊行為

`roster23` L3　·　`chief23` L12　·　`captain23` L15　·　`formation23` L19　·　`front23` L24　·　`cancel23` L29　·　`lock23` L34　·　`release23` L43　·　`bolt23` L49　·　`march23` L75　·　`special23` L82　·　`actionAI` L206

### [soldiers.js](src/battle/soldiers.js)　士兵模型、物件池與重生

`soldiers` L1　·　`spawn` L76　·　`joint` L152　·　`armTo` L161

### [soldier-rendering.js](src/battle/soldier-rendering.js)　特殊兵種渲染、武器與四肢

`kitBatch23` L4　·　`resetBatches23` L10　·　`finishBatches23` L13　·　`make23` L19　·　`attach23` L166　·　`warn23` L170　·　`body23` L203　·　`arms23` L299　·　`gear` L378

### [field-columns.js](src/battle/field-columns.js)　野外行軍隊伍與截擊

`fieldRanks252` L4　·　`drawRanks252` L115　·　`fieldFoes252` L139

### [animation.js](src/battle/animation.js)　士兵繪製與主角動作

`drawMen` L1　·　`pose` L138　·　`animateRig` L179

### [camera.js](src/battle/camera.js)　視角、持續橫移與鏡頭避障

`resetCamera` L19　·　`rotateKey` L38　·　`relativeMove` L47　·　`registerWall` L65　·　`clearance` L82　·　`freeBearing` L101　·　`updateOrbit` L123　·　`lens` L179　·　`lateralOffset` L252　·　`draw` L255

### [effects.js](src/battle/effects.js)　粒子、攻擊光效與震波

`emit` L22　·　`strikeFX` L26　·　`ringFire` L64　·　`updateParticles` L96　·　`arcTex` L156　·　`effects` L225

### [session.js](src/battle/session.js)　按鍵、訊息與戰況初值

`msg` L9

### [officers.js](src/battle/officers.js)　敵將生成、決策、武器與傷害

`officerModel` L19　·　`initChampion` L192　·　`championPose` L213　·　`blastPlayer` L271　·　`enemyPulse` L283　·　`rivalAI` L297　·　`poseOfficer` L380　·　`makeOfficer` L464　·　`staggerOfficer` L504　·　`syncKnock` L510　·　`airHeight` L518　·　`officerBody` L522　·　`raiseOfficerGuard` L528　·　`enterOfficer` L532　·　`officerAI` L544　·　`dodge` L653　·　`officerHit` L677

### [officer-hud.js](src/battle/officer-hud.js)　敵將提示、運鏡與戰鬥重設

`officerHUD` L1　·　`officerLabel` L36　·　`officerPan` L55　·　`officerTimers` L82　·　`resetEncounter` L92

### [riding-combat.js](src/battle/riding-combat.js)　跳躍、騎乘與衝撞

`clash` L1　·　`renderClashes` L28　·　`jumpStep` L37　·　`resetRide` L78　·　`toggleRide` L85　·　`rideStatus` L120　·　`onTroopDeath` L135　·　`onCaptainDeath` L150　·　`ramTarget` L191　·　`ram` L238　·　`rideStep` L260

### [abilities.js](src/battle/abilities.js)　扇擊、琴音、格擋與受傷

`inFan` L4　·　`gust` L41　·　`drawArts` L106　·　`pluck` L150　·　`hurl` L161　·　`songPulse` L204　·　`captainDefense` L282　·　`interruptRun` L285　·　`blockHit` L290　·　`stance` L298　·　`actionHUD` L310　·　`resetArts` L327　·　`hurtHero` L344

### [combat.js](src/battle/combat.js)　攻擊命中、連擊與敵兵行為

`range22` L2　·　`attack22` L17　·　`bonus22` L60　·　`lastPulse22` L67　·　`volley22` L81　·　`renderVolley22` L106　·　`impact22` L131　·　`heroFeet` L159　·　`strikeBand` L163　·　`knock` L166　·　`enemyAI` L307

### [items.js](src/battle/items.js)　掉落道具與增益效果

`potionModel` L1　·　`threshold` L70　·　`resetItems` L73　·　`dropped` L83　·　`itemTimers` L124　·　`pickups` L133　·　`renderItems` L180　·　`itemStatus` L230

### [morale.js](src/battle/morale.js)　士氣、補給風險與傷亡

`mapState231` L58　·　`risks231` L99　·　`causes231` L121　·　`title231` L124　·　`news231` L127　·　`shift231` L132　·　`drain231` L141　·　`losses231` L160　·　`fallen231` L171　·　`shock231` L193　·　`moralePower231` L203　·　`guard231` L216　·　`replace231` L229　·　`officerPower231` L234　·　`report` L246　·　`averageSpirit` L242

### [formations.js](src/battle/formations.js)　軍陣、集結與射擊

`initialize13` L89　·　`bonus13` L105　·　`fieldPower13` L111　·　`canRush13` L122　·　`startRush13` L131　·　`muster13` L159　·　`morale13` L181　·　`stance13` L222　·　`order13` L231　·　`lineOrigin13` L272　·　`goal13` L287　·　`leaders13` L296　·　`position13` L348　·　`station13` L362　·　`redManeuver13` L451　·　`redRank13` L470　·　`shoot13` L504　·　`arrowHit13` L529

### [tactics.js](src/battle/tactics.js)　戰術預估、執行與敵軍反制

`reset24` L70　·　`route24` L82　·　`ticket24` L106　·　`notify24` L134　·　`muster24` L139　·　`finish24` L170　·　`deploy24` L195　·　`close24` L225　·　`release24` L228　·　`stepField24` L266　·　`advance24` L298　·　`schemes24` L344　·　`detachment24` L385　·　`forming24` L388　·　`wing24` L391　·　`position24` L397　·　`maneuver24` L421　·　`zones24` L473

### [tactics-ui.js](src/battle/tactics-ui.js)　戰術面板與操作

`status24` L1　·　`warSignal24` L9　·　`uiMode24` L35　·　`toggleBoard24` L41　·　`team24` L67　·　`select24` L72　·　`key24` L99　·　`glyph24` L123　·　`selector24` L138　·　`showBoard24` L163　·　`paint24` L265

### [logistics.js](src/battle/logistics.js)　戰役開局、補給網與道路加成

`warSetup` L1　·　`onStation` L78　·　`supplyGraph` L92　·　`connected` L109　·　`roadRate` L112　·　`legCost` L116　·　`knownRoad` L126　·　`supplyCheck` L129　·　`supplyTick` L134　·　`supplyPower` L165　·　`signal` L168　·　`logisticsReset` L171　·　`traveler` L183　·　`logisticsHUD` L219　·　`supplyText` L250　·　`refresh10` L261

### [map-icons.js](src/battle/map-icons.js)　據點提示與地圖圖示

`nodeAt` L1　·　`nodeTip` L5　·　`pointerSite` L30　·　`restoreTip` L44　·　`mapRoads` L49　·　`drawSite` L73

### [campaign.js](src/battle/campaign.js)　派兵、行軍、攻防與戰略時鐘

`armyPath` L1　·　`sendTo` L4　·　`deployRaid` L23　·　`retire` L37　·　`takeLoss` L47　·　`nextBlue` L62　·　`invade` L88　·　`march` L148　·　`warFinish` L207　·　`conquered` L215　·　`loseFort` L251　·　`dealFallen` L267　·　`officerLost` L279　·　`sector` L289　·　`campaignStep` L354

### [overview.js](src/battle/overview.js)　俯瞰模式與軍團狀態

`canLook13` L25　·　`toggleHigh13` L36　·　`planView13` L50　·　`indicators13` L70　·　`controls13` L131　·　`rankUI13` L179　·　`hud13` L224　·　`map13` L240　·　`createCorps` L245

### [allies.js](src/battle/allies.js)　友軍編隊、攻擊與繪製

`joinCompany` L1　·　`syncFriends` L58　·　`soldierTarget` L66　·　`activeFriend` L92　·　`smallSparks` L101　·　`hurtFriend` L105　·　`allyStrike` L127　·　`friendsStep` L165　·　`drawFriends` L239

### [council.js](src/battle/council.js)　戰況預測、軍議與調兵

`warHud` L1　·　`uiMode231` L20　·　`toggle231` L28　·　`select231` L39　·　`forecast231` L52　·　`preview231` L63　·　`symbol231` L79　·　`reason231` L82　·　`showForecast231` L101　·　`mark231` L212　·　`browse231` L251　·　`lineUp` L267　·　`showOrders` L314　·　`chooseMap` L395

### [map.js](src/battle/map.js)　小地圖、全圖與據點旗色

`markers` L1　·　`paintMap` L48　·　`toggleChart` L181

### [zones.js](src/battle/zones.js)　戰區切換、戰場重設與占領

`flagColor` L1　·　`moveScenery` L13　·　`changeTown` L24　·　`updateZone` L80　·　`startField` L93　·　`capture` L128　·　`areaTick` L157

### [gate-model.js](src/battle/gate-model.js)　城門、攻城器械與雲梯模型

`fortPort` L3　·　`siegeEngine` L122　·　`outward` L255　·　`placeAt` L258

### [gates.js](src/battle/gates.js)　警戒、門扇開合、碰撞與搶門

`resetWatch252` L3　·　`warn252` L7　·　`aperture252` L20　·　`watch252` L23　·　`nearest252` L70　·　`rush252` L82　·　`collide252` L104　·　`doorLabel252` L125　·　`gateMap252` L136　·　`sideOf` L158　·　`depth11` L161　·　`lateral11` L164　·　`contested` L167

### [street-model.js](src/battle/street-model.js)　街巷、內門、火藥桶與絞盤模型

`set25` L2　·　`scene25` L185

### [wall-battle.js](src/battle/wall-battle.js)　城牆戰、巷戰與內外門切換

`crew25` L7　·　`occupy25` L40　·　`leaveWall25` L54　·　`inner25` L66　·　`wallWalk25` L107　·　`stepCrew25` L120　·　`finishGuard25` L230　·　`impact25` L239　·　`powder25` L271　·　`strike25` L293　·　`auto25` L344　·　`drawCrew25` L361　·　`line25` L387

### [siege.js](src/battle/siege.js)　攻城進度、器械與城門耐久

`newSiege` L1　·　`resetSieges` L40　·　`arriveGate` L50　·　`portBurst` L65　·　`woodBlast` L84　·　`unseal` L110　·　`woundGate` L163　·　`hurtMachine` L178　·　`siegeAttack` L216　·　`aimVolley` L277　·　`bowTick` L301　·　`siegeShot` L338　·　`machineTick` L344　·　`distantSiege` L427

### [siege-input.js](src/battle/siege-input.js)　攻城指令、登梯與玩家碰撞

`requestSiege` L1　·　`traverseLadder` L65　·　`ladderPose` L81　·　`frontCollision` L98　·　`siegeAutomation` L110　·　`watchWall` L139

### [siege-view.js](src/battle/siege-view.js)　門扇動畫、攻城部隊與提示

`drawSiege` L1　·　`showSiegeTroops` L159　·　`siegeHUD` L245　·　`fieldHud` L311　·　`stepHaste` L338　·　`windVisual` L401

### [duels.js](src/battle/duels.js)　武將單挑、場地與圍觀軍士

`crowd12` L64　·　`floorOffset` L147　·　`offer12` L158　·　`clear12` L174　·　`tauntReason12` L195　·　`tauntTick12` L200　·　`refuse12` L227　·　`within12` L233　·　`silence12` L243　·　`challenge12` L256　·　`resolve12` L335　·　`release12` L369　·　`parry12` L405　·　`counter12` L421　·　`tick12` L429　·　`border12` L459　·　`face12` L468　·　`steer12` L487　·　`duelLens12` L511　·　`duelHint12` L538　·　`hud12` L562　·　`readyGuard12` L612　·　`demoGuard12` L617

### [objectives.js](src/battle/objectives.js)　戰場軍令、護送與伏兵

`reset14` L18　·　`alert14` L73　·　`record14` L78　·　`rescue14` L105　·　`saveVanguard14` L120　·　`escort14` L135　·　`finishEscort14` L148　·　`ambush14` L166　·　`enemies14` L210　·　`cartFight14` L213　·　`drive14` L293　·　`raid14` L310　·　`finishRaid14` L318　·　`surprise14` L344　·　`advance14` L361　·　`driveAuto14` L417　·　`cast14` L448　·　`targets14` L510　·　`drawRaiders14` L516　·　`draw14` L633　·　`map14` L777　·　`clock14` L802　·　`guide14` L806　·　`point14` L826　·　`hud14` L859　·　`panel14` L949　·　`choose14` L1012

### [defense.js](src/battle/defense.js)　城防部署、守備與反撲

`stock15` L3　·　`init15` L17　·　`defend15` L41　·　`fell15` L55　·　`spot15` L64　·　`urgent15` L99　·　`priority231` L113　·　`forecast15` L122　·　`advanceFront15` L156　·　`cost15` L184　·　`valid15` L188　·　`dispatch15` L217　·　`auto15` L274　·　`sentry15` L283　·　`fort15` L290　·　`drawGuard15` L293　·　`launch15` L304　·　`landing15` L319　·　`barrage15` L348　·　`tick15` L394　·　`draw15` L475　·　`trace15` L531　·　`hud15` L573　·　`panel15` L588　·　`show15` L623　·　`atlas15` L702

### [combos.js](src/battle/combos.js)　連招、蓄力攻擊與翻滾

`reset16` L68　·　`call16` L84　·　`guard16` L88　·　`parry16` L94　·　`clock16` L119　·　`press16` L133　·　`tumble16` L172　·　`airTarget16` L181　·　`technique16` L202　·　`launch16` L324　·　`start16` L356　·　`motion16` L434　·　`within16` L478　·　`onContact16` L488　·　`impact16` L534　·　`pose16` L564　·　`light16` L654　·　`hud16` L677　·　`manual16` L733

### [spirit.js](src/battle/spirit.js)　武將戰意、覺醒及招式提示

`reset17` L18　·　`build17` L44　·　`parry17` L53　·　`brink17` L63　·　`power17` L78　·　`wake17` L86　·　`clock17` L143　·　`near17` L164　·　`cast17` L186　·　`join17` L207　·　`blast17` L268　·　`impact17` L290　·　`sealMap17` L331　·　`draw17` L400　·　`obstruct17` L502　·　`hud17` L520　·　`closeGuide23` L557　·　`toggleGuide23` L562　·　`page17` L573

### [loop.js](src/battle/loop.js)　戰鬥主迴圈、模擬與畫質

`fight` L1　·　`hud` L342　·　`graphics` L373　·　`simulate` L397　·　`frame` L435

### [hud.js](src/battle/hud.js)　目標血條、據點進度與士氣提示

`hitUI` L16　·　`renderEnemyUI` L52　·　`detailsUI` L80　·　`resetUI` L95　·　`clockUI` L112　·　`noticeUI` L120　·　`fieldHUD` L178

### [relics.js](src/battle/relics.js)　秘武挑戰、裝備與戰利品

`trialSnapshot201` L1　·　`toggleTrial201` L28　·　`drawTrial201` L38　·　`resetTrial201` L75　·　`endTrial201` L92　·　`armed19` L170　·　`updateChest19` L180　·　`chest19` L184　·　`risk19` L210　·　`abandon19` L213　·　`init19` L226　·　`tintBlade19` L241　·　`echo19` L278　·　`detonate19` L300　·　`clock19` L348

### [recovery.js](src/battle/recovery.js)　攻擊轉向、受身與敵將閃避

`aim19` L2　·　`facing19` L14　·　`stagger19` L19　·　`recover19` L33　·　`pose19` L43　·　`officerEvade19` L57

### [progression.js](src/battle/progression.js)　武將成長、技能與獎勵

`prepare18` L2　·　`skill18` L13　·　`rescue18` L16　·　`award18` L30　·　`noteRise18` L67

### [lifecycle.js](src/battle/lifecycle.js)　暫停、重開、鍵盤事件與戰役入口

`mode` L1　·　`menu` L19　·　`finish` L33　·　`pause` L97　·　`restart` L120　·　`toggleAudio` L182　·　`leave` L462

## 選單與持久化資料

### [home.js](src/menu/home.js)　主選單、音樂、設定與關卡資料

`resize` L3　·　`save` L50　·　`string` L65　·　`rhythm` L84　·　`gain` L104　·　`enable` L114　·　`update` L132　·　`music` L155　·　`adjust` L162　·　`choose` L207　·　`show` L211　·　`home` L230

### [weapons.js](src/menu/weapons.js)　武將資料、武器與秘武條件

`scroll18` L19　·　`salvage20` L89　·　`battlePay20` L96　·　`verdict201` L205　·　`collection201` L278　·　`discover201` L316　·　`held19` L361　·　`checkGear19` L364　·　`forge19` L401　·　`prize19` L419

### [stable.js](src/menu/stable.js)　馬廄、軍馬成長與鑑馬

`yard21` L28　·　`readYard21` L36　·　`horse21` L57　·　`lead21` L147　·　`find21` L150　·　`pay21` L166　·　`badge21` L219　·　`open21` L226　·　`draw21` L234　·　`dialog21` L362　·　`keys21` L395　·　`report21` L419

### [saves.js](src/menu/saves.js)　存檔解析、匯入匯出與戰後結算

`parse18` L21　·　`save18` L91　·　`storeLabel18` L101　·　`badge18` L108　·　`clock18` L146　·　`render18` L149　·　`tab18` L245　·　`enter18` L253　·　`close18` L279　·　`settle18` L335

### [armory.js](src/menu/armory.js)　武器庫與裝備詳情

`artwork19` L4　·　`gradeLabel19` L39　·　`card19` L42　·　`inspect19` L64　·　`openVault19` L68　·　`canDeploy19` L82　·　`renderVault19` L88

### [smith.js](src/menu/smith.js)　鐵匠鋪、鍛造與寶箱

`preview20` L31　·　`openShop20` L70　·　`closeShop20` L81　·　`switch20` L87　·　`render20` L100　·　`dismiss20` L229　·　`keys20` L313　·　`strike20` L340　·　`showDrops19` L390

### [selection.js](src/menu/selection.js)　勢力、選將、難度與出戰

`chooseWarrior` L43　·　`pickText` L76　·　`selectStep` L87　·　`stepHouse` L92　·　`stepWarrior` L96　·　`setRank` L139　·　`chooseRank` L143　·　`launch` L158　·　`failure` L182　·　`deploy` L186
