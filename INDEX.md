# 原始碼索引

以下依實際組裝順序列出。行號以本份壓縮檔為準，修改後可能改變。

## 戰場

### [rendering.js](src/battle/rendering.js)　渲染初始化、材質與幾何

`rand` L4　·　`fit` L6　·　`canvas` L7　·　`ink` L8　·　`tex` L30　·　`mesh` L31　·　`group` L32　·　`wrapHorizon` L39　·　`armor` L48　·　`rgb` L54　·　`tone` L55　·　`plane` L74

### [scenery.js](src/battle/scenery.js)　城樓、旗幟、樹木與火盆

`stoneMap` L1　·　`wall` L16　·　`tower` L26　·　`bannerMap` L80　·　`flag` L92　·　`brazier` L100　·　`mapleMap` L106　·　`tree` L116

### [terrain.js](src/battle/terrain.js)　原野地表、地圖縮放與城池尺寸

`terrain252` L11　·　`onField` L67　·　`expand251` L75

### [layouts.js](src/battle/layouts.js)　三關據點、道路與補給資料

`addRoute` L23　·　`trackAt` L38　·　`opposite` L43　·　`waypoints` L44

### [roads-posts.js](src/battle/roads-posts.js)　道路、驛站與糧倉模型

`routeDecor` L1　·　`makePost` L28　·　`point` L107　·　`layRoad` L113

### [navigation.js](src/battle/navigation.js)　跨野尋路、牆角繞行與進城判斷

`inside252` L3　·　`clear252` L4　·　`graph252` L21　·　`openPath252` L32　·　`legs252` L71　·　`routeTo` L79　·　`guideTarget` L83　·　`guideWalk` L95　·　`approach252` L102　·　`planTrip` L124

### [forts.js](src/battle/forts.js)　城牆建模、入口配置與場景建立

`makeFort` L1　·　`hideForeground` L63　·　`buildField` L68　·　`world` L106　·　`fieldVisual` L126

### [atmosphere.js](src/battle/atmosphere.js)　批次繪製、天候與落葉

`radial` L1　·　`batch` L5　·　`sprites` L7　·　`put` L9　·　`flush` L10　·　`weather` L12　·　`autumn` L57

### [hero.js](src/battle/hero.js)　呂布模型、武器與披風

`blade` L1　·　`capeTex` L22　·　`buildHero` L45

### [horses.js](src/battle/horses.js)　坐騎模型、養成效果與步態

`redHare` L5　·　`nearTerrain` L103　·　`terrainPiece` L108　·　`prepare21` L147　·　`rideKill21` L160　·　`saddleModel21` L167　·　`post21` L179　·　`pin21` L185　·　`relayHorses` L193　·　`horsePose` L203

### [heroes.js](src/battle/heroes.js)　關羽、諸葛亮與其他武將造型

`guanModel` L1　·　`scholarlyAttire` L70　·　`rigCopy` L135　·　`dress` L155　·　`specialPose` L178　·　`dress22` L359　·　`motion22` L367

### [hero-effects.js](src/battle/hero-effects.js)　武將外觀、變身與特效

`styleGuest` L1　·　`skinHero` L9　·　`demonPower` L20　·　`soulArc` L28　·　`shatter` L44　·　`renderStorm` L54　·　`cloth` L82

### [soldier-stats.js](src/battle/soldier-stats.js)　關卡狀態、兵種數值與近遠程支援

`season` L14　·　`unitStats` L45　·　`dmg` L69　·　`heroAttack` L70　·　`heroDefense` L71　·　`swordModel` L72　·　`shieldModel` L89　·　`archerModel` L101　·　`arrowModel` L111　·　`fireArrow` L122　·　`projectiles` L130　·　`renderArrows` L141　·　`clearSupport` L167　·　`bannerCry` L168　·　`rally` L181　·　`scout` L191　·　`lob` L201　·　`rockStep` L219　·　`supportVisual` L229

### [soldier-ai.js](src/battle/soldier-ai.js)　特殊兵種、編隊與攻擊行為

`roster23` L3　·　`chief23` L11　·　`captain23` L12　·　`formation23` L16　·　`front23` L21　·　`cancel23` L25　·　`lock23` L29　·　`release23` L34　·　`bolt23` L38　·　`march23` L47　·　`special23` L51　·　`actionAI` L117

### [soldiers.js](src/battle/soldiers.js)　士兵模型、物件池與重生

`soldiers` L1　·　`spawn` L44　·　`joint` L75　·　`armTo` L79

### [soldier-rendering.js](src/battle/soldier-rendering.js)　特殊兵種渲染、武器與四肢

