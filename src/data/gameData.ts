import {
  BattleCard,
  BattleOpponent,
  CivicIssue,
  ConsumableItem,
  DonorEntry,
  EndingInfo,
  EquipmentItem,
  LeaderboardEntry,
  RandomEvent,
  ThreadsPost,
} from '../types/game';

import emblemImg from '../assets/images/bluebird_mascot_emblem_1796269767480.jpg';
import legislativeLiveImg from '../assets/images/legislative_yuan_live_1796269768206.jpg';
import streetBackdropImg from '../assets/images/street_qte_backdrop_1796269770118.jpg';
import battleArenaImg from '../assets/images/card_battle_arena_1796269768619.jpg';
import courtChamberImg from '../assets/images/court_chamber_pixel_1796269770848.jpg';

export const GAME_ASSETS = {
  emblem: emblemImg,
  legislativeLive: legislativeLiveImg,
  streetBackdrop: streetBackdropImg,
  battleArena: battleArenaImg,
  courtChamber: courtChamberImg,
} as const;

export const LIVESTREAM_TICKERS: string[] = [
  '【立院即時】青島東路集結破萬人，現場發放免費冰美式與防曬袖套',
  '【議場快訊】委員會麥克風再度消音，逐條審查進入第 9 小時拉鋸戰',
  '【脆友直擊】立院外出現行動充電車與手寫標語牆，討論熱度飆升',
  '【氣象提醒】台北中正區傍晚有局部短暫雨，街頭舉牌請自備輕便雨衣',
  '【社群趨勢】#立院即時 關鍵字登上 Threads 台灣熱搜第一名',
  '【法學觀察】釋憲聲請書整理懶人包已破 4.2 萬次轉發',
];

/**
 * 3 MVP 時事議題 (JSON 結構化配置)
 * 每議題皆含：懶人包 / 對立陣營論點 / 事實查核 三欄
 */
