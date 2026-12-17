// 真实球员姓名与固定编号。数值来自用户提供的 2026-12-17 方案，不联网核对或更新。
// 方案标注参考 EA SPORTS FC 27，外场顺序 PAC / PHY / DRI / PAS / SHO / DEF。
// 门将按速度、站位、手型、开球、反应、扑救映射。星级严格按 OVR；RM、LM 分别并入 RW、LW。
(function(Q){
'use strict';
const baseClubs=[
  {"id":"rma","name":"皇家马德里","short":"皇马","en":"Real Madrid","c1":"#F4F4F4","c2":"#D4AF37"},
  {"id":"bar","name":"巴塞罗那","short":"巴萨","en":"FC Barcelona","c1":"#A50044","c2":"#004D98"},
  {"id":"psg","name":"巴黎圣日耳曼","short":"巴黎","en":"Paris Saint-Germain","c1":"#004170","c2":"#DA291C"},
  {"id":"bay","name":"拜仁慕尼黑","short":"拜仁","en":"Bayern Munich","c1":"#DC052D","c2":"#FFFFFF"},
  {"id":"mci","name":"曼城","short":"曼城","en":"Manchester City","c1":"#6CABDD","c2":"#1C2C5B"},
  {"id":"ars","name":"阿森纳","short":"阿森纳","en":"Arsenal","c1":"#EF0107","c2":"#FFFFFF"},
  {"id":"mun","name":"曼联","short":"曼联","en":"Manchester United","c1":"#DA291C","c2":"#000000"},
  {"id":"tot","name":"托特纳姆热刺","short":"热刺","en":"Tottenham Hotspur","c1":"#FFFFFF","c2":"#132257"},
  {"id":"che","name":"切尔西","short":"切尔西","en":"Chelsea","c1":"#034694","c2":"#FFFFFF"},
  {"id":"liv","name":"利物浦","short":"利物浦","en":"Liverpool","c1":"#C8102E","c2":"#00B2A9"},
  {"id":"mia","name":"迈阿密国际","short":"迈阿密","en":"Inter Miami","c1":"#F7B5CD","c2":"#231F20"},
  {"id":"nas","name":"利雅得胜利","short":"利雅得胜利","en":"Al-Nassr","c1":"#FFD700","c2":"#1B3A8C"},
  {"id":"nap","name":"那不勒斯","short":"那不勒斯","en":"Napoli","c1":"#12A0D7","c2":"#FFFFFF"},
  {"id":"int","name":"国际米兰","short":"国米","en":"Inter Milan","c1":"#0068A8","c2":"#221F20"},
  {"id":"lafc","name":"洛杉矶FC","short":"洛杉矶FC","en":"LAFC","c1":"#C39E6D","c2":"#000000"}
];
const basePlayers=[
  {"id":"p01","name":"姆巴佩","en":"Kylian Mbappé","club":"rma","pos":"ST","alt":"LW","ovr":91,"star":5,"pace":96,"phys":76,"ctrl":92,"pass":80,"shoot":91,"def":29},
  {"id":"p02","name":"贝林厄姆","en":"Jude Bellingham","club":"rma","pos":"CAM","alt":"CM","ovr":90,"star":5,"pace":79,"phys":85,"ctrl":88,"pass":83,"shoot":86,"def":79},
  {"id":"p03","name":"巴尔韦德","en":"Federico Valverde","club":"rma","pos":"CM","alt":"RB","ovr":87,"star":4,"pace":90,"phys":85,"ctrl":81,"pass":83,"shoot":84,"def":81},
  {"id":"p04","name":"楚阿梅尼","en":"Aurélien Tchouaméni","club":"rma","pos":"CDM","alt":"CB","ovr":84,"star":3,"pace":74,"phys":82,"ctrl":77,"pass":79,"shoot":70,"def":83},
  {"id":"p05","name":"卡雷拉斯","en":"Álvaro Carreras","club":"rma","pos":"LB","alt":"CB","ovr":81,"star":2,"pace":86,"phys":81,"ctrl":80,"pass":77,"shoot":66,"def":75},
  {"id":"p06","name":"亚马尔","en":"Lamine Yamal","club":"bar","pos":"RW","alt":"LW","ovr":90,"star":5,"pace":86,"phys":61,"ctrl":93,"pass":87,"shoot":84,"def":38},
  {"id":"p07","name":"库巴西","en":"Pau Cubarsí","club":"bar","pos":"CB","alt":null,"ovr":86,"star":4,"pace":78,"phys":81,"ctrl":77,"pass":69,"shoot":44,"def":85},
  {"id":"p08","name":"霍安·加西亚","en":"Joan García","club":"bar","pos":"GK","alt":null,"ovr":86,"star":4,"pace":46,"phys":84,"ctrl":85,"pass":80,"shoot":88,"def":85},
  {"id":"p09","name":"杰拉德·马丁","en":"Gerard Martín","club":"bar","pos":"CB","alt":"LB","ovr":79,"star":2,"pace":74,"phys":79,"ctrl":70,"pass":75,"shoot":53,"def":80},
  {"id":"p10","name":"卡萨多","en":"Marc Casadó","club":"bar","pos":"CDM","alt":"CM","ovr":78,"star":1,"pace":59,"phys":63,"ctrl":77,"pass":72,"shoot":64,"def":76},
  {"id":"p11","name":"登贝莱","en":"Ousmane Dembélé","club":"psg","pos":"ST","alt":"RW","ovr":90,"star":5,"pace":90,"phys":70,"ctrl":93,"pass":83,"shoot":89,"def":55},
  {"id":"p12","name":"扎伊尔-埃梅里","en":"Warren Zaïre-Emery","club":"psg","pos":"CM","alt":"CDM","ovr":83,"star":3,"pace":79,"phys":85,"ctrl":81,"pass":78,"shoot":71,"def":79},
  {"id":"p13","name":"萨福诺夫","en":"Matvey Safonov","club":"psg","pos":"GK","alt":null,"ovr":83,"star":3,"pace":50,"phys":83,"ctrl":76,"pass":80,"shoot":86,"def":82},
  {"id":"p14","name":"贝拉尔多","en":"Lucas Beraldo","club":"psg","pos":"CB","alt":"CDM","ovr":79,"star":2,"pace":64,"phys":75,"ctrl":68,"pass":71,"shoot":45,"def":80},
  {"id":"p15","name":"凯恩","en":"Harry Kane","club":"bay","pos":"ST","alt":null,"ovr":90,"star":5,"pace":62,"phys":83,"ctrl":82,"pass":83,"shoot":94,"def":49},
  {"id":"p16","name":"穆西亚拉","en":"Jamal Musiala","club":"bay","pos":"CAM","alt":"LW","ovr":87,"star":4,"pace":79,"phys":65,"ctrl":90,"pass":79,"shoot":81,"def":62},
  {"id":"p17","name":"帕夫洛维奇","en":"Aleksandar Pavlović","club":"bay","pos":"CDM","alt":"CM","ovr":83,"star":3,"pace":66,"phys":79,"ctrl":82,"pass":82,"shoot":68,"def":79},
  {"id":"p18","name":"斯塔尼希奇","en":"Josip Stanišić","club":"bay","pos":"RB","alt":"CB","ovr":80,"star":2,"pace":76,"phys":75,"ctrl":71,"pass":69,"shoot":46,"def":81},
  {"id":"p19","name":"伊藤洋辉","en":"Hiroki Ito","club":"bay","pos":"CB","alt":"LB","ovr":78,"star":1,"pace":74,"phys":72,"ctrl":72,"pass":71,"shoot":57,"def":80},
  {"id":"p20","name":"哈兰德","en":"Erling Haaland","club":"mci","pos":"ST","alt":null,"ovr":91,"star":5,"pace":87,"phys":89,"ctrl":80,"pass":71,"shoot":92,"def":47},
  {"id":"p21","name":"多纳鲁马","en":"Gianluigi Donnarumma","club":"mci","pos":"GK","alt":null,"ovr":89,"star":5,"pace":46,"phys":88,"ctrl":83,"pass":72,"shoot":90,"def":90},
  {"id":"p22","name":"鲁本·迪亚斯","en":"Rúben Dias","club":"mci","pos":"CB","alt":null,"ovr":87,"star":4,"pace":58,"phys":83,"ctrl":69,"pass":69,"shoot":44,"def":87},
  {"id":"p23","name":"多库","en":"Jérémy Doku","club":"mci","pos":"LW","alt":"RW","ovr":84,"star":3,"pace":91,"phys":72,"ctrl":88,"pass":78,"shoot":75,"def":40},
  {"id":"p24","name":"加布里埃尔","en":"Gabriel Magalhães","club":"ars","pos":"CB","alt":null,"ovr":89,"star":5,"pace":64,"phys":84,"ctrl":66,"pass":64,"shoot":44,"def":91},
  {"id":"p25","name":"萨卡","en":"Bukayo Saka","club":"ars","pos":"RW","alt":"LW","ovr":87,"star":4,"pace":79,"phys":73,"ctrl":87,"pass":85,"shoot":82,"def":60},
  {"id":"p26","name":"哲凯赖什","en":"Viktor Gyökeres","club":"ars","pos":"ST","alt":null,"ovr":86,"star":4,"pace":81,"phys":87,"ctrl":78,"pass":72,"shoot":87,"def":44},
  {"id":"p27","name":"马丁内利","en":"Gabriel Martinelli","club":"ars","pos":"LW","alt":null,"ovr":80,"star":2,"pace":88,"phys":69,"ctrl":82,"pass":74,"shoot":76,"def":46},
  {"id":"p28","name":"刘易斯-斯凯利","en":"Myles Lewis-Skelly","club":"ars","pos":"LB","alt":"CDM","ovr":78,"star":1,"pace":71,"phys":77,"ctrl":77,"pass":75,"shoot":60,"def":76},
  {"id":"p29","name":"姆贝乌莫","en":"Bryan Mbeumo","club":"mun","pos":"RW","alt":"ST","ovr":84,"star":3,"pace":89,"phys":75,"ctrl":86,"pass":78,"shoot":83,"def":49},
  {"id":"p30","name":"拉门斯","en":"Senne Lammens","club":"mun","pos":"GK","alt":null,"ovr":82,"star":3,"pace":45,"phys":82,"ctrl":83,"pass":77,"shoot":83,"def":80},
  {"id":"p31","name":"约罗","en":"Leny Yoro","club":"mun","pos":"CB","alt":null,"ovr":78,"star":1,"pace":69,"phys":73,"ctrl":65,"pass":60,"shoot":41,"def":79},
  {"id":"p32","name":"乌加特","en":"Manuel Ugarte","club":"mun","pos":"CDM","alt":"CM","ovr":77,"star":1,"pace":59,"phys":75,"ctrl":73,"pass":71,"shoot":64,"def":76},
  {"id":"p33","name":"托纳利","en":"Sandro Tonali","club":"tot","pos":"CDM","alt":"CM","ovr":85,"star":4,"pace":79,"phys":84,"ctrl":80,"pass":82,"shoot":74,"def":81},
  {"id":"p34","name":"佩德罗·波罗","en":"Pedro Porro","club":"tot","pos":"RB","alt":null,"ovr":83,"star":3,"pace":76,"phys":75,"ctrl":79,"pass":82,"shoot":73,"def":78},
  {"id":"p35","name":"范德文","en":"Micky van de Ven","club":"tot","pos":"CB","alt":"LB","ovr":81,"star":2,"pace":90,"phys":81,"ctrl":72,"pass":65,"shoot":60,"def":80},
  {"id":"p36","name":"阿尔奇·格雷","en":"Archie Gray","club":"tot","pos":"CDM","alt":"CB","ovr":77,"star":1,"pace":68,"phys":72,"ctrl":75,"pass":73,"shoot":61,"def":75},
  {"id":"p37","name":"凯塞多","en":"Moisés Caicedo","club":"che","pos":"CDM","alt":"CM","ovr":86,"star":4,"pace":69,"phys":82,"ctrl":81,"pass":77,"shoot":68,"def":84},
  {"id":"p38","name":"里斯·詹姆斯","en":"Reece James","club":"che","pos":"RB","alt":null,"ovr":84,"star":3,"pace":76,"phys":82,"ctrl":78,"pass":83,"shoot":71,"def":83},
  {"id":"p39","name":"若昂·佩德罗","en":"João Pedro","club":"che","pos":"ST","alt":null,"ovr":83,"star":3,"pace":77,"phys":74,"ctrl":84,"pass":74,"shoot":83,"def":38},
  {"id":"p40","name":"科尔威尔","en":"Levi Colwill","club":"che","pos":"CB","alt":null,"ovr":80,"star":2,"pace":68,"phys":78,"ctrl":71,"pass":71,"shoot":43,"def":81},
  {"id":"p41","name":"范戴克","en":"Virgil van Dijk","club":"liv","pos":"CB","alt":null,"ovr":88,"star":5,"pace":70,"phys":85,"ctrl":70,"pass":72,"shoot":60,"def":89},
  {"id":"p42","name":"阿利松","en":"Alisson","club":"liv","pos":"GK","alt":null,"ovr":87,"star":4,"pace":50,"phys":86,"ctrl":87,"pass":82,"shoot":86,"def":85},
  {"id":"p43","name":"维尔茨","en":"Florian Wirtz","club":"liv","pos":"CAM","alt":"CM","ovr":86,"star":4,"pace":77,"phys":61,"ctrl":88,"pass":86,"shoot":79,"def":54},
  {"id":"p44","name":"凯尔凯兹","en":"Miloš Kerkez","club":"liv","pos":"LB","alt":"LW","ovr":81,"star":2,"pace":84,"phys":79,"ctrl":78,"pass":75,"shoot":59,"def":76},
  {"id":"p45","name":"远藤航","en":"Wataru Endo","club":"liv","pos":"CDM","alt":"CM","ovr":78,"star":1,"pace":56,"phys":71,"ctrl":74,"pass":71,"shoot":68,"def":78},
  {"id":"p46","name":"梅西","en":"Lionel Messi","club":"mia","pos":"CAM","alt":"RW","ovr":89,"star":5,"pace":76,"phys":63,"ctrl":90,"pass":89,"shoot":87,"def":33},
  {"id":"p47","name":"德布劳内","en":"Kevin De Bruyne","club":"nap","pos":"CAM","alt":"CM","ovr":85,"star":4,"pace":59,"phys":67,"ctrl":84,"pass":89,"shoot":82,"def":66},
  {"id":"p48","name":"莫德里奇","en":"Luka Modrić","club":"int","pos":"CM","alt":"CAM","ovr":85,"star":4,"pace":65,"phys":59,"ctrl":86,"pass":87,"shoot":75,"def":73},
  {"id":"p49","name":"C罗","en":"Cristiano Ronaldo","club":"nas","pos":"ST","alt":null,"ovr":84,"star":3,"pace":67,"phys":75,"ctrl":78,"pass":75,"shoot":88,"def":33},
  {"id":"p50","name":"孙兴慜","en":"Son Heung-min","club":"lafc","pos":"ST","alt":"LW","ovr":81,"star":2,"pace":81,"phys":74,"ctrl":80,"pass":79,"shoot":81,"def":41}
];
const hiddenPlayers=[
  {id:'h01',name:'傅天一',en:'Fu Tianyi',club:'rma',pos:'CAM',alt:'CM',ovr:99,star:5,hidden:true,pace:99,phys:99,ctrl:99,pass:99,shoot:99,def:99},
  {id:'h02',name:'马辉越',en:'Ma Huiyue',club:'psg',pos:'ST',alt:'LW',ovr:99,star:5,hidden:true,pace:99,phys:99,ctrl:99,pass:99,shoot:99,def:99},
  {id:'h03',name:'何逸灏',en:'He Yihao',club:'bay',pos:'CM',alt:'CDM',ovr:99,star:5,hidden:true,pace:99,phys:99,ctrl:99,pass:99,shoot:99,def:99},
  {id:'h04',name:'陈昭宇',en:'Chen Zhaoyu',club:'mci',pos:'CB',alt:'CDM',ovr:99,star:5,hidden:true,pace:99,phys:99,ctrl:99,pass:99,shoot:99,def:99},
  {id:'h05',name:'钟佳函',en:'Zhong Jiahan',club:'mia',pos:'GK',alt:null,ovr:99,star:5,hidden:true,pace:99,phys:99,ctrl:99,pass:99,shoot:99,def:99}
];
const clubs=[...baseClubs,...(Q.EXTRA_CLUBS||[]).filter(c=>!baseClubs.some(x=>x.id===c.id))];
const rawPlayers=[...basePlayers,...(Q.EXTRA_PLAYERS||[]),...hiddenPlayers];
const formations={
  "4-3-3": [
    {
      "id": "GK",
      "pos": "GK",
      "x": 50,
      "y": 92
    },
    {
      "id": "LB",
      "pos": "LB",
      "x": 14,
      "y": 74
    },
    {
      "id": "CB1",
      "pos": "CB",
      "x": 36,
      "y": 78
    },
    {
      "id": "CB2",
      "pos": "CB",
      "x": 64,
      "y": 78
    },
    {
      "id": "RB",
      "pos": "RB",
      "x": 86,
      "y": 74
    },
    {
      "id": "CDM",
      "pos": "CDM",
      "x": 50,
      "y": 57
    },
    {
      "id": "CM1",
      "pos": "CM",
      "x": 26,
      "y": 42
    },
    {
      "id": "CM2",
      "pos": "CM",
      "x": 74,
      "y": 42
    },
    {
      "id": "LW",
      "pos": "LW",
      "x": 15,
      "y": 18
    },
    {
      "id": "ST",
      "pos": "ST",
      "x": 50,
      "y": 12
    },
    {
      "id": "RW",
      "pos": "RW",
      "x": 85,
      "y": 18
    }
  ],
  "4-4-2": [
    {
      "id": "GK",
      "pos": "GK",
      "x": 50,
      "y": 92
    },
    {
      "id": "LB",
      "pos": "LB",
      "x": 14,
      "y": 74
    },
    {
      "id": "CB1",
      "pos": "CB",
      "x": 36,
      "y": 78
    },
    {
      "id": "CB2",
      "pos": "CB",
      "x": 64,
      "y": 78
    },
    {
      "id": "RB",
      "pos": "RB",
      "x": 86,
      "y": 74
    },
    {
      "id": "LW",
      "pos": "LW",
      "x": 12,
      "y": 46
    },
    {
      "id": "CM1",
      "pos": "CM",
      "x": 37,
      "y": 50
    },
    {
      "id": "CM2",
      "pos": "CM",
      "x": 63,
      "y": 50
    },
    {
      "id": "RW",
      "pos": "RW",
      "x": 88,
      "y": 46
    },
    {
      "id": "ST1",
      "pos": "ST",
      "x": 36,
      "y": 18
    },
    {
      "id": "ST2",
      "pos": "ST",
      "x": 64,
      "y": 18
    }
  ],
  "4-2-3-1": [
    {
      "id": "GK",
      "pos": "GK",
      "x": 50,
      "y": 92
    },
    {
      "id": "LB",
      "pos": "LB",
      "x": 14,
      "y": 74
    },
    {
      "id": "CB1",
      "pos": "CB",
      "x": 36,
      "y": 78
    },
    {
      "id": "CB2",
      "pos": "CB",
      "x": 64,
      "y": 78
    },
    {
      "id": "RB",
      "pos": "RB",
      "x": 86,
      "y": 74
    },
    {
      "id": "CDM1",
      "pos": "CDM",
      "x": 36,
      "y": 58
    },
    {
      "id": "CDM2",
      "pos": "CDM",
      "x": 64,
      "y": 58
    },
    {
      "id": "LW",
      "pos": "LW",
      "x": 14,
      "y": 34
    },
    {
      "id": "CAM",
      "pos": "CAM",
      "x": 50,
      "y": 36
    },
    {
      "id": "RW",
      "pos": "RW",
      "x": 86,
      "y": 34
    },
    {
      "id": "ST",
      "pos": "ST",
      "x": 50,
      "y": 12
    }
  ]
};
const config={
  "coins": {
    "initial": 4500,
    "dailyLogin": 500,
    "singleCost": 100,
    "tenCost": 900
  },
  "rates": {
    "1": 0.4,
    "2": 0.162,
    "3": 0.266,
    "4": 0.116,
    "5": 0.056
  },
  "pity": {
    "tenGuaranteeMinStar": 4,
    "fiveStarPity": 50
  },
  "fit": {
    "primary": 1,
    "secondary": 0.92,
    "off": 0.8
  },
  "release": {
    "refundEqualsOvr": true,
    "cap": 100
  },
  "hidden": {"rate": 0.0005},
  "starBands": [
    {
      "star": 5,
      "min": 88
    },
    {
      "star": 4,
      "min": 85
    },
    {
      "star": 3,
      "min": 82
    },
    {
      "star": 2,
      "min": 81
    },
    {
      "star": 1,
      "min": 0
    }
  ]
};
// Display names and ratings are normalized here so the original 50 and the
// expanded pool always follow the same rules. English names remain in `en`.
const exactZh={
  'Kylian Mbappé':'姆巴佩','Jude Bellingham':'贝林厄姆','Federico Valverde':'巴尔韦德','Aurélien Tchouaméni':'楚阿梅尼','Álvaro Carreras':'卡雷拉斯','Lamine Yamal':'亚马尔','Pau Cubarsí':'库巴西','Joan García':'霍安·加西亚','Gerard Martín':'杰拉德·马丁','Marc Casadó':'卡萨多','Ousmane Dembélé':'登贝莱','Warren Zaïre-Emery':'扎伊尔-埃梅里','Matvey Safonov':'萨福诺夫','Lucas Beraldo':'贝拉尔多','Harry Kane':'凯恩','Jamal Musiala':'穆西亚拉','Aleksandar Pavlović':'帕夫洛维奇','Josip Stanišić':'斯塔尼希奇','Hiroki Ito':'伊藤洋辉','Erling Haaland':'哈兰德','Gianluigi Donnarumma':'多纳鲁马','Rúben Dias':'鲁本·迪亚斯','Jérémy Doku':'多库','Gabriel Magalhães':'加布里埃尔','Bukayo Saka':'萨卡','Viktor Gyökeres':'哲凯赖什','Gabriel Martinelli':'马丁内利','Myles Lewis-Skelly':'刘易斯-斯凯利','Bryan Mbeumo':'姆贝乌莫','Senne Lammens':'拉门斯','Leny Yoro':'约罗','Manuel Ugarte':'乌加特','Sandro Tonali':'托纳利','Pedro Porro':'佩德罗·波罗','Micky van de Ven':'范德文','Archie Gray':'阿尔奇·格雷','Moisés Caicedo':'凯塞多','Reece James':'里斯·詹姆斯','João Pedro':'若昂·佩德罗','Levi Colwill':'科尔威尔','Virgil van Dijk':'范戴克','Alisson':'阿利松','Florian Wirtz':'维尔茨','Miloš Kerkez':'凯尔凯兹','Wataru Endo':'远藤航','Lionel Messi':'梅西','Kevin De Bruyne':'德布劳内','Luka Modrić':'莫德里奇','Cristiano Ronaldo':'C罗','Son Heung-min':'孙兴慜',
  'Mohamed Salah':'萨拉赫','Vinícius Júnior':'维尼修斯','Rodri':'罗德里','Robert Lewandowski':'莱万多夫斯基','Bernardo Silva':'贝尔纳多·席尔瓦','Antoine Griezmann':'格列兹曼','Lautaro Martínez':'劳塔罗·马丁内斯','Virgil van Dijk':'范戴克','Thibaut Courtois':'库尔图瓦','Alisson Becker':'阿利松','Ederson':'埃德森','Rafael Leão':'莱奥','Victor Osimhen':'奥斯梅恩','Khvicha Kvaratskhelia':'克瓦拉茨赫利亚','Nicolò Barella':'巴雷拉','Achraf Hakimi':'阿什拉夫·哈基米','William Saliba':'萨利巴','Martin Ødegaard':'厄德高','Declan Rice':'赖斯','Kai Havertz':'哈弗茨','Cole Palmer':'帕尔默','Enzo Fernández':'恩佐·费尔南德斯','Nicolas Jackson':'尼古拉斯·杰克逊','Bruno Fernandes':'布鲁诺·费尔南德斯','Marcus Rashford':'拉什福德','Mason Mount':'芒特','Rasmus Højlund':'霍伊伦','Frenkie de Jong':'弗朗基·德容','Pedri':'佩德里','Gavi':'加维','Raphinha':'拉菲尼亚','Robert Sánchez':'罗伯特·桑切斯','Joshua Kimmich':'基米希','Leroy Sané':'萨内','Serge Gnabry':'格纳布里','Michael Olise':'奥利塞','Jamal Musiala':'穆西亚拉','Thomas Müller':'穆勒','Matthijs de Ligt':'德里赫特','Kingsley Coman':'科曼','Achraf Hakimi':'阿什拉夫·哈基米','Marquinhos':'马尔基尼奥斯','Gianluigi Donnarumma':'多纳鲁马','Ousmane Dembélé':'登贝莱','Khvicha Kvaratskhelia':'克瓦拉茨赫利亚','Rúben Neves':'鲁本·内维斯','Fabián Ruiz':'法比安·鲁伊斯','Wesley Fofana':'福法纳','Thiago Silva':'蒂亚戈·席尔瓦','Casemiro':'卡塞米罗','Mats Hummels':'胡梅尔斯','James Maddison':'麦迪逊','Dominic Solanke':'索兰克','Richarlison':'理查利松','Heung-min Son':'孙兴慜'
};
const initialZh={A:'阿',B:'布',C:'克',D:'德',E:'埃',F:'弗',G:'格',H:'哈',I:'伊',J:'杰',K:'凯',L:'莱',M:'马',N:'诺',O:'奥',P:'佩',Q:'奎',R:'里',S:'萨',T:'特',U:'乌',V:'维',W:'威',X:'西',Y:'尤',Z:'泽'};
const positionOverrides={
  'Ousmane Dembélé':['RW','LW'],'Khvicha Kvaratskhelia':['LW','CAM'],'Julián Álvarez':['ST','CAM'],
  'Ademola Lookman':['RW','ST'],'Donyell Malen':['ST','LW'],'Alphonso Davies':['LB','LW'],
  'Jeremie Frimpong':['RB','RW'],'Miguel Gutiérrez':['LB','LW'],'Alex Iwobi':['CAM','LW'],
  'Rayan Aït-Nouri':['LB','LWB'],'Michael Kayode':['RB','RWB'],'Tino Livramento':['RB','LB'],
  'Djed Spence':['RB','LB'],'Destiny Udogie':['LB','CB'],'Malo Gusto':['RB','RWB'],
  'Sergi Cardona':['LB','CB'],'Ian Maatsen':['LB','LW'],'Nuno Mendes':['LB','LW'],
  'Federico Dimarco':['LB','LM'],'Filip Kostić':['LW','LB'],'Joško Gvardiol':['CB','LB'],
  'Nicolò Barella':['CM','CDM'],'Bruno Guimarães':['CM','CDM'],'Scott McTominay':['CM','CDM'],
  'Frenkie de Jong':['CM','CDM'],'Declan Rice':['CDM','CM'],'Joshua Kimmich':['CDM','CM']
};
function fallbackZh(en){
  return String(en||'球员').split(/\s+/).filter(Boolean).map(word=>initialZh[word[0].toUpperCase()]||'球').join('·');
}
function displayZh(p){ return p.hidden ? p.name : p.en; }
function standardize(p){
  const ovr=p.hidden?99:Math.max(77,Math.min(91,Math.round(Number(p.ovr)||77)));
  const star=config.starBands.find(b=>ovr>=b.min).star;
  const pos=positionOverrides[p.en];
  return Object.assign({},p,{name:displayZh(p),ovr,star,...(pos?{pos:pos[0],alt:pos[1]}:{})});
}
const players=rawPlayers.map(standardize);
const index=a=>Object.fromEntries(a.map(x=>[x.id,x]));
const pools=Object.fromEntries(config.starBands.map(({star})=>[star,players.filter(p=>p.star===star&&!p.hidden)]));
const hiddenPool=players.filter(p=>p.hidden);
function freeze(x){
 if(x && typeof x==='object' && !Object.isFrozen(x)){ Object.freeze(x); Object.values(x).forEach(freeze); }
 return x;
}
Q.data=freeze({clubs,players,formations,config,pools,hiddenPool,byId:index(players),byClub:index(clubs),stats:{pace:'速度',phys:'身体',ctrl:'控球',pass:'传球',shoot:'射门',def:'防守'}});
})(globalThis.QZK||{});