`kitBatch23` L4　·　`resetBatches23` L8　·　`finishBatches23` L9　·　`make23` L10　·　`attach23` L113　·　`warn23` L116　·　`body23` L129　·　`arms23` L148　·　`gear` L178

### [field-columns.js](src/battle/field-columns.js)　野外行軍隊伍與截擊

`fieldRanks252` L4　·　`drawRanks252` L63　·　`fieldFoes252` L74

### [animation.js](src/battle/animation.js)　士兵繪製與主角動作

`drawMen` L1　·　`pose` L41　·　`animateRig` L52

### [camera.js](src/battle/camera.js)　視角、持續橫移與鏡頭避障

`resetCamera` L9　·　`rotateKey` L13　·　`relativeMove` L21　·　`registerWall` L32　·　`clearance` L41　·　`freeBearing` L54　·　`updateOrbit` L68　·　`lens` L104　·　`lateralOffset` L136　·　`draw` L137

### [effects.js](src/battle/effects.js)　粒子、攻擊光效與震波

`emit` L5　·　`strikeFX` L8　·　`ringFire` L13　·　`updateParticles` L20　·　`arcTex` L42　·　`effects` L57

### [audio.js](src/battle/audio.js)　戰鬥音效與戰鼓

`unlock` L3　·　`note` L11　·　`sfx` L18　·　`drums` L26　·　`msg` L33

### [officers.js](src/battle/officers.js)　敵將生成、決策、武器與傷害

`officerModel` L7　·　`initChampion` L101　·　`championPose` L106　·　`blastPlayer` L129　·　`enemyPulse` L134　·　`rivalAI` L143　·　`poseOfficer` L192　·　`makeOfficer` L240　·　`enterOfficer` L252　·　`officerAI` L262　·　`dodge` L322　·　`officerHit` L334

### [officer-hud.js](src/battle/officer-hud.js)　敵將提示、運鏡與戰鬥重設

`officerHUD` L1　·　`officerLabel` L15　·　`officerPan` L27　·　`officerTimers` L44　·　`resetEncounter` L52

### [riding-combat.js](src/battle/riding-combat.js)　跳躍、騎乘與衝撞

`clash` L1　·　`renderClashes` L16　·　`jumpStep` L26　·　`resetRide` L42　·　`toggleRide` L49　·　`rideStatus` L60　·　`onTroopDeath` L69　·　`onCaptainDeath` L75　·　`ramTarget` L97　·　`ram` L120　·　`rideStep` L136

### [abilities.js](src/battle/abilities.js)　扇擊、琴音、格擋與受傷

`inFan` L3　·　`gust` L17　·　`drawArts` L39　·　`pluck` L67　·　`hurl` L74　·　`songPulse` L83　·　`captainDefense` L111　·　`interruptRun` L112　·　`blockHit` L116　·　`stance` L124　·　`actionHUD` L133　·　`resetArts` L144　·　`hurtHero` L151

### [combat.js](src/battle/combat.js)　攻擊命中、連擊與敵兵行為

`range22` L2　·　`attack22` L5　·　`bonus22` L21　·　`lastPulse22` L24　·　`volley22` L37　·　`renderVolley22` L48　·　`impact22` L58　·　`knock` L77　·　`enemyAI` L112

### [items.js](src/battle/items.js)　掉落道具與增益效果

`potionModel` L1　·　`threshold` L25　·　`resetItems` L26　·　`dropped` L30　·　`itemTimers` L56　·　`pickups` L60　·　`renderItems` L77　·　`itemStatus` L102

### [morale.js](src/battle/morale.js)　士氣、補給風險與傷亡

`mapState231` L13　·　`risks231` L42　·　`causes231` L57　·　`title231` L60　·　`news231` L61　·　`shift231` L65　·　`drain231` L74　·　`losses231` L90　·　`fallen231` L99　·　`shock231` L116　·　`moralePower231` L125　·　`guard231` L128　·　`replace231` L129　·　`officerPower231` L132　·　`report` L139

### [formations.js](src/battle/formations.js)　軍陣、集結與射擊

`initialize13` L20　·　`bonus13` L24　·　`fieldPower13` L28　·　`canRush13` L33　·　`startRush13` L36　·　`muster13` L48　·　`morale13` L60　·　`stance13` L81　·　`order13` L84　·　`lineOrigin13` L104　·　`goal13` L112　·　`leaders13` L117　·　`position13` L146　·　`station13` L151　·　`redManeuver13` L202　·　`redRank13` L216　·　`shoot13` L229　·　`arrowHit13` L236