export const CIVIC_ISSUES: CivicIssue[] = [
  {
    id: 'issue-congress-reform',
    tag: '憲政程序',
    title: '國會職權修法與程序正義',
    brief: '立院表決程序引發大量討論，議場內舉手表決與條文公開度成為 Threads 焦點。',
    heatLevel: 3,
    angles: {
      infographic: {
        key: 'infographic',
        label: '懶人包',
        headline: '三張圖看懂為什麼沒有討論就不是民主',
        templatePost:
          '半夜整理完三張圖懶人包！程序正義不是口號，沒收逐條討論才是問題核心。幫轉給還在狀況外的朋友看，週五晚間青島東見！ #青鳥行動 #程序正義',
        purityDelta: 9,
        followersGain: 420,
        donationGain: 280,
        legalRiskDelta: 4,
        staminaCost: 14,
        battleChance: 0.45,
        summaryNote: '同溫層高讚轉發，青鳥值大幅提升',
      },
      counter: {
        key: 'counter',
        label: '對立陣營論點',
        headline: '正面直球對決「這叫國會改革」說法',
        templatePost:
          '看到一堆帳號還在複製貼上「反對就是怕被查弊案」，我真的笑出來。條文內容自己看過沒？連表決當下都沒拿到修正動議，這叫改革還是黑箱？歡迎樓下理性對線。',
        purityDelta: 5,
        followersGain: 680,
        donationGain: 420,
        legalRiskDelta: 14,
        staminaCost: 18,
        battleChance: 0.85,
        summaryNote: '高觸及高回響，極易觸發留言區卡牌戰鬥',
      },
      factcheck: {
        key: 'factcheck',
        label: '事實查核',
        headline: '逐字比對立院公報與大法官釋字第585號',
        templatePost:
          '先不急著站隊情緒輸出，我直接把立院議事錄跟釋字 585 號原文拉出來對照。國會調查權有其憲法界線，這篇整理三個最常被誤傳的條文細節，歡迎理性存查。',
        purityDelta: -3,
        followersGain: 340,
        donationGain: 360,
        legalRiskDelta: -6,
        staminaCost: 16,
        battleChance: 0.35,
        summaryNote: '降法律風險、防止同溫層過厚，建立專業口碑',
      },
    },
  },
  {
    id: 'issue-fiscal-act',
    tag: '中央地方財政',
    title: '財劃法修正與地方統籌分配',
    brief: '中央與地方財源重分配引發各縣市拉鋸，育兒補助與重大基建預算會受何影響？',
    heatLevel: 2,
    angles: {
      infographic: {
        key: 'infographic',
        label: '懶人包',
        headline: '一張表看懂你家附近的補助會少多少',
        templatePost:
          '財劃法聽起來很硬，但直接關係到你的租屋補貼跟捷運建設！花兩小時做成白話懶人包，事權沒跟著下放只搬錢，最後買單的還是普通納稅人。',
        purityDelta: 8,
        followersGain: 390,
        donationGain: 310,
        legalRiskDelta: 3,
        staminaCost: 13,
        battleChance: 0.4,
        summaryNote: '民生切角好擴散，穩健累積追蹤與抖內',
      },
      counter: {
        key: 'counter',
        label: '對立陣營論點',
        headline: '反擊「中央集權又集錢」話術攻防',
        templatePost:
          '某些縣市首長喊地方沒錢喊得震天響，結果自家歲計賸餘怎麼花的卻隻字不提？把公式攤開來算，這版本到底肥了誰、瘦了誰，留言區不要裝睡！',
        purityDelta: 6,
        followersGain: 610,
        donationGain: 450,
        legalRiskDelta: 15,
        staminaCost: 17,
        battleChance: 0.8,
        summaryNote: '火藥味十足，流量與抖內雙爆發',
      },
      factcheck: {
        key: 'factcheck',
        label: '事實查核',
        headline: '拆解主計總處近五年一般性補助數據',
        templatePost:
          '雙邊口水戰太亂了，直接抓主計總處公開 Excel 跑了一次圖表。其實地方確有財政壓力，但一次移轉數千億未附配套公式確實風險偏高。附上資料來源連結供檢驗。',
        purityDelta: -4,
        followersGain: 360,
        donationGain: 390,
        legalRiskDelta: -7,
        staminaCost: 15,
        battleChance: 0.3,
        summaryNote: '數據派圈粉，大幅降低法律風險',
      },
    },
  },
  {
    id: 'issue-budget-energy',
    tag: '總預算與能源',
    title: '總預算凍刪與核電延役論戰',
    brief: '年度總預算大筆凍結與能源轉型路徑交鋒，半導體供電、綠能補助與台電虧損全面開火。',
    heatLevel: 3,
    angles: {
      infographic: {
        key: 'infographic',
        label: '懶人包',
        headline: '預算被大刪，哪些公民與文化計畫首當其衝？',
        templatePost:
          '不要以為刪預算離你很遠，從台電補貼、防詐宣導到藝文補助通通中槍！整理一份「受影響清單」，讓大家知道這波操作有多傷民生。',
        purityDelta: 10,
        followersGain: 480,
        donationGain: 340,
        legalRiskDelta: 5,
        staminaCost: 15,
        battleChance: 0.5,
        summaryNote: '高度共鳴，同溫層凝聚力直線上升',
      },
      counter: {
        key: 'counter',
        label: '對立陣營論點',
        headline: '正面拆解「核電免費又乾淨」迷思',
        templatePost:
          '每次討論電價就有人衝出來喊「重啟核電就解決了」，請問核廢料你要放你家隔壁嗎？無視燃料池滿載跟除役安全審查，講得像開關一按就發電一樣，根本不負責任！',
        purityDelta: 7,
        followersGain: 740,
        donationGain: 490,
        legalRiskDelta: 16,
        staminaCost: 19,
        battleChance: 0.9,
        summaryNote: '全網最容易炎上議題，高風險超高戰力回報',
      },
      factcheck: {
        key: 'factcheck',
        label: '事實查核',
        headline: '核對台電燃料成本結構與預算凍結比例',
        templatePost:
          '幫大家查證兩個今天最常被傳錯的數字：第一，台電近年虧損主因是俄烏戰後國際燃料暴漲與凍漲民生電價；第二，凍結不等於刪除，但解凍門檻設太高確實會卡死執行率。',
        purityDelta: -3,
        followersGain: 410,
        donationGain: 410,
        legalRiskDelta: -8,
        staminaCost: 16,
        battleChance: 0.35,
        summaryNote: '跨出同溫層的關鍵貼文，平衡純度與信任度',
      },
    },
  },
];

/**
 * 10 張社群戰鬥卡牌
 */
