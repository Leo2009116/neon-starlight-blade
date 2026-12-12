// NEON STARLIGHT BLADE // data + i18n
const I18N={
zh:{title:"NEON STARLIGHT BLADE",sub:"霓虹星光刃 — 美少女 3D 動作 × Neon Overdrive 系統融合",start:"開始出擊 ✦",online:"多人聯機",gacha:"祈願抽卡",chars:"角色／命座",diy:"DIY 按鍵",ach:"成就",afk:"AFK 收益",god:"GOD MODE",lang:"EN",coins:"金幣",gems:"星輝石",wave:"波次",score:"分數",hp:"HP",ult:"星穹大招",atk:"斬擊",dodge:"閃避",parry:"格檔",pause:"暫停",resume:"繼續",menu:"返回主頁",perfect_dodge:"極限閃避！",perfect_parry:"完美格檔！",pull1:"祈願 ×1",pull10:"祈願 ×10",pity:"保底進度",featured:"UP 角色",owned:"已擁有",locked:"未擁有",constellation:"命座",select:"出戰",selected:"出戰中",claim:"領取",afk_desc:"離線收益（上限 12 小時）",promo_ph:"輸入 promo code",unlock:"解鎖",god_locked:"GOD MODE 需要 promo code 解鎖",invincible:"無敵",onehit:"一擊必殺",infult:"無限大招",addcoins:"+10000 金幣",addgems:"+1600 星輝石",create_room:"創建房間",join_room:"加入房間",room_ph:"房間代碼",waiting:"等待玩家加入…",start_match:"開始對戰",players:"玩家",layout_edit:"進入佈局編輯（拖拉）",save_layout:"保存佈局",cancel:"取消",reset:"重置",size:"大小",opacity:"透明度",gameover:"戰鬥結束",retry:"再來一局",best:"最佳",load_obj:"載入 Eve .obj 模型",hint:"WASD 移動｜J/左鍵 斬擊｜K/空白 閃避｜Shift 格檔｜L/Q 大招｜手機：搖桿＋按鍵",not_enough:"星輝石不足",new_char:"新角色！",dupe:"命座提升！",upgrade:"選擇強化",heal:"回復 40% HP",atk_up:"攻擊 +20%",ult_up:"大招充能 +50%",dodge_cd:"閃避冷卻 -25%",ach_unlocked:"成就解鎖",camera:"鏡頭",camera_exit:"離開鏡頭",camera_hint:"拖拉旋轉 · 雙指縮放欣賞 ✦",update_available:"有新版本 ✦",update_now:"立即更新",suit_damage:"戰衣損耗",wave_clear:"波次完成 ✦",choose3:"三選一強化（可疊加）",hp_up:"生命上限 +25 並回復 25",speed_up:"移動速度 +12%",parry_up:"格檔窗 +35%",crit_up:"暴擊率 +10%",ult_dmg_up:"大招傷害 +35%",stack:"已選"},
en:{title:"NEON STARLIGHT BLADE",sub:"3D anime action × Neon Overdrive systems fusion",start:"DEPLOY ✦",online:"MULTIPLAYER",gacha:"WISH / GACHA",chars:"CHARACTERS",diy:"DIY BUTTONS",ach:"ACHIEVEMENTS",afk:"AFK REWARDS",god:"GOD MODE",lang:"中文",coins:"Coins",gems:"Stellarite",wave:"WAVE",score:"SCORE",hp:"HP",ult:"ULT",atk:"ATK",dodge:"DODGE",parry:"PARRY",pause:"PAUSE",resume:"RESUME",menu:"MAIN MENU",perfect_dodge:"PERFECT DODGE!",perfect_parry:"PERFECT PARRY!",pull1:"Wish ×1",pull10:"Wish ×10",pity:"Pity",featured:"Rate-Up",owned:"Owned",locked:"Locked",constellation:"Constellation",select:"DEPLOY",selected:"ACTIVE",claim:"CLAIM",afk_desc:"Offline rewards (12h cap)",promo_ph:"Enter promo code",unlock:"UNLOCK",god_locked:"GOD MODE needs a promo code",invincible:"Invincible",onehit:"One-Hit Kill",infult:"Infinite Ult",addcoins:"+10000 Coins",addgems:"+1600 Stellarite",create_room:"CREATE ROOM",join_room:"JOIN ROOM",room_ph:"Room code",waiting:"Waiting for players…",start_match:"START MATCH",players:"Players",layout_edit:"Layout Editor (drag)",save_layout:"SAVE LAYOUT",cancel:"CANCEL",reset:"RESET",size:"Size",opacity:"Opacity",gameover:"GAME OVER",retry:"RETRY",best:"BEST",load_obj:"Load Eve .obj model",hint:"WASD move | J/click attack | K/space dodge | Shift parry | L/Q ult | Touch: stick + buttons",not_enough:"Not enough Stellarite",new_char:"NEW CHARACTER!",dupe:"CONSTELLATION UP!",upgrade:"Choose upgrade",heal:"Heal 40% HP",atk_up:"ATK +20%",ult_up:"Ult charge +50%",dodge_cd:"Dodge CD -25%",ach_unlocked:"Achievement unlocked",camera:"CAMERA",camera_exit:"EXIT CAMERA",camera_hint:"Drag to orbit · Pinch to zoom ✦",update_available:"Update available ✦",update_now:"UPDATE NOW",suit_damage:"Suit wear",wave_clear:"WAVE CLEAR ✦",choose3:"Pick 1 of 3 (stacks)",hp_up:"Max HP +25, heal 25",speed_up:"Move speed +12%",parry_up:"Parry window +35%",crit_up:"Crit rate +10%",ult_dmg_up:"Ult damage +35%",stack:"Picked"}
};
function t(k){const l=(window.SaveSys&&SaveSys.data.lang)||"zh";return (I18N[l]&&I18N[l][k])||I18N.zh[k]||k;}
const CHARACTERS=[
 {id:"eve",name:{zh:"伊芙 EVE",en:"EVE"},rarity:5,featured:true,atk:34,hp:130,speed:5.2,color:0xff5ee0,hair:0x2b2b3a,dress:0xff2e93},
 {id:"luna",name:{zh:"星野露娜",en:"LUNA"},rarity:5,atk:30,hp:115,speed:5.6,color:0x7ef9ff,hair:0xbfefff,dress:0x3a6bff},
 {id:"aria",name:{zh:"艾莉亞",en:"ARIA"},rarity:4,atk:24,hp:105,speed:5.4,color:0xffe600,hair:0xffd27e,dress:0xff8c1a},
 {id:"mio",name:{zh:"澪 MIO",en:"MIO"},rarity:4,atk:22,hp:120,speed:5.0,color:0x7dffb2,hair:0x1f6f4a,dress:0x0fa968},
 {id:"rin",name:{zh:"凜 RIN",en:"RIN"},rarity:4,atk:26,hp:95,speed:6.0,color:0xc792ff,hair:0x5b2ea6,dress:0x7a3cff},
 {id:"nova",name:{zh:"諾瓦",en:"NOVA"},rarity:3,atk:16,hp:90,speed:5.0,color:0x9fb4ff,hair:0x8899bb,dress:0x445588},
 {id:"pixel",name:{zh:"像素姬",en:"PIXEL"},rarity:3,atk:15,hp:95,speed:5.3,color:0xff9f7e,hair:0xcc6644,dress:0xaa4433},
 {id:"volt",name:{zh:"伏特",en:"VOLT"},rarity:3,atk:17,hp:85,speed:5.8,color:0xf7ff7e,hair:0x999922,dress:0x777711}
];
const CONSTELLATION_BONUS=[ // C1..C6 cumulative description keys applied in engine
 {atk:0.10},{hp:0.15},{ult:0.30},{dodgeCd:0.25},{atk:0.20},{ultDmg:0.50}
];
// 3Dgl-style level-up 三選一 pool: wave clear -> pick 1 of 3 random, stacks.
const UPGRADES=[
 {id:"heal",icon:"✚",key:"heal",color:"#3dffc8"},
 {id:"atk",icon:"⚔",key:"atk_up",color:"#ff5ee0"},
 {id:"hp",icon:"♥",key:"hp_up",color:"#ff77aa"},
 {id:"speed",icon:"≫",key:"speed_up",color:"#7ef9ff"},
 {id:"dodge",icon:"◐",key:"dodge_cd",color:"#00d4ff"},
 {id:"parry",icon:"⬢",key:"parry_up",color:"#c792ff"},
 {id:"crit",icon:"✦",key:"crit_up",color:"#ffe600"},
 {id:"ult",icon:"☄",key:"ult_up",color:"#ffd34d"},
 {id:"ultdmg",icon:"✸",key:"ult_dmg_up",color:"#ff9f43"}
];
const ACHIEVEMENTS=[
 {id:"first_blood",zh:"初陣告捷：擊敗 1 個敵人",en:"First Blood: defeat 1 enemy",check:s=>s.kills>=1,reward:160},
 {id:"wave5",zh:"霓虹防線：到達 Wave 5",en:"Neon Line: reach Wave 5",check:s=>s.bestWave>=5,reward:320},
 {id:"combo30",zh:"星光連斬：30 連擊",en:"Starlight Combo: 30 hits",check:s=>s.bestCombo>=30,reward:320},
 {id:"parry10",zh:"完美格檔大師：10 次",en:"Parry Master: 10 perfect parries",check:s=>s.parries>=10,reward:480},
 {id:"gacha50",zh:"祈願者：抽卡 50 次",en:"Wisher: 50 pulls",check:s=>s.pulls>=50,reward:640},
 {id:"c6",zh:"命座全開：任一角色 C6",en:"Full Constellation: any C6",check:s=>Object.values(s.chars).some(c=>c.c>=6),reward:1600}
];