### [overview.js](src/battle/overview.js)　俯瞰模式與軍團狀態

`canLook13` L5　·　`toggleHigh13` L8　·　`planView13` L19　·　`indicators13` L30　·　`controls13` L56　·　`rankUI13` L66　·　`hud13` L93　·　`map13` L105　·　`createCorps` L110

### [tactics.js](src/battle/tactics.js)　戰術預估、執行與敵軍反制

`reset24` L16　·　`route24` L21　·　`ticket24` L33　·　`notify24` L43　·　`muster24` L48　·　`finish24` L64　·　`deploy24` L80　·　`close24` L97　·　`release24` L98　·　`stepField24` L119　·　`advance24` L138　·　`schemes24` L176　·　`detachment24` L198　·　`forming24` L201　·　`wing24` L202　·　`position24` L207　·　`maneuver24` L219　·　`zones24` L241

### [tactics-ui.js](src/battle/tactics-ui.js)　戰術面板與操作

`status24` L1　·　`warSignal24` L6　·　`uiMode24` L13　·　`toggleBoard24` L19　·　`team24` L35　·　`select24` L36　·　`key24` L57　·　`glyph24` L68　·　`selector24` L77　·　`showBoard24` L81　·　`paint24` L100

### [logistics.js](src/battle/logistics.js)　戰役開局、補給網與道路加成

`warSetup` L1　·　`onStation` L36　·　`supplyGraph` L42　·　`connected` L56　·　`roadRate` L57　·　`legCost` L61　·　`knownRoad` L70　·　`supplyCheck` L71　·　`supplyTick` L76　·　`supplyPower` L97　·　`signal` L98　·　`logisticsReset` L99　·　`traveler` L103　·　`logisticsHUD` L116　·　`supplyText` L131　·　`refresh10` L136

### [map-icons.js](src/battle/map-icons.js)　據點提示與地圖圖示

`nodeAt` L1　·　`nodeTip` L5　·　`pointerSite` L9　·　`restoreTip` L20　·　`mapRoads` L22　·　`drawSite` L33

### [campaign.js](src/battle/campaign.js)　派兵、行軍、攻防與戰略時鐘

`armyPath` L1　·　`sendTo` L2　·　`deployRaid` L10　·　`retire` L18　·　`takeLoss` L24　·　`nextBlue` L36　·　`invade` L51　·　`march` L79　·　`warFinish` L114　·　`conquered` L119　·　`loseFort` L135　·　`dealFallen` L141　·　`officerLost` L150　·　`sector` L158　·　`campaignStep` L191

### [allies.js](src/battle/allies.js)　友軍編隊、攻擊與繪製

`joinCompany` L1　·　`syncFriends` L17　·　`soldierTarget` L22　·　`activeFriend` L39　·　`smallSparks` L40　·　`hurtFriend` L43　·　`allyStrike` L58　·　`friendsStep` L75　·　`drawFriends` L124

### [council.js](src/battle/council.js)　戰況預測、軍議與調兵

`warHud` L1　·　`uiMode231` L19　·　`toggle231` L27　·　`select231` L34　·　`forecast231` L40　·　`preview231` L50　·　`symbol231` L63　·　`reason231` L64　·　`showForecast231` L73　·　`mark231` L110　·　`browse231` L127　·　`lineUp` L135　·　`showOrders` L141　·　`chooseMap` L169

### [map.js](src/battle/map.js)　小地圖、全圖與據點旗色

`markers` L1　·　`paintMap` L22　·　`toggleChart` L65

### [zones.js](src/battle/zones.js)　戰區切換、戰場重設與占領

`flagColor` L1　·　`moveScenery` L6　·　`changeTown` L12　·　`updateZone` L48　·　`startField` L54　·　`capture` L64　·　`areaTick` L78

### [gate-model.js](src/battle/gate-model.js)　城門、攻城器械與雲梯模型

`fortPort` L3　·　`siegeEngine` L80　·　`outward` L169　·　`placeAt` L172

### [gates.js](src/battle/gates.js)　警戒、門扇開合、碰撞與搶門

`resetWatch252` L3　·　`warn252` L6　·　`aperture252` L13　·　`watch252` L14　·　`nearest252` L50　·　`rush252` L55　·　`collide252` L71　·　`doorLabel252` L87　·　`gateMap252` L90　·　`sideOf` L107　·　`depth11` L108　·　`lateral11` L109　·　`contested` L110

### [street-model.js](src/battle/street-model.js)　街巷、內門、火藥桶與絞盤模型