export const BATTLE_CARDS: BattleCard[] = [
  {
    id: 'card-fact-counter',
    name: '造謠反制',
    type: 'attack',
    cost: 1,
    damage: 18,
    shield: 4,
    legalRiskDelta: -4,
    description: '造成 18 傷害、獲得 4 護盾，並降低 4 法律風險。',
    flavor: '「附上公報截圖與連結，請停止散播剪輯片段。」',
  },
  {
    id: 'card-label',
    name: '貼標籤',
    type: 'attack',
    cost: 1,
    damage: 28,
    shield: 0,
    legalRiskDelta: 8,
    purityDelta: 4,
    description: '造成 28 高額傷害，青鳥值 +4，但法律風險 +8。',
    flavor: '「這留言味太重了，不用看主頁都知道成分。」',
  },
  {
    id: 'card-block',
    name: '封鎖',
    type: 'defense',
    cost: 1,
    damage: 0,
    shield: 20,
    healMorale: 6,
    description: '獲得 20 護盾並回復 6 點心態值，眼不見為淨。',
    flavor: '「一鍵送你進封鎖名單，我的脆我做主。」',
  },
  {
    id: 'card-lawyer',
    name: '召喚律師',
    type: 'ultimate',
    cost: 1,
    moneyCost: 180,
    damage: 34,
    shield: 10,
    legalRiskDelta: -12,
    description: '花費 NT$180，造成 34 傷害、獲得 10 護盾、法律風險 -12。',
    flavor: '「已完成網頁公證截圖，我們地檢署見。」',
  },
  {
    id: 'card-my-friend',
    name: '我朋友是...',
    type: 'tactic',
    cost: 1,
    damage: 14,
    shield: 6,
    drawCards: 1,
    followersBonus: 80,
    description: '造成 14 傷害、獲得 6 護盾、抽 1 張牌，戰後追蹤 +80。',
    flavor: '「我朋友在部會當幕僚，這件事內幕根本不是你說的那樣…」',
  },
  {
    id: 'card-kuma-missile',
    name: '黑熊飛彈',
    type: 'ultimate',
    cost: 2,
    damage: 44,
    shield: 8,
    purityDelta: 5,
    description: '消耗 2 能量，造成 44 毀滅性論述打擊，青鳥值 +5。',
    flavor: '「民防意識全面啟動，認知作戰防線零死角！」',
  },
  {
    id: 'card-screenshot',
    name: '截圖公審',
    type: 'attack',
    cost: 1,
    damage: 22,
    shield: 0,
    bonusVsAttack: 14,
    legalRiskDelta: 10,
    description: '造成 22 傷害；若對手意圖攻擊，額外 +14 傷害。法律風險 +10。',
    flavor: '「已備份原文，大家快來朝聖這段奇文共賞！」',
  },
  {
    id: 'card-patrol',
    name: '海巡脆友',
    type: 'defense',
    cost: 1,
    damage: 8,
    shield: 14,
    healMorale: 10,
    followersBonus: 60,
    description: '召喚脆友支援：8 傷害、14 護盾、回復 10 心態值。',
    flavor: '「半夜三點海巡到這篇，立刻來幫補血按讚！」',
  },
  {
    id: 'card-infographic',
    name: '立院懶人包',
    type: 'tactic',
    cost: 1,
    damage: 16,
    shield: 8,
    weakenEnemy: 6,
    description: '造成 16 傷害、獲得 8 護盾，並降低敵方本回合 6 點攻擊力。',
    flavor: '「字太多不想看？這三張配色重點幫你畫好了。」',
  },
  {
    id: 'card-fact-table',
    name: '逐條打臉表',
    type: 'tactic',
    cost: 2,
    damage: 30,
    shield: 12,
    drawCards: 1,
    legalRiskDelta: -6,
    description: '消耗 2 能量，造成 30 傷害、12 護盾、抽 1 張牌，法律風險 -6。',
    flavor: '「左欄是你說的，右欄是立院公報第 48 頁原文。」',
  },
];

export const BATTLE_OPPONENTS: BattleOpponent[] = [
  {
    id: 'enemy-grass',
    name: '小草帳號',
    handle: '@white_grass_2026',
    faction: '科學務實派',
    maxHp: 92,
    avatarColor: '#0D9488',
    avatarGlyph: '草',
    rewardFollowers: 480,
    rewardMoney: 320,
    rewardPurity: 6,
    intents: [
      {
        type: 'attack',
        label: '阿北金句連發',
        value: 15,
        quote: '「這就是典型的意識形態，我們講求科學、理性、務實！」',
      },
      {
        type: 'shield',
        label: '民調截圖護體',
        value: 14,
        quote: '「你看網路投票我們贏這麼多，同溫層不要自嗨了。」',
      },
      {
        type: 'attack',
        label: '質疑網軍出征',
        value: 19,
        quote: '「領多少？凌晨兩點還在發文，側翼不用睡覺喔？」',
      },
    ],
  },
  {
    id: 'enemy-bluewhite',
    name: '藍白聯軍粉專',
    handle: '@roc_alliance_tw',
    faction: '國會多數派',
    maxHp: 112,
    avatarColor: '#2563EB',
    avatarGlyph: '藍',
    rewardFollowers: 640,
    rewardMoney: 460,
    rewardPurity: 8,
    intents: [
      {
        type: 'attack',
        label: '長輩圖群攻',
        value: 18,
        quote: '「國會多數就是民意！少數服從多數懂不懂？」',
      },
      {
        type: 'debuff',
        label: '綠能你不能反酸',
        value: 12,
        quote: '「以前你們自己也提案過，現在怎麼雙標了？」',
      },
      {
        type: 'attack',
        label: '名嘴片段洗版',
        value: 22,
        quote: '「政論節目都講清楚了，別再造謠抹紅！」',
      },
    ],
  },
  {
    id: 'enemy-neutral',
    name: '假中立帳號',
    handle: '@rational_mid_man',
    faction: '理中客觀察家',
    maxHp: 98,
    avatarColor: '#64748B',
    avatarGlyph: '中',
    rewardFollowers: 520,
    rewardMoney: 380,
    rewardPurity: 5,
    intents: [
      {
        type: 'debuff',
        label: '各打五十大板',
        value: 14,
        quote: '「我平常不談政治啦，但兩邊都一樣爛，吵這個很無聊。」',
      },
      {
        type: 'shield',
        label: '高姿態說教',
        value: 18,
        quote: '「年輕人多讀點書拚經濟比較實際，上街能當飯吃嗎？」',
      },
      {
        type: 'attack',
        label: '精準挑語病',
        value: 17,
        quote: '「你第二段有個標點符號跟年份寫錯，所以整篇都不可信。」',
      },
    ],
  },
];

export const EQUIPMENT_ITEMS: EquipmentItem[] = [
  // 頭
  {
    id: 'eq-helmet',
    name: '青鳥安全帽',
    slot: 'head',
    price: 450,
    powerBonus: 0.18,
    qteBonus: 15,
    perkLabel: '戰力 +18% · QTE 得分 +15%',
    description: '貼滿反核與台灣貼紙的亮面安全帽，街頭遮雨擋麥克風兩相宜。',
  },
  {
    id: 'eq-headband',
    name: '台灣獨立旗頭巾',
    slot: 'head',
    price: 780,
    powerBonus: 0.28,
    purityBonus: 3,
    perkLabel: '戰力 +28% · 發文青鳥值 +3',
    description: '綁在額頭立刻氣場全開，攝影記者鏡頭自動對焦。',
  },
  // 手
  {
    id: 'eq-rainbow',
    name: '彩虹手環',
    slot: 'hand',
    price: 320,
    powerBonus: 0.14,
    staminaDiscount: 2,
    perkLabel: '戰力 +14% · 發文體力消耗 -2',
    description: '串連多元價值的經典布手環，跨圈層好感度提升。',
  },
  {
    id: 'eq-sunflower',
    name: '太陽花手環',
    slot: 'hand',
    price: 680,
    powerBonus: 0.25,
    perkLabel: '戰力 +25% · 社群影響力加乘',
    description: '從十年前保留至今的紀念款，老社運前輩看到直接按追蹤。',
  },
  {
    id: 'eq-marker',
    name: '黑色麥克筆',
    slot: 'hand',
    price: 540,
    powerBonus: 0.2,
    qteBonus: 20,
    perkLabel: '戰力 +20% · 街頭舉牌連擊 +20%',
    description: '奇異筆粗頭款，紙箱一秒變身全場最吸睛的手寫標語。',
  },
  // 坐騎
  {
    id: 'eq-mrt',
    name: '捷運悠遊卡',
    slot: 'mount',
    price: 280,
    powerBonus: 0.12,
    staminaDiscount: 3,
    perkLabel: '戰力 +12% · 行動體力消耗 -3',
    description: '善導寺站 2 號出口熟門熟路，下課十分鐘就能無縫接軌現場。',
  },
  {
    id: 'eq-ubike',
    name: 'UBike',
    slot: 'mount',
    price: 520,
    powerBonus: 0.19,
    qteBonus: 18,
    perkLabel: '戰力 +19% · 躲避麥克風更靈敏',
    description: '穿梭濟南路與青島東路送物資必備坐騎，靈活度滿分。',
  },
  {
    id: 'eq-bus',
    name: '青鳥公車',
    slot: 'mount',
    price: 1150,
    powerBonus: 0.34,
    perkLabel: '戰力 +34% · 動員觸及率暴衝',
    description: '串聯中南部鄉親北上聲援的包車號召力，瞬間拉滿存在感。',
  },
  // 傳奇裝備
  {
    id: 'eq-miao-mic',
    name: '苗博雅的麥克風',
    slot: 'legendary',
    price: 2400,
    powerBonus: 0.58,
    legalRiskReduction: 4,
    perkLabel: '戰力 +58% · 法律風險增幅 -4',
    description: '傳說級邏輯輸出神器，論述條理清晰到連對手都忍不住抄筆記。',
  },
  {
    id: 'eq-shihming-bag',
    name: '史明的書包',
    slot: 'legendary',
    price: 2800,
    powerBonus: 0.65,
    staminaDiscount: 4,
    perkLabel: '戰力 +65% · 體力消耗 -4',
    description: '裝滿《台灣人四百年史》與歐吉桑的堅持，背上後精神力源源不絕。',
  },
];