`set25` L2　·　`scene25` L107

### [wall-battle.js](src/battle/wall-battle.js)　城牆戰、巷戰與內外門切換

`crew25` L7　·　`occupy25` L17　·　`leaveWall25` L25　·　`inner25` L30　·　`wallWalk25` L47　·　`stepCrew25` L58　·　`finishGuard25` L116　·　`impact25` L122　·　`powder25` L136　·　`strike25` L145　·　`auto25` L170　·　`drawCrew25` L178　·　`line25` L191

### [siege.js](src/battle/siege.js)　攻城進度、器械與城門耐久

`newSiege` L1　·　`resetSieges` L9　·　`arriveGate` L17　·　`portBurst` L29　·　`woodBlast` L36　·　`unseal` L45　·　`woundGate` L68　·　`hurtMachine` L80　·　`siegeAttack` L104　·　`aimVolley` L131　·　`bowTick` L143　·　`siegeShot` L165　·　`machineTick` L170　·　`distantSiege` L216

### [siege-input.js](src/battle/siege-input.js)　攻城指令、登梯與玩家碰撞

`requestSiege` L1　·　`traverseLadder` L37　·　`ladderPose` L47　·　`frontCollision` L60　·　`siegeAutomation` L69　·　`watchWall` L83

### [siege-view.js](src/battle/siege-view.js)　門扇動畫、攻城部隊與提示

`drawSiege` L1　·　`showSiegeTroops` L83　·　`siegeHUD` L112　·　`fieldHud` L144　·　`stepHaste` L162　·　`windVisual` L187

### [duels.js](src/battle/duels.js)　武將單挑、場地與圍觀軍士

`crowd12` L41　·　`floorOffset` L70　·　`offer12` L76　·　`clear12` L79　·　`within12` L84　·　`silence12` L85　·　`challenge12` L93　·　`resolve12` L110　·　`release12` L126　·　`parry12` L146　·　`counter12` L155　·　`tick12` L161　·　`border12` L182　·　`face12` L186　·　`steer12` L198　·　`duelLens12` L208　·　`duelHint12` L223　·　`hud12` L234　·　`readyGuard12` L259　·　`demoGuard12` L265

### [objectives.js](src/battle/objectives.js)　戰場軍令、護送與伏兵

`reset14` L13　·　`alert14` L26　·　`record14` L29　·　`rescue14` L40　·　`saveVanguard14` L47　·　`escort14` L58　·　`finishEscort14` L65　·　`ambush14` L75　·　`enemies14` L89　·　`cartFight14` L90　·　`drive14` L129　·　`raid14` L140　·　`finishRaid14` L144　·　`surprise14` L156　·　`advance14` L165　·　`driveAuto14` L193　·　`cast14` L210　·　`targets14` L244　·　`drawRaiders14` L249　·　`draw14` L320　·　`map14` L375　·　`clock14` L388　·　`guide14` L392　·　`point14` L404　·　`hud14` L417　·　`panel14` L457　·　`choose14` L477

### [defense.js](src/battle/defense.js)　城防部署、守備與反撲

`stock15` L3　·　`init15` L6　·　`defend15` L11　·　`fell15` L19　·　`spot15` L25　·　`urgent15` L39　·　`priority231` L49　·　`forecast15` L57　·　`advanceFront15` L76　·　`cost15` L95　·　`valid15` L99　·　`dispatch15` L110　·　`auto15` L133　·　`sentry15` L142　·　`fort15` L146　·　`drawGuard15` L147　·　`launch15` L156　·　`landing15` L161　·　`barrage15` L177　·　`tick15` L207　·　`draw15` L259　·　`trace15` L287　·　`hud15` L310　·　`panel15` L318　·　`show15` L334　·　`atlas15` L367

### [combos.js](src/battle/combos.js)　連招、蓄力攻擊與翻滾

`reset16` L10　·　`release16` L15　·　`cancel16` L19　·　`call16` L23　·　`guard16` L24　·　`parry16` L32　·　`clock16` L43　·　`press16` L54　·　`tumble16` L72　·　`airTarget16` L83　·　`technique16` L94　·　`launch16` L127　·　`start16` L142　·　`motion16` L170　·　`within16` L204　·　`onContact16` L209　·　`impact16` L226　·　`pose16` L243　·　`light16` L290　·　`hud16` L306　·　`manual16` L327

### [spirit.js](src/battle/spirit.js)　武將戰意、覺醒及招式提示