export const CONSUMABLE_ITEMS: ConsumableItem[] = [
  {
    id: 'con-coffee',
    name: '超商大冰美',
    price: 55,
    staminaRestore: 26,
    purityDelta: 0,
    legalRiskDelta: 0,
    description: '政治系熬夜寫懶人包與夜排必備燃料。體力 +26。',
  },
  {
    id: 'con-bento',
    name: '青島東路愛心便當',
    price: 90,
    staminaRestore: 38,
    purityDelta: 2,
    legalRiskDelta: 0,
    description: '熱心課金阿公阿嬤贊助的排骨飯，吃飽才有力氣舉牌。體力 +38、青鳥值 +2。',
  },
  {
    id: 'con-kuma-course',
    name: '黑熊學院基礎防災課',
    price: 360,
    staminaRestore: 55,
    purityDelta: 5,
    legalRiskDelta: -8,
    description: '系統化學習止血帶與資訊識讀，身心與法遵同時升級。體力 +55、青鳥值 +5、法律風險 -8。',
  },
];

export const RANDOM_EVENTS: RandomEvent[] = [
  {
    id: 'ev-grandma',
    title: '阿嬤打電話叫你回家',
    speaker: '阿嬤（來電顯示）',
    description:
      '「乖孫啊！阿嬤看新聞好像看到你站在下雨的馬路邊舉牌子耶，這樣會感冒啦！趕快回家吃滷肉飯好不好？」',
    choices: [
      {
        label: '跟阿嬤報平安並解釋這場行動的意義',
        outcomeText: '你耐心跟阿嬤聊了二十分鐘，阿嬤雖然還是唸你穿太少，但偷偷塞了 NT$500 零用錢要你買熱湯！',
        purityDelta: 4,
        staminaDelta: 12,
        moneyDelta: 500,
        followersDelta: 140,
        legalRiskDelta: 0,
      },
      {
        label: '順手把跟阿嬤的對話寫成溫馨脆文',
        outcomeText: '「跨世代溝通成功！」貼文意外爆紅，破千人留言好感動，但也花了不少體力回覆留言。',
        purityDelta: 7,
        staminaDelta: -8,
        moneyDelta: 220,
        followersDelta: 520,
        legalRiskDelta: 0,
      },
    ],
  },
  {
    id: 'ev-boss',
    title: '老闆發現你翹班去青島東',
    speaker: '咖啡廳店長 LINE 訊息',
    description:
      '「同學，你說今天重感冒請病假，怎麼剛剛晚間新聞 SNG 連線背景裡，那個拿大聲公吼得最大聲的人長得跟你一模一樣？」',
    choices: [
      {
        label: '誠實道歉並承諾週末連補兩班',
        outcomeText: '店長嘆了口氣說下不為例，扣了一點排班獎金，但至少保住了打工與名聲。',
        purityDelta: -2,
        staminaDelta: -15,
        moneyDelta: -250,
        followersDelta: 60,
        legalRiskDelta: -4,
      },
      {
        label: '乾脆發文「為了民主被盯上」引發脆友打賞',
        outcomeText: '脆友紛紛抖內支援你的房租！但 HR 圈也開始流傳你的名字，法律與職場風險微升。',
        purityDelta: 6,
        staminaDelta: 5,
        moneyDelta: 680,
        followersDelta: 460,
        legalRiskDelta: 10,
      },
    ],
  },
  {
    id: 'ev-thesis',
    title: '大二期末報告被肉搜起底',
    speaker: '匿名論壇熱議串',
    description:
      '對立陣營帳號翻出你大二時在臉書寫的青澀心得，截圖指控你「立場轉彎、雙重標準」，留言區開始湧入大量酸民。',
    choices: [
      {
        label: '大方公開完整報告原文並坦承思想成長',
        outcomeText: '坦蕩的態度贏得許多中立讀者好感，還有人稱讚你邏輯比以前成熟多了！',
        purityDelta: -3,
        staminaDelta: -10,
        moneyDelta: 180,
        followersDelta: 380,
        legalRiskDelta: -8,
      },
      {
        label: '立刻發長文反控對手惡意肉搜與斷章取義',
        outcomeText: '同溫層全面出動護航，聲量暴漲，但雙方互告的火藥味也升溫了。',
        purityDelta: 8,
        staminaDelta: -12,
        moneyDelta: 300,
        followersDelta: 550,
        legalRiskDelta: 14,
      },
    ],
  },
  {
    id: 'ev-coffee-drop',
    title: '課金阿公包車送熱美式',
    speaker: '現場物資組廣播',
    description:
      '一位熱心大哥剛送來兩百杯熱咖啡和暖暖包，指定要給「剛寫完財劃法懶人包那位政治系大學生」補血！',
    choices: [
      {
        label: '幫忙分送給周邊高中生與志工',
        outcomeText: '現場氣氛超溫暖，大家順手幫你拍了 Reels 標記帳號，體力與粉絲雙雙上升！',
        purityDelta: 5,
        staminaDelta: 24,
        moneyDelta: 200,
        followersDelta: 340,
        legalRiskDelta: -3,
      },
      {
        label: '趁機擺出臨時周邊與抖內 QR Code',
        outcomeText: '荷包瞬間充實，可以去黑熊商店升級裝備了！',
        purityDelta: 2,
        staminaDelta: 12,
        moneyDelta: 720,
        followersDelta: 180,
        legalRiskDelta: 2,
      },
    ],
  },
];

export const INITIAL_POSTS: ThreadsPost[] = [
  {
    id: 'post-init-1',
    day: 1,
    issueTitle: '覺醒宣言',
    angleLabel: '小帳開張',
    content:
      '政治系大三終於決定把這個潛水小帳拿出來講真話。以前總覺得離自己很遠，但今天看完議場轉播真的睡不著。先從整理資料開始，有人在線上嗎？',
    likes: 42,
    reposts: 9,
    donations: 120,
    reach: 580,
    timestamp: '剛開帳',
    comments: [
      {
        id: 'c-init-1',
        author: '濟南路冰美式',
        handle: '@jinan_americano',
        stance: 'ally',
        text: '加油！脆演算法會推的，我先追蹤卡位！',
        likes: 18,
      },
      {
        id: 'c-init-2',
        author: '路過的理中客',
        handle: '@calm_observer',
        stance: 'neutral',
        text: '先看你後面有沒有附上資料來源再決定要不要追。',
        likes: 6,
      },
    ],
  },
];

export const INITIAL_DONORS: DonorEntry[] = [
  { id: 'd1', name: '善導寺課金阿嬤', amount: 300, message: '記得吃飯不要淋雨！' },
  { id: 'd2', name: '竹科工程師深夜海巡', amount: 250, message: '懶人包整理得很好，補咖啡錢' },
  { id: 'd3', name: '政大企管學姊', amount: 150, message: '學弟加油，明天青島東見' },
];