`reset17` L8　·　`build17` L15　·　`parry17` L21　·　`brink17` L27　·　`power17` L37　·　`wake17` L41　·　`clock17` L55　·　`near17` L60　·　`cast17` L70　·　`join17` L81　·　`blast17` L105　·　`impact17` L118　·　`sealMap17` L143　·　`draw17` L169　·　`obstruct17` L202　·　`hud17` L214　·　`closeGuide23` L237　·　`toggleGuide23` L242　·　`page17` L250

### [loop.js](src/battle/loop.js)　戰鬥主迴圈、模擬與畫質

`fight` L1　·　`hud` L119　·　`graphics` L130　·　`simulate` L145　·　`frame` L163

### [hud.js](src/battle/hud.js)　目標血條、據點進度與士氣提示

`hitUI` L5　·　`renderEnemyUI` L17　·　`detailsUI` L35　·　`resetUI` L44　·　`clockUI` L53　·　`noticeUI` L59　·　`fieldHUD` L87

### [relics.js](src/battle/relics.js)　秘武挑戰、裝備與戰利品

`trialSnapshot201` L1　·　`toggleTrial201` L7　·　`drawTrial201` L14　·　`resetTrial201` L31　·　`endTrial201` L37　·　`armed19` L90　·　`updateChest19` L100　·　`chest19` L104　·　`risk19` L115　·　`abandon19` L116　·　`init19` L119　·　`tintBlade19` L126　·　`echo19` L141　·　`detonate19` L147　·　`clock19` L166

### [recovery.js](src/battle/recovery.js)　攻擊轉向、受身與敵將閃避

`aim19` L2　·　`facing19` L9　·　`hurtState19` L13　·　`timing19` L14　·　`stagger19` L18　·　`recover19` L24　·　`pose19` L33　·　`officerEvade19` L42

### [progression.js](src/battle/progression.js)　武將成長、技能與獎勵

`prepare18` L2　·　`skill18` L11　·　`rescue18` L12　·　`award18` L20　·　`noteRise18` L37

### [lifecycle.js](src/battle/lifecycle.js)　暫停、重開、鍵盤事件與戰役入口

`mode` L1　·　`menu` L8　·　`finish` L16　·　`pause` L21　·　`restart` L30　·　`toggleAudio` L42　·　`leave` L146

## 選單與持久化資料

### [home.js](src/menu/home.js)　主選單、音樂、設定與關卡資料

`resize` L2　·　`save` L14　·　`string` L18　·　`rhythm` L25　·　`gain` L35　·　`enable` L36　·　`update` L46　·　`music` L54　·　`adjust` L56　·　`choose` L70　·　`show` L71　·　`home` L76

### [weapons.js](src/menu/weapons.js)　武將資料、武器與秘武條件

`scroll18` L8　·　`salvage20` L32　·　`battlePay20` L36　·　`verdict201` L63　·　`collection201` L89　·　`discover201` L104　·　`held19` L126　·　`checkGear19` L127　·　`forge19` L141　·　`prize19` L148

### [stable.js](src/menu/stable.js)　馬廄、軍馬成長與鑑馬

`yard21` L12　·　`readYard21` L13　·　`horse21` L25　·　`lead21` L47　·　`find21` L48　·　`pay21` L60　·　`badge21` L77　·　`open21` L83　·　`draw21` L90　·　`dialog21` L134　·　`keys21` L151　·　`report21` L162

### [saves.js](src/menu/saves.js)　存檔解析、匯入匯出與戰後結算

`parse18` L4　·　`save18` L36　·　`storeLabel18` L40　·　`badge18` L43　·　`clock18` L59　·　`render18` L60　·　`tab18` L103　·　`enter18` L108　·　`close18` L121　·　`settle18` L139

### [armory.js](src/menu/armory.js)　武器庫與裝備詳情

`artwork19` L2　·　`gradeLabel19` L13　·　`card19` L14　·　`inspect19` L18　·　`openVault19` L21　·　`canDeploy19` L29　·　`renderVault19` L33

### [smith.js](src/menu/smith.js)　鐵匠鋪、鍛造與寶箱

`preview20` L10　·　`openShop20` L33　·　`closeShop20` L41　·　`switch20` L46　·　`render20` L58　·　`dismiss20` L113　·　`keys20` L156　·　`strike20` L171　·　`showDrops19` L191

### [selection.js](src/menu/selection.js)　勢力、選將、難度與出戰

`chooseWarrior` L33　·　`pickText` L53　·　`selectStep` L60　·　`stepHouse` L63　·　`stepWarrior` L66　·　`setRank` L98　·　`chooseRank` L101　·　`launch` L108　·　`failure` L120　·　`deploy` L124