export const COURT_CASES = [
  {
    id: 'court-1',
    prosecutorQuote:
      '「被告在 Threads 貼文指稱某政治人物『審議程序黑箱、無視民意』，原告主張已損害名譽，涉嫌妨害名譽罪！你有何答辯？」',
    options: [
      {
        label: '主張「可受公評之事」與「憲法保障政治言論自由」',
        correct: true,
        judgeResponse:
          '法官點頭：「立院法案審議屬高度公共利益事項，對於公眾人物之政治評論應受最高程度言論自由保障！」',
      },
      {
        label: '辯稱「那是小編偷登我帳號發的，我完全不知情」',
        correct: false,
        judgeResponse:
          '法官皺眉：「你剛才還在庭外自拍打卡說這是個人帳號，此辯詞顯不可採。」',
      },
      {
        label: '反嗆原告「你才不懂法律，脆友全部幫我作證」',
        correct: false,
        judgeResponse:
          '法槌重敲：「請尊重法庭秩序！網路按讚數不能取代法律構成要件答辯。」',
      },
    ],
  },
  {
    id: 'court-2',
    prosecutorQuote:
      '「原告再指，你轉貼的預算刪減圖表有一項數字誤植，主張你惡意造謠！請提出防禦論點！」',
    options: [
      {
        label: '直接裝沒看到並當庭宣布退出社群媒體',
        correct: false,
        judgeResponse:
          '法官搖頭：「未針對查證義務提出具體舉證，難以排除過失責任。」',
      },
      {
        label: '提出立院公報原始出處，證明已盡「合理查證義務」並即時更正',
        correct: true,
        judgeResponse:
          '法官宣示：「依憲法法庭 112 年憲判字第 8 號意旨，行為人已盡合理查證且非明知不實，不構成誹謗！」',
      },
      {
        label: '主張「大家都在轉傳，法不責眾」',
        correct: false,
        judgeResponse:
          '檢察官反駁：「多人轉傳並非阻卻違法事由，請正面回應查證過程。」',
      },
    ],
  },
];

export const ENDINGS: Record<EndingInfo['id'], EndingInfo> = {
  councilor: {
    id: 'councilor',
    title: '選上台北市議員',
    subtitle: '從青島東路舉牌大學生，一路走進議會殿堂',
    epilogue:
      '憑藉精準的議題分析、破萬同溫層動員與零瑕疵的街頭歷練，你在地方選舉異軍突起高票當選！就職當天，你依然背著那只貼滿貼紙的帆布袋，在 Threads 寫下：「進體制了，監督現在才開始。」',
    grade: 'S',
  },
  kol: {
    id: 'kol',
    title: '百萬流量公民 KOL',
    subtitle: '每發一篇長文就能讓全台灣熱搜洗版',
    epilogue:
      '你成功打造台灣最具影響力的政治科普與時事評論頻道！從懶人包設計、政論通告到Podcast業配接不完，同時也學會了在流量與事實查核之間找到最舒服的平衡。',
    grade: 'A',
  },
  aide: {
    id: 'aide',
    title: '被收編當國會助理',
    subtitle: '從立法院外走進立法院內，每天跟預算書拚命',
    epilogue:
      '某位資深立委看中你寫懶人包與查公報的超高效率，延攬你進入國會辦公室擔任法案助理。現在你每天都在幫老闆寫質詢稿、趕公文，偶爾還是會開小帳偷偷海巡脆友。',
    grade: 'B',
  },
  burnout: {
    id: 'burnout',
    title: '社運 Burnout 刪帳退網',
    subtitle: '體力透支與無止盡的鍵盤攻防，讓你決定按下登出',
    epilogue:
      '連續熬夜對線、淋雨舉牌與滿滿的存證信函讓你身心俱疲。你在深夜發了最後一篇道別文，把 Threads 刪掉、去台東看海打工換宿三個月。休息是為了走更長遠的路——也許明年還會回來？',
    grade: 'C',
  },
};

export const SEED_LEADERBOARD: LeaderboardEntry[] = [
  {
    id: 'lb-1',
    handle: '@qingdao_east_boss',
    endingTitle: '選上台北市議員',
    followers: 18420,
    reachPower: 38200,
    day: 10,
  },
  {
    id: 'lb-2',
    handle: '@taipei_factcheck',
    endingTitle: '百萬流量公民 KOL',
    followers: 11250,
    reachPower: 22400,
    day: 10,
  },
  {
    id: 'lb-3',
    handle: '@ntu_polsci_jr',
    endingTitle: '被收編當國會助理',
    followers: 6340,
    reachPower: 11800,
    day: 10,
  },
];
