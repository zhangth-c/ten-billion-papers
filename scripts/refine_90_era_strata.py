#!/usr/bin/env python3
"""
Refines src/data/proceduralEraLexiconExpansion.ts by prepending fine-grained
Antiquity (maxYear: 499), Medieval (maxYear: 1450), and Early-Modern/19C (maxYear: 1899)
strata for every pre-1900 expanded discipline so procedural generation across all 90 fields
and all 12 eras has zero medieval-in-ancient or 20th-century-in-19th-century leaks.
"""

from __future__ import annotations
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import build_90_fields as b90

# Additional early historical strata keyed by discId, prepended in ascending maxYear order
EARLY_STRATA: dict[str, list[dict]] = {
    # --- Ancient (< 500 CE) splits ---
    "eng_mech": [
        {
            "maxYear": 499,
            "topicsEn": [
                "Archimedean Screw Water-Lifters, Compound Block-and-Tackle Pulleys & Lever Equilibrium",
                "Ctesibian Force-Pump Cylinders, Water-Organ Pneumatics & Siphon Hydraulics",
                "Toothed Bronze Reduction Gear-Trains & Hodometer Wheel-Revolution Counters",
            ],
            "topicsZh": [
                "阿基米德螺旋提水器、复合滑轮组省力比与杠杆平衡静力学",
                "双缸往复压水泵、水力风琴气压稳流室与虹吸管引水术",
                "青铜差动减速齿轮系啮合传动与记里鼓车轮周计数机构",
            ],
            "methodsEn": ["Lever-Arm Moment Balancing", "Constant-Head Orifice Outflow Timing", "Lost-Wax Bronze Gear-Tooth Dividing"],
            "methodsZh": ["不等臂杠杆力矩平衡校测", "恒定水头漏壶流量计时", "失蜡法青铜齿轮分度铸造"],
            "objectsEn": ["Bronze Differential Gear Assemblies", "Helical Timber Water-Screws", "Twin-Cylinder Bronze Force Pumps"],
            "objectsZh": ["青铜差动齿轮传动机构", "螺旋木制提水龙骨筒", "双缸青铜往复压水机"],
        },
    ],
    "eng_civil": [
        {
            "maxYear": 499,
            "topicsEn": [
                "Semicircular Voussoir Stone Arch Thrust Equilibrium & Multi-Tiered Aqueduct Gradients",
                "Fish-Mouth Diversion Weirs & Spillway Silt Flushing Without Damming Main Channels",
                "Pozzolanic Volcanic-Ash Hydraulic Mortar Setting Underwater in Harbor Breakwaters",
            ],
            "topicsZh": [
                "半圆楔形拱石推力平衡与多层石砌引水渡槽微坡度控制",
                "鱼嘴分水堤、飞沙堰弯道环流排沙与无坝自流灌溉枢轴",
                "火山灰水硬性砂浆海港防波堤水下凝结硬化机理",
            ],
            "methodsEn": ["Chorobates Water-Trough Spirit Leveling", "Voussoir Key-Stone Centering Geometry", "Bent-Channel Helical Silt Scouring"],
            "methodsZh": ["水准木槽与铅垂线微坡测量", "拱架楔石合龙推力几何校核", "弯道正面取水侧面排沙水力调控"],
            "objectsEn": ["Multi-Tiered Stone Masonry Aqueducts", "Bamboo-Gabion Fish-Mouth Diversion Weirs", "Pozzolanic Harbor Cofferdam Piers"],
            "objectsZh": ["多层石拱引水渡槽", "竹笼卵石鱼嘴分水堰", "火山灰水硬胶凝海港桥墩"],
        },
    ],
    "eng_nav": [
        {
            "maxYear": 499,
            "topicsEn": [
                "Mortise-and-Tenon Shell-First Hull Planking & Brailed Square-Rigged Mediterranean Trade Ships",
                "Double-Outrigger Monsoon Voyaging Canoes & Swell-Refraction Star-Compass Wayfinding",
                "Axial Stern-Mounted Steering Oars, Sounding-Lead Seabed Sampling & Periplus Coastal Pilots",
            ],
            "topicsZh": [
                "榫卯先壳后骨船壳拼合工艺与横帆索具地中海远洋商船",
                "双舷外浮杆季风远航舟与洋流涌浪折射星盘导航术",
                "船尾轴向舵桨转向控制、测深铅锤底质采样与海岸航路志",
            ],
            "methodsEn": ["Horizon Star-Rising Azimuth Wayfinding", "Tallow-Armed Lead-Line Depth Sounding", "Locked Mortise-and-Tenon Plank Joinery"],
            "methodsZh": ["地平星辰出没方位定向术", "涂脂测深铅锤水深与底质辨识", "暗榫木销船板水密拼合术"],
            "objectsEn": ["Shell-First Cedar Merchant Hulls", "Monsoon Outrigger Voyaging Craft", "Coastal Periplus Harbor Anchorage Charts"],
            "objectsZh": ["雪松榫卯拼壳远洋商船", "季风双浮杆航海独木舟", "古典海岸航路与锚地水深志"],
        },
    ],
    "arch_urb": [
        {
            "maxYear": 499,
            "topicsEn": [
                "Firmitas, Utilitas, Venustas Modular Column Proportions & Entasis Optical Corrections",
                "Hemispherical Stepped-Aggregate Coffered Rotunda Domes & Ocular Zenith Daylighting",
                "Orthogonal Cardo-Decumanus & Ward-Grid Street Planning with Acoustic Stone Amphitheaters",
            ],
            "topicsZh": [
                "坚固、实用、美观三原则柱式模数比例与卷杀视错觉校正",
                "轻质骨料递减藻井穹顶环向受压平衡与穹顶天窗采光",
                "经纬棋盘里坊街巷规划与露天石砌剧场声学扩散几何",
            ],
            "methodsEn": ["Column-Diameter Modular Grid Scaling", "Acoustic Bronze-Vessel Theater Tuning", "Gnomon Shadow Wind-Rose Street Orientation"],
            "methodsZh": ["柱径基准模数比例推演", "剧场共鸣铜瓮声学调谐", "圭表日影与风向街巷定向法"],
            "objectsEn": ["Coffered Unreinforced Concrete Rotundas", "Peristyle Courtyard Domus & Palaces", "Semicircular Stepped Stone Theaters"],
            "objectsZh": ["藻井减重穹顶神庙建筑", "柱廊四合院落与宫室轴线", "半圆形阶梯石砌露天剧场"],
        },
    ],
    "med_surg": [
        {
            "maxYear": 499,
            "topicsEn": [
                "Cranial Trepanation Decompression, Mandibular Dislocation Reduction & Linen Wound Sutures",
                "Pedicle Forehead-Flap Nasal Reconstruction (Sushruta Rhinoplasty) & Cataract Couching",
                "Bronze Traction Splints, Tourniquet Arterial Compression & Wine-Vinegar Wound Cleansing",
            ],
            "topicsZh": [
                "颅骨环钻减压术、下颌脱位手法复位与亚麻线创口缝合",
                "带蒂额部皮瓣鼻再造术（妙闻皮瓣）与金针拨障白内障术",
                "骨折牵引夹板固定、动脉压迫止血与酒醋创面清创法",
            ],
            "methodsEn": ["Vascular-Pedicle Flap Rotation", " Hippocratic Bench Traction-Lever Reduction", "Boiled-Wine & Honey Antiseptic Dressing"],
            "methodsZh": ["带血管蒂皮瓣旋转移位术", "牵引床杠杆正骨复位法", "煮沸酒醋与蜂蜜敷料敛疮术"],
            "objectsEn": ["Depressed Cranial & Compound Limb Fractures", "Forged Bronze Surgical Probes & Forceps", "Pedicle Forehead Skin Grafts"],
            "objectsZh": ["凹陷性颅骨损伤与复合骨折", "青铜锻造手术探针与止血钳", "额部带蒂旋转移植皮瓣"],
        },
    ],
    "med_phar": [
        {
            "maxYear": 499,
            "topicsEn": [
                "Three-Grade Materia Medica Classification & Sovereign-Minister-Assistant Herbal Synergy",
                "Mediterranean & Eastern Botanical Analgesics: Willow-Bark Salicylates & Poppy Latex",
                "Mineral-Botanical Processing (Roasting, Vinegar-Quenching, Elutriation) Reducing Toxicity",
            ],
            "topicsZh": [
                "上品中品下品三品本草分类与君臣佐使配伍减毒增效法则",
                "古典植物镇痛退热实录：柳树皮浸膏、罂粟乳汁与麻黄平喘",
                "水飞、煅淬、酒炙等早期药物炮制减毒与剂型丸散制备",
            ],
            "methodsEn": ["Decoction Timing & Sequential Boiling", "Organoleptic Taste-Nature-Meridian Profiling", "Water-Elutriation Mineral Grinding"],
            "methodsZh": ["先煎后下火候煎煮控制", "四气五味归经药性品鉴归纳", "矿物药水飞细研去毒法"],
            "objectsEn": ["365 Classical Botanical & Mineral Simples", "Decoction, Honey-Pill & Tincture Formularies", "Papyrus & Bamboo Pharmacopoeia Rolls"],
            "objectsZh": ["三百六十五种古典本草单味药", "汤剂、蜜丸与酒浸膏方剂", "纸草与简帛本草处方卷"],
        },
    ],
    "agr_food": [
        {
            "maxYear": 499,
            "topicsEn": [
                "Ridge-and-Furrow Alternate Cropping (Daitianfa) & Green-Manure Legume Nitrogen Enrichment",
                "Multi-Tube Iron-Share Seed Drills (Louche) & Deep-Plowing Soil-Moisture Conservation",
                "Koji Mold Amylolytic Saccharification & Brine Lactic-Fermentation Grain/Bean Preservation",
            ],
            "topicsZh": [
                "代田法垄沟轮换抗旱耕作与绿肥豆科翻压培肥地力术",
                "三脚耧车开沟播种覆土一体化与深耕熟化保墒农法",
                "曲蘖霉菌糖化酿造与盐卤乳酸发酵谷豆长效贮藏术",
            ],
            "methodsEn": ["Alternate-Year Ridge-Furrow Rotation", "Seed-Steeping Germination Selection", "Airtight Pit Silo Low-Oxygen Grain Storage"],
            "methodsZh": ["垄甽隔年互换保墒轮作", "选种浸种催芽优株留种法", "地下密封粮窖缺氧防虫贮藏"],
            "objectsEn": ["Loess Millet-Wheat Dryland Ridges", "Three-Legged Iron-Share Seed Drills", "Starter-Culture Fermented Grain Mashes"],
            "objectsZh": ["旱作粟麦代田垄沟农田", "三脚铁铧耧车播种器", "酒曲与酱豉发酵酿造醅体"],
        },
    ],
    "earth_geo": [
        {
            "maxYear": 499,
            "topicsEn": [
                "Inertial Eight-Azimuth Bronze Pendulum Seismoscopes Detecting Distant Ground Tremors",
                "Marine Shell Fossils Embedded on Inland Peaks Evidencing Ancient Sea-Land Elevation Shifts",
                "Lodestone Magnetite Polarity, Mineral Streak Hardness & Alluvial Ore-Vein Prospecting",
            ],
            "topicsZh": [
                "八方位都柱惯性青铜候风地动仪远震方向感测机理",
                "高山螺蚌海相化石遗存揭示沧海桑田陆海升降变迁",
                "天然慈石指极性、矿物条痕硬度鉴别与伴生矿苗找矿规律",
            ],
            "methodsEn": ["Inverted-Pendulum Lever Triggering", "Mineral Streak, Cleavage & Specific-Gravity Sorting", "Outcrop Dip & Alluvial Placer Tracing"],
            "methodsZh": ["倒立摆都柱八道杠杆触发术", "矿物条痕解理与比重淘洗鉴别", "岩层露头走向与砂矿溯源法"],
            "objectsEn": ["Eight-Dragon Bronze Seismoscope Vessels", "Fossiliferous Inland Limestone Outcrops", "Magnetite, Cinnabar & Copper-Tin Veins"],
            "objectsZh": ["八龙衔珠青铜候风地动仪", "内陆含海贝化石灰岩露头", "慈石、丹砂与铜锡伴生矿脉"],
        },
    ],
    "acct_aud": [
        {
            "maxYear": 499,
            "topicsEn": [
                "Hollow Clay Envelopes & Impressed Sexagesimal Tokens for Temple Grain-Flock Audits",
                "Receipts-Disbursements-Surplus Bamboo Balance Registers (Ru-Chu-Yu) & Annual Royal Audits",
                "Split-Tally Wooden Notched Contracts & Ration-Labor Equivalence Standard Tables",
            ],
            "topicsZh": [
                "乌鲁克空心泥球算筹封泥契约与神庙谷物畜群出入稽核",
                "简牍“入-出-余”三柱结算法、上计考课与仓储盘点核验",
                "剖木合券契齿防伪对账与口粮工时折算定额标准表",
            ],
            "methodsEn": ["Sealed-Bulla Token Count Verification", "Inflow-Outflow-Remainder Three-Part Balancing", "Notched Split-Tally Physical Matching"],
            "methodsZh": ["泥球封存算筹破封核对法", "入出余三柱账目月计岁会法", "木券刻齿左右合契勘验术"],
            "objectsEn": ["Mesopotamian Temple Barley & Wool Tablets", "wooden & Bamboo Granary Audit Slips", "Split-Wood Debt & Tax Tally Sticks"],
            "objectsZh": ["两河神庙大麦羊毛出纳泥板", "官仓出入余简牍计簿", "刻齿剖分木质借贷税券"],
        },
        {
            "maxYear": 1449,
            "topicsEn": [
                "Four-Column Balance Equation (Old Balance + New Receipts - Outlays = Closing Balance)",
                " Exchequer Checkerboard Cloth Abacus Counters & Pipe-Roll Sheriff Treasury Audits",
                "Commenda Maritime Venture Profit-Split Accounts & Cross-Currency Bill Clearing",
            ],
            "topicsZh": [
                "“旧管+新收-开除=实在”四柱结册恒等平衡勾稽体系",
                "方格布筹码度支署对账盘与郡守岁入羊皮卷审计制度",
                "海上康孟达合资航次损益分成账与异地汇票清算簿记",
            ],
            "methodsEn": ["Four-Column Opening-Closing Reconciliation", "Checkerboard Counter-Token Column Arithmetic", "Venture-Voyage Liquidation Accounting"],
            "methodsZh": ["四柱结册收支余额恒等勾稽术", "方格台布筹码进位核算术", "单航次合资清算分红核算法"],
            "objectsEn": ["Four-Column Tax & Salt-Monopoly Registers", "Exchequer Pipe-Roll Parchment Accounts", "Mediterranean Maritime Commenda Ledgers"],
            "objectsZh": ["盐铁赋税四柱结册奏销账簿", "度支署羊皮卷年度财政审计册", "海上合资商队航次分红账册"],
        },
    ],
    "pol_gov": [
        {
            "maxYear": 499,
            "topicsEn": [
                "Mixed-Regime Checks Among Magistrates, Senate/Council & Popular Citizen Assemblies",
                "Sortition Jury-Allotment Machines (Kleroterion) & Ostracism Anti-Tyranny Safeguards",
                "Standardized Administrative Law, Merit-Appointment & Seal-Tally Bureaucratic Accountability",
            ],
            "topicsZh": [
                "执政官、元老院与公民大会混合政体权力制衡与政体循环论",
                "抽签选官分配器与陶片放逐防僭主制度设计",
                "郡县官僚考课（形名参同）、符节调发与成文法典公开颁行",
            ],
            "methodsEn": ["Comparative Polis Constitution Classification", "Title-vs-Performance (Xingming) Official Audits", "Random-Allotment Anti-Bribery Procedures"],
            "methodsZh": ["百余城邦政体比较分类学", "循名责实官吏政绩考课法", "随机抽签陪审防贿赂程序"],
            "objectsEn": ["Athenian & Roman Mixed-Constitution Institutions", "Prefectural Commandery Civil Registers", "Stone & Bronze Public Law Codes"],
            "objectsZh": ["古典城邦公民大会与议事会", "郡县上计户籍与官僚考绩簿", "公开铸刻的青铜与石柱法典"],
        },
    ],
    "int_rel": [
        {
            "maxYear": 499,
            "topicsEn": [
                "Structural Fear Triggered by Rising Powers (Sparta-Athens Trap) & Melian Power Realism",
                "Vertical vs. Horizontal Coalition Balancing & Diplomatic Deception Cost-Benefit Calculus",
                "Concentric Mandala Neighbor-of-Neighbor Alliance Rings & Envoys' Immunity Norms",
            ],
            "topicsZh": [
                "崛起国引发守成霸权恐惧的结构性战争诱因与强弱实力博弈",
                "合纵连横多极同盟均势瓦解策略与伐谋伐交不战屈人之兵",
                "曼荼罗远交近攻同心圆邦交格局与使节不可侵犯礼法",
            ],
            "methodsEn": ["Eyewitness Diplomatic Speech & Treaty Reconstruction", "Multi-State Coalition Payoff & Terrain Assessment", "Six-Fold Foreign-Policy Posture Taxonomy"],
            "methodsZh": ["战前盟约与使节辩词交叉考证", "多国合纵连横利害地形权衡", "和战驻进合离六种邦交态势推演"],
            "objectsEn": ["Peloponnesian League & Delian Alliance Treaties", "Warring-States Multipolar Coalition Compacts", "Border Buffer-State Tributary Pacts"],
            "objectsZh": ["伯罗奔尼撒与提洛同盟盟约", "战国七雄合纵连横盟书", "边疆缓冲邦国朝聘互市盟誓"],
        },
    ],
    "edu_ped": [
        {
            "maxYear": 499,
            "topicsEn": [
                "Socratic Elenchus Midwifery Questioning Exposing Contradictions in Unexamined Beliefs",
                "Heuristic Elicitation ('Open the Path Without Dragging; Guide Without Pushing') & Timely Teaching",
                "Rhetorical Civic Oratory Curriculum (Quintilian) & Six-Arts Moral-Practical Formation",
            ],
            "topicsZh": [
                "苏格拉底产婆术诘问对话法：以连环追问揭示未经审视之偏见",
                "《学记》启发式教学法：“道而弗牵，强而弗抑，开而弗达”与教学相长",
                "古典修辞演说分级训练体系与礼乐射御书数六艺通识教化",
            ],
            "methodsEn": ["elenctic Counterexample Dialogue", "Aptitude-Tailored Heuristic Prompting", "Graduated Declamation & Recitation Exercises"],
            "methodsZh": ["反例归谬层层诘问对话术", "因材施教愤悱启发诱导法", "循序渐进讽诵与辩难习礼"],
            "objectsEn": ["Philosophical Academy & Lyceum Dialogues", "Classical Six-Arts & Rhetoric Apprentices", "Bamboo & Wax-Tablet Student Exercises"],
            "objectsZh": ["古典学园哲人师生问答录", "习修六艺与修辞论辩之学徒", "简牍与蜡板蒙学课业习作"],
        },
    ],
    "hist_wor": [
        {
            "maxYear": 499,
            "topicsEn": [
                "Composite Biographical-Annalistic Historiography (Jizhuanti): Basic Annals, Tables, Treatises & Lives",
                "Critical Eyewitness Cross-Examination Rejecting Mythic Oracles for Secular Political Causation",
                "Comparative Ethnographic Inquiry (Historia) Across River-Valley & Steppe Civilizations",
            ],
            "topicsZh": [
                "纪传体通史创制：本纪、年表、八书、世家、列传五体互见究天人之际",
                "摒弃神谕传说、严核目击者异词的世俗政治军事因果实录史学",
                "跨农耕与游牧文明风俗地理实地踏勘与多源口述史料比勘",
            ],
            "methodsEn": ["Five-Genre Cross-Referenced Biographical Structuring", "Conflicting Eyewitness Testimony Verification", "On-Site Inscription & Battlefield Field Travel"],
            "methodsZh": ["纪表书世家列传五体互见编纂法", "多方目击证词矛盾比对甄别", "遗迹碑铭实地游历踏勘采风"],
            "objectsEn": ["Dynastic Bamboo-and-Silk Archival Chronicles", "Inscribed Bronze Vessels & Stone Treaty Stelae", "Cross-Frontier Diplomatic & Oral Histories"],
            "objectsZh": ["兰台石室简帛历代史官档案", "纪事青铜礼器铭文与盟誓石刻", "边疆诸族风俗志与老兵口述实录"],
        },
    ],
    "eth_bio": [
        {
            "maxYear": 499,
            "topicsEn": [
                "Eudaimonic Virtue Golden Mean Guided by Practical Wisdom (Phronesis) & Habit Formation",
                "Four Innate Moral Sprouts (Compassion, Shame, Deference, Right/Wrong) & Impartial Care",
                "Hippocratic Non-Maleficence ('First Do No Harm'), Patient Confidentiality & Bedside Duty",
            ],
            "topicsZh": [
                "实践智慧统摄下的中道美德伦理、习惯养成与至善幸福论",
                "恻隐羞恶辞让是非“四端”良知扩充论与兼爱交利伦理思辨",
                "希波克拉底“勿伤病患”不伤害原则、医事保密誓言与大医精诚端绪",
            ],
            "methodsEn": ["Virtue-Vice Triadic Mean Analysis", "Moral Thought-Experiment Introspection (Child at the Well)", "Physician Oath Covenant Codification"],
            "methodsZh": ["过与不及三元中道德目辨析", "孺子将入于井道德直觉省察实验", "医者执业伦理盟誓戒律编纂"],
            "objectsEn": ["Civic Friendship & Moral Character Virtues", "Bedside Physician-Patient Confidentiality Duties", "Deliberative Practical-Choice Dilemmas"],
            "objectsZh": ["公民友爱与品格美德养成实践", "临床医患信托保密与救治义务", "审慎实践抉择与义利两难情境"],
        },
    ],
    "lit_poet": [
        {
            "maxYear": 499,
            "topicsEn": [
                "Tragic Mimesis, Peripeteia-Anagnorisis Plot Reversals, Catharsis & Ethos-Pathos-Logos Rhetoric",
                "Affective-Expressive Poetics (Feng-Ya-Song & Bi-Xing Metaphor-Stimulus) & On-the-Sublime Elevation",
                "Rasa-Bhava Dramatic Aesthetic Tasting (Natyashastra) & Prosodic Metrical Scansion",
            ],
            "topicsZh": [
                "悲剧摹仿论、突转与发现情节结构、情感净化说及修辞三诉求",
                "风雅颂赋比兴“诗言志、情动于中而形于言”诗学纲领与崇高风格论",
                "梵语《舞论》味（Rasa）与情（Bhava）戏剧审美感应体系及格律音步分析",
            ],
            "methodsEn": ["Plot-Unity & Reversal Structural Taxonomy", "Bi-Xing Figurative Stimulus Exegesis", "Quantitative Long-Short Syllable Scansion"],
            "methodsZh": ["情节整一性与突转结构类型学", "赋比兴意象起兴训诂笺注", "长短音步与声律节奏格律勘定"],
            "objectsEn": ["Attic Tragedies, Homeric Epics & Civic Orations", "Book of Odes (Shijing) & Elegies of Chu", "Classical Sanskrit Nataka Dramatic Scripts"],
            "objectsZh": ["古希腊悲剧、荷马史诗与演说辞", "《诗经》风雅颂与《楚辞》骚体", "古典梵语戏剧演出脚本"],
        },
    ],
    "art_aes": [
        {
            "maxYear": 499,
            "topicsEn": [
                "Six Canons of Brush Painting Led by Spirit-Resonance Vitality (Qiyun Shengdong) & Bone-Brushwork",
                "Polycleitan Symmetria Canon of Contraposto Human Proportions & Scenographic Stage Perspective",
                "Encaustic Wax-Pigment Portraiture, Fresco Lime-Plaster Bonding & Conveying Spirit Through Form",
            ],
            "topicsZh": [
                "谢赫《古画品录》绘画六法论：“气韵生动、骨法用笔、应物象形、随类赋彩、经营位置、传移模写”",
                "波留克列特斯人体动态均衡比例法典（支重脚对位）与古典剧场布景收敛透视",
                "顾恺之“以形写神、迁想妙得”人物画美学与蜡画、湿壁画矿物颜料固着术",
            ],
            "methodsEn": ["Head-to-Body Modular Proportion Measurement", "Bone-Structure Calligraphic Brush-Stroke Grading", "Slaked-Lime Wet-Plaster Mineral Pigment Bonding"],
            "methodsZh": ["头身模数人体解剖比例度量", "骨法用笔线条品第鉴藏法", "熟石灰湿壁矿物颜料碳化固色"],
            "objectsEn": ["Silk Figure Handscrolls & Brick Tomb Reliefs", "Contraposto Bronze & Marble Sculptures", "Pompeian Wet-Fresco & Faiyum Encaustic Panels"],
            "objectsZh": ["早期人物绢本画卷与画像砖刻", "对位均衡青铜与大理石雕像", "古典湿壁画与蜡彩木板肖像"],
        },
        {
            "maxYear": 1399,
            "topicsEn": [
                "Three-Distance Landscape Spatial Depth (High, Deep, Level Distance) & Moving-Viewpoint Handscrolls",
                "Byzantine Gold-Ground Reverse Perspective, Mosaic Tesserae Angling & Sacred Icon Proportions",
                "Monochrome Ink-Wash Gradations ('Ink Divided into Five Colors') & Literati Poetic Inscriptions",
            ],
            "topicsZh": [
                "山水画“高远、深远、平远”三远散点移动视域经营与全景长卷空间构图",
                "镶嵌画金底漫射倾角光学配置、反向透视空间与圣像比例图式",
                "水墨“墨分五色”干湿浓淡渲染层次与诗书画印文人题跋合璧美学",
            ],
            "methodsEn": ["Three-Distance Moving-Focus Scroll Composition", "Inclined Gold-Glass Tessera Light Reflection", "Layered Alum-Size Silk Ink-Wash Glazing"],
            "methodsZh": ["三远法长卷移步换景空间经营术", "金箔玻璃马赛克倾角反光排布", "矾绢多层水墨晕染皴擦法"],
            "objectsEn": ["Monumental Landscape Silk Handscrolls", " domed Gold-Tessera Architectural Mosaics", "Monochrome Ink Bamboo & Scholar Scrolls"],
            "objectsZh": ["全景大山大水长卷绢本与册页", "穹顶金箔玻璃镶嵌壁画", "水墨皴法山水与文人墨竹卷"],
        },
    ],
    "mus_acou": [
        {
            "maxYear": 499,
            "topicsEn": [
                "Integer Monochord String-Length Ratios (2:1 Octave, 3:2 Fifth, 4:3 Fourth) & Pythagorean Comma",
                "Circle-of-Fifths Add-Subtract One-Third Pipe Generation (Sanfen Sunyi) & Twelve Pitch-Standards",
                "Dual-Pitch Almond-Shaped Bronze Chime Bells (Suizhong) Suppressing Cross-Mode Vibration Nodes",
            ],
            "topicsZh": [
                "单弦琴整数弦长谐音比（2:1八度、3:2纯五、4:3纯四）与毕达哥拉斯音差",
                "三分损益隔八相生十二律吕竹管定音法与候气律管校准",
                "合瓦形双音青铜编钟（正鼓音与侧鼓音大三度分离）节点阻尼声学",
            ],
            "methodsEn": ["Movable-Bridge Monochord Interval Measurement", "Add-Subtract-Thirds Tube-Length Calculation", "Elliptical Rim Nodal-Line Casting"],
            "methodsZh": ["单弦琴移动琴码音程比例实测", "三分损益管长口径修正算术", "合瓦扁圆钟体振型节线调音铸造"],
            "objectsEn": ["Graduated Dual-Tone Bronze Chime-Bell Sets", "Twelve-Pitch Bamboo & Jade Standard Pipes", "Calibrated Monochords & Seven-String Zithers"],
            "objectsZh": ["六十五件套双音青铜编钟乐悬", "十二律吕标准竹管与玉律管", "标度单弦测音器与七弦古琴"],
        },
    ],

    # --- Medieval (< 1450) splits for medieval-origin fields ---
    "ind_des": [
        {
            "maxYear": 1449,
            "topicsEn": [
                "Baked-Clay, Wooden & Bronze Movable-Type Matrices with Revolving Rhyme-Wheel Typesetting Tables",
                "Modular Ceramic Kiln Saggars, Celadon Glaze Viscosity Control & Ergonomic Spout-Handle Balance",
                "Craft Guild Workshop Pattern Books, Proportional Compass Dividers & Woodblock Page Grids",
            ],
            "topicsZh": [
                "胶泥活字、木活字字模刻制与木轮转盘按韵检字排版系统",
                "匣钵叠烧标准化窑具、青瓷釉料流变控制与执壶重心流口人机比例",
                "营造与百工图样粉本、比例分规放样与雕版书叶版心字距网格",
            ],
            "methodsEn": ["Pine-Resin Wax Thermal Type-Form Locking", "Revolving Rhyme-Compartment Typesetting", "Template-Gauge Wheel-Thrown Ceramic Sizing"],
            "methodsZh": ["松脂蜡药加热固版与平版压印术", "转轮排字盘按韵索字拣排法", "标准样板卡尺拉坯定型工艺"],
            "objectsEn": ["Baked-Clay & Wooden Movable-Type Forms", "Standardized Celadon & Porcelain Tableware", "Woodblock Page-Grid Typography Layouts"],
            "objectsZh": ["胶泥与木活字转轮排版印版", "标准化青瓷与白瓷日用器皿", "雕版印刷版心栏线版式字样"],
        },
    ],
    "arch_ant": [
        {
            "maxYear": 1799,
            "topicsEn": [
                "Antiquarian Ink-Rubbings, Vessel Dimensions & Provenance Catalogs of Ritual Bronzes and Stelae (Jinshixue)",
                "Epigraphic Decipherment of Archaic Seal-Script Inscriptions Cross-Checked Against Dynastic Annals",
                "Subterranean Volcanic-Ash Urban Excavation (Herculaneum & Pompeii) & Classical Sculpture Typology",
            ],
            "topicsZh": [
                "金石学彝器碑刻墨拓传摹、尺寸容量著录与出土地点考订",
                "商周钟鼎篆籀铭文释读及其与传世史籍世系官制互证纠谬",
                "火山灰掩埋古城（赫库兰尼姆与庞贝）隧道发掘测绘与古典雕塑风格分期",
            ],
            "methodsEn": ["Wet-Paper tamped Ink-Rubbing Transcription", "Paleographic Epigraphic Character Collation", "Architectural Plan & Fresco In-Situ Recording"],
            "methodsZh": ["湿纸扑墨椎拓金石全形铭文术", "钟鼎古文字偏旁构形比勘考释", "掩埋建筑平面与壁画原位测绘著录"],
            "objectsEn": ["Inscribed Shang-Zhou Ritual Bronze Vessels", "Weathered Stone Stelae & Cliff Carvings", "Volcanic-Ash Preserved Roman Villa Complexes"],
            "objectsZh": ["商周有铭青铜礼乐彝器", "历代石碑墓志与摩崖石刻拓片", "火山灰封存古典城址与壁画遗存"],
        },
    ],

    # --- 19th-Century / Pre-1900 (< 1900) splits eliminating 20th-century leaks ---
    "eng_elec": [
        {
            "maxYear": 1899,
            "topicsEn": [
                "Voltaic Galvanic Piles, Ohm’s Conduction Law & Kirchhoff Multi-Loop Current-Voltage Equations",
                "Faraday Electromagnetic Induction, Self-Excited Gramme Ring Dynamos & Wheatstone Null Bridges",
                "Polyphase Rotating Magnetic Fields, Induction Motors & High-Voltage Step-Up Induction Coils",
            ],
            "topicsZh": [
                "伏打电堆持续电流、欧姆电导定律与基尔霍夫多回路节点电流电压方程",
                "法拉第电磁感应定律、自励式环枢直流发电机与惠斯通零位精密电桥",
                "多相交流旋转磁场异步感应电动机与远距离高压感应升压输电试验",
            ],
            "methodsEn": ["Wheatstone & Kelvin Double-Bridge Null Balancing", "Ballistic Galvanometer Flux-Linkage Integration", "Steinmetz Complex Phasor Hysteresis Calculus"],
            "methodsZh": ["惠斯通与开尔文双电桥零位精密测量", "冲击检流计磁通链积分测定", "复相量法与硅钢磁滞损耗经验公式"],
            "objectsEn": ["Voltaic Copper-Zinc Piles & Daniell Cells", "Self-Excited DC Commutator Dynamos", "Two-Phase & Three-Phase Induction Alternators"],
            "objectsZh": ["铜锌伏打电堆与丹尼尔恒流电池", "自励换向器式直流发电机", "多相交流感应电机与升压感应线圈"],
        },
    ],
    "eng_aero": [
        {
            "maxYear": 1909,
            "topicsEn": [
                "Cambered Fixed-Wing Lift-Drag Separation, Dihedral Roll Stability & Whirling-Arm Airfoil Tests",
                "Three-Axis Wing-Warping Roll, Forward-Elevator Pitch & Coordinated Rudder-Turn Control",
                "Custom Wind-Tunnel Force-Balance Airfoil Polars & Twisted-Blade Propeller Thrust Efficiency",
            ],
            "topicsZh": [
                "固定弧形机翼升力与推进分离构型、上反角横侧稳定与旋臂机翼测力",
                "翘曲机翼滚转、升降舵俯仰与方向舵偏航三轴协同受控飞行操纵",
                "自制风洞翼型升阻比天平实测与螺旋桨扭转叶素推力效率设计",
            ],
            "methodsEn": ["Whirling-Arm & Miniature Wind-Tunnel Balance Measurement", "Glider Sand-Dune Tethered Polar Trials", "Blade-Element Twisted Propeller Carving"],
            "methodsZh": ["旋臂试验台与早期风洞气动天平测力", "沙丘迎风滑翔升阻极曲线试飞", "螺旋桨叶素扭角推力手工标定"],
            "objectsEn": ["Biplane Wire-Braced Cambered Gliders", "Sheet-Steel Airfoil Wind-Tunnel Balances", "Counter-Rotating Wooden Airscrews"],
            "objectsZh": ["张线双翼弧形翼面滑翔机与飞行器", "薄钢片翼型风洞测力天平", "反向旋转木制航空螺旋桨"],
        },
    ],
    "eng_tele": [
        {
            "maxYear": 1899,
            "topicsEn": [
                "Variable-Length Dot-Dash Electromagnetic Telegraphy, Relay Repeaters & Quadruplex Wire Multiplexing",
                "Transoceanic Gutta-Percha Submarine Telegraph Cables, Kelvin Mirror Galvanometers & Cable Capacitance",
                "Carbon-Granule Variable-Resistance Microphones, Twisted-Pair Crosstalk Cancellation & Inductive Loading",
            ],
            "topicsZh": [
                "变长点划电磁电报编码、长途电磁继电器中继与四路同线复用电报术",
                "古塔波胶绝缘跨洋海底电报电缆、镜式检流计微弱信号检测与分布电容色散理论",
                "碳粒变阻传声器语音转换、双绞线电磁串扰抵消与海维赛德电感加感传输方程",
            ],
            "methodsEn": ["Kelvin Mirror-Galvanometer Thomson Cable Signaling", "Differential-Bridge Duplex Simultaneous Transmission", "Heaviside Telegrapher’s PDE Attenuation Analysis"],
            "methodsZh": ["汤姆孙镜式检流计微电流光点读数", "差动电桥双工同线双向收发术", "电报员偏微分方程衰减色散推演"],
            "objectsEn": ["Transatlantic Gutta-Percha Armored Cables", "Electromagnetic Sounder & Relay Key Circuits", "Manual Plug-Board Telephone Exchanges"],
            "objectsZh": ["跨大西洋古塔波胶铠装海底电缆", "电磁发声电报继电器中继站", "磁石手摇塞绳电话交换台"],
        },
    ],
    "eng_auto": [
        {
            "maxYear": 1899,
            "topicsEn": [
                "Maudslay Slide-Rest Leadscrew Precision Lathes, Whitworth Standard Screw Threads & Three-Plate Flatness",
                "Punched-Card Jacquard Programmable Pattern Looms & Self-Acting Mule Spinning Carriages",
                "American-System Armory Filing Jigs, Drop-Forged Dies & Go/No-Go Limit Plug Gauges",
            ],
            "topicsZh": [
                "刀架丝杠精密车床、惠特沃斯统一标准螺纹牙型与三平板互研平面基准",
                "提花穿孔卡可编程织机经线选综机构与自动走锭精纺机机械程序联动",
                "兵工厂夹具模锻与通止规极限量规支撑的完全可互换零件制造体系",
            ],
            "methodsEn": ["Three-Plate Mutual Scraping Surface Generation", "Master-Leadscrew Pitch Error Compensation", "Go/No-Go Limit Gauge Interchangeability Inspection"],
            "methodsZh": ["三块平板循环互研刮削基准面生成法", "母丝杠螺距误差齿轮补偿车削", "通止极限量规零件互换性抽检"],
            "objectsEn": ["Slide-Rest Screw-Cutting Metal Lathes", "Punched-Card Jacquard Loom Heads", "Interchangeable Lock & Watchmaking Gear Sets"],
            "objectsZh": ["溜板箱丝杠精密车床", "穿孔纸卡提花织机龙头机构", "可互换机械锁具与钟表齿轮组"],
        },
    ],
    "eng_enrg": [
        {
            "maxYear": 1899,
            "topicsEn": [
                "Becquerel Liquid-Electrolyte Photovoltaic Currents & Fritts Gold-Coated Selenium Solar Sheets",
                "Planté Spiral Lead-Acid Rechargeable Accumulators & Grove Hydrogen-Oxygen Gas Voltaic Fuel Cells",
                "Curved-Vane Fourneyron/Francis Reaction Hydro-Turbines & Pelton Split-Bucket Impulse Waterwheels",
            ],
            "topicsZh": [
                "贝克勒尔液态电解质光生伏特电流效应与薄金硒片固态光电池雏形",
                "普朗特螺旋卷绕铅酸可充电蓄电池与格罗夫氢氧气体伏打燃料电池",
                "混流式反击水轮机导叶旋流能量转换与佩尔顿分水斗冲击式高水头水轮机",
            ],
            "methodsEn": ["Reversible Lead-Sulfate Charge-Discharge Cycling", "Prony-Brake Hydraulic Turbine Efficiency Testing", "Galvanometric Illumination Photocurrent Measurement"],
            "methodsZh": ["硫酸铅极板可逆充放电化成循环", "普罗尼摩擦测功机水轮机效率标定", "光照强度-光电流检流计定量测算"],
            "objectsEn": ["Lead-Dioxide/Sponge-Lead Storage Batteries", "Francis Radial-Inflow & Pelton Impulse Runners", "Platinum-Electrode Hydrogen-Oxygen Gas Cells"],
            "objectsZh": ["二氧化铅-海绵铅可逆蓄电池组", "混流式与水斗冲击式水轮机转轮", "铂电极氢氧气体燃料电池"],
        },
    ],
    "eng_bme": [
        {
            "maxYear": 1904,
            "topicsEn": [
                "Röntgen Crookes-Tube X-Ray Skeletal Radiography & Fluoroscopic Calcium-Tungstate Screens",
                "Marey Pneumatic Sphygmograph Pulse Recorders & Riva-Rocci Mercury Cuff Arterial Blood-Pressure Manometry",
                "Einthoven Quartz-String Galvanometer Electrocardiography Recording P-QRS-T Cardiac Potentials",
            ],
            "topicsZh": [
                "伦琴阴极射线管X射线骨骼透视摄影与钨酸钙荧光增感屏成像",
                "脉搏波气压描记仪与里瓦-罗奇充气袖带水银柱无创动脉血压计",
                "爱因托芬镀银石英丝弦线检流计心电图仪与P-QRS-T心电波形记录",
            ],
            "methodsEn": ["Cold-Cathode Photographic Plate Radiography", "Brachial-Cuff Auscultatory/Palpatory Occlusion", "Micro-Ampere Quartz-Filament Shadow Recording"],
            "methodsZh": ["冷阴极放电管感光干版透视摄影", "上臂气袖阻断动脉水银测压法", "微安级镀银石英弦磁场偏转光影描记"],
            "objectsEn": ["Crookes-Hittorf X-Ray Glass Tubes", "String-Galvanometer Limb-Lead ECG Rigs", "Inflatable Cuff Mercury Sphygmomanometers"],
            "objectsZh": ["克鲁克斯X射线玻璃放电管", "弦线检流计肢体导联心电装置", "充气袖带水银血压计"],
        },
    ],
    "med_psyc": [
        {
            "maxYear": 1899,
            "topicsEn": [
                "Pinel-Tuke Moral Treatment Unchaining Asylum Patients & Humane Therapeutic Milieu Reform",
                "Kraepelinian Longitudinal Nosology Separating Manic-Depressive Madness from Dementia Praecox",
                "Charcot-Janet Clinical Dissociation Studies & Cortical Aphasia Localization (Broca-Wernicke)",
            ],
            "topicsZh": [
                "皮内尔精神病院解除铁链“道德疗法”改革与人道康复环境建设",
                "克雷佩林纵向病程分类学：区分躁郁症周期预后与早发性痴呆进行性衰退",
                "临床分离转换症状观察与大脑额颞叶失语症病灶功能定位",
            ],
            "methodsEn": ["Multi-Year Longitudinal Case-Card Outcome Tracking", "Post-Mortem Cortical Lesion-Symptom Correlation", "Non-Restraint Occupational Ward Observation"],
            "methodsZh": ["跨年度病案卡纵向预后追踪法", "脑局部病灶解剖与言语障碍对照", "去械具人道病房作业观察法"],
            "objectsEn": ["Longitudinal Asylum Case-History Archives", "Manic-Depressive vs. Chronic Psychosis Cohorts", "Reformed Non-Restraint Psychiatric Wards"],
            "objectsZh": ["精神专科医院纵向病程卡片档案", "周期性情感障碍与慢性精神病患群", "废除铁链约束的康复疗养病区"],
        },
    ],
    "bio_imm": [
        {
            "maxYear": 1899,
            "topicsEn": [
                "Jennerian Cowpox Cross-Protective Variolation & Pasteur Attenuated Rabies/Anthrax Vaccines",
                "Metchnikoff Starfish-Larva Macrophage Phagocytosis vs. Behring-Kitasato Diphtheria Antitoxin Serum",
                "Ehrlich Side-Chain Receptor Lock-and-Key Antibody Specificity & Bordet Heat-Labile Complement Lysis",
            ],
            "topicsZh": [
                "詹纳牛痘交叉免疫预防天花与巴斯德狂犬病、炭疽减毒活疫苗创制",
                "梅契尼科夫吞噬细胞免疫学说与贝林-北里柴三郎白喉抗毒素血清被动免疫疗法",
                "埃尔利希侧链受体锁钥特异结合假说与耐热抗体协同不耐热补体溶菌现象",
            ],
            "methodsEn": ["Serial Passage Attenuation of Pathogenic Strains", "Hyperimmune Equine Antitoxin Serum Titration", "Intravital Microscopic Phagocyte Tracking"],
            "methodsZh": ["病原体连续传代减毒培养法", "免疫马血清抗毒素效价中和滴定", "活体显微吞噬细胞趋化吞噬观察"],
            "objectsEn": ["Cowpox Lymph & Attenuated Anthrax Bacilli", "Diphtheria & Tetanus Equine Antitoxin Sera", "Amoeboid Mesodermal Phagocytic Cells"],
            "objectsZh": ["牛痘苗浆与减毒炭疽狂犬疫苗株", "白喉与破伤风高免抗毒素血清", "中胚层游走吞噬细胞"],
        },
    ],
    "med_ped": [
        {
            "maxYear": 1899,
            "topicsEn": [
                "Tarnier Warm-Air Neonatal Incubators (Couveuses) Cutting Premature Infant Hypothermia Mortality",
                "Credé Silver-Nitrate Prophylaxis Preventing Neonatal Ophthalmia & Pasteurized Clean-Milk Stations",
                "Scurvy-Rickets Nutritional Etiology in Weaned Infants & Diphtheria Intubation Airway Rescue",
            ],
            "topicsZh": [
                "塔尼耶恒温早产儿暖箱（育婴箱）大幅降低新生儿低体温死亡率",
                "克雷德硝酸银滴眼预防新生儿淋菌性眼炎与巴氏消毒母乳代乳站卫生干预",
                "婴幼儿坏血病与佝偻病营养缺乏病因辨识及白喉喉阻塞插管急救术",
            ],
            "methodsEn": ["Thermosiphon Double-Walled Incubator Warming", "Daily Neonatal Weight-Gain Growth Charting", "Prophylactic Antiseptic Conjunctival Instillation"],
            "methodsZh": ["双层热水循环恒温育婴箱控温", "新生儿每日体重生长曲线监测", "分娩即刻预防性消毒滴眼法"],
            "objectsEn": ["Premature Low-Birth-Weight Neonates", "Double-Walled Glass-Topped Infant Incubators", "Pasteurized Infant Milk-Depot Rations"],
            "objectsZh": ["低出生体重早产新生儿群体", "双层水套玻璃顶恒温育婴暖箱", "巴氏杀菌婴幼儿清洁乳品站"],
        },
    ],
    "chem_phys": [
        {
            "maxYear": 1899,
            "topicsEn": [
                "Faraday Equivalent-Weight Electrolysis Laws, Kohlrausch Ionic Mobility & Arrhenius Electrolytic Dissociation",
                "Gibbs Chemical-Potential Phase Rule (F = C - P + 2), Van ’t Hoff Osmotic Pressure & Le Chatelier Equilibrium",
                "Arrhenius Exponential Activation-Energy Rate Law k = A exp(-Ea/RT) & Ostwald Catalytic Lowering of Barriers",
            ],
            "topicsZh": [
                "法拉第电解当量定律、离子独立移动律与阿伦尼乌斯电离解离学说",
                "吉布斯化学势与多相平衡相律（F = C - P + 2）、范特霍夫渗透压方程与勒夏特列移动原理",
                "阿伦尼乌斯反应速率活化能指数定律与奥斯特瓦尔德催化加速不改平衡定义",
            ],
            "methodsEn": ["Alternating-Current Wheatstone Electrolyte Conductometry", "Beckmann Freezing-Point Depression & Osmometry", "Calorimetric Heat-of-Neutralization Thermochemistry"],
            "methodsZh": ["交流电桥电解质溶液电导率精密测定", "贝克曼凝固点降低与半透膜渗透压计", "中和热与溶解热量热计热化学测定"],
            "objectsEn": ["Dilute Strong & Weak Electrolyte Solutions", "Multi-Component Alloy & Salt-Hydrate Phase Diagrams", "Reversible Daniell & Calomel Galvanic Cells"],
            "objectsZh": ["稀强弱电解质电离溶液体系", "多组分盐水合物与合金相图", "可逆丹尼尔电池与甘汞参比电极"],
        },
    ],
    "chem_inor": [
        {
            "maxYear": 1899,
            "topicsEn": [
                "Mendeleev Periodic Law Predicting Eka-Silicon (Germanium) & Eka-Aluminum (Gallium) Atomic Properties",
                "Werner Octahedral Six-Coordinate Cobalt-Ammine Stereoisomers Overthrowing Linear Chain Formulas",
                "Rayleigh-Ramsay Isolation of Monatomic Inert Noble Gases (Argon, Helium, Neon) Adding Group Zero",
            ],
            "topicsZh": [
                "门捷列夫元素周期律成功预言类铝（镓）、类硅（锗）原子量与氧化物性质",
                "维尔纳配位化学主副价学说与八面体六配位钴氨顺反异构推翻链状结构论",
                "瑞利与拉姆齐从液态空气分馏发现单原子惰性气体家族（氩、氦、氖）增补零族",
            ],
            "methodsEn": ["Molar Electrical-Conductivity Ion-Count Determination", "Fractional Liquefied-Air Distillation & Spark Spectroscopy", "Gravimetric Equivalent-Weight Atomic Mass Assay"],
            "methodsZh": ["摩尔电导率测定配合物离解离子数", "液态空气分馏与火花发射光谱鉴定", "重量分析法精密测定元素原子量"],
            "objectsEn": ["Cis/Trans Cobalt- & Platinum-Ammine Complexes", "Atmospheric Argon & Cleveite Helium Samples", "Periodic Atomic-Volume vs. Atomic-Weight Tables"],
            "objectsZh": ["顺反异构钴氨与铂氨八面体配合物", "大气氩气与矿物氦气单原子气体", "元素原子体积-原子量周期律表"],
        },
    ],
    "earth_oce": [
        {
            "maxYear": 1899,
            "topicsEn": [
                "Franklin-Folger Marine Thermometer Charting of the Warm Gulf Stream Jet for Fast Atlantic Crossings",
                "HMS Challenger Global Expedition: 360 Deep-Sea Piano-Wire Soundings, Manganese Nodules & Radiolarian Ooze",
                "Nansen Fram Transpolar Sea-Ice Drift Demonstrating Wind-Deflected Surface Transport Right of Wind Direction",
            ],
            "topicsZh": [
                "富兰克林与捕鲸船长利用海表温度计测绘墨西哥湾暖流高速主轴航道",
                "“挑战者号”环球海洋科学考察：三百六十站深海测深、锰结核与远洋放射虫软泥发现",
                "南森“前进号”随北极海冰漂流实测揭示风海流向风向右侧偏转现象",
            ],
            "methodsEn": ["Six’s Maximum-Minimum Deep-Sea Reversing Thermometry", "Hemp-Line & Piano-Wire Baillie Sounding-Tube Dredging", "Pack-Ice Frozen-Ship Drift Astronomical Fixing"],
            "methodsZh": ["深海颠倒温度计各水层温盐采样", "钢丝测深锤与深海拖网底质采集", "冰封考察船随冰漂流天文定位观测"],
            "objectsEn": ["Gulf Stream Thermal Boundary Fronts", "Abyssal Mariana-Trench Soundings & Pelagic Oozes", "Arctic Pack-Ice Transpolar Drift Tracks"],
            "objectsZh": ["墨西哥湾流冷暖锋面水团", "大洋深海软泥沉积与锰结核标本", "北冰洋浮冰穿极漂流轨迹"],
        },
    ],
    "earth_hyd": [
        {
            "maxYear": 1899,
            "topicsEn": [
                "Darcy’s Dijon Sand-Column Filtration Law (Q = -KA dh/dl) Founding Quantitative Groundwater Hydraulics",
                "Dupuit-Thiem Steady Radial Well-Drawdown Cones & Mulvaney Rational Peak-Storm Runoff Formula (Q = CiA)",
                "Tyndall Infrared Absorption of Water Vapor & Carbonic Acid Gas Governing Planetary Greenhouse Warmth",
            ],
            "topicsZh": [
                "达西第戎砂柱渗流实验定律（Q = -KA dh/dl）奠定地下水渗流力学定量基石",
                "裘布依-蒂姆抽水井稳定降落漏斗公式与城市暴雨洪峰推理公式（Q = CiA）",
                "丁达尔实测水汽与碳酸气对长波热辐射强烈吸收揭示大气保温物理机制",
            ],
            "methodsEn": ["Vertical Sand-Column Piezometric Head-Loss Measurement", "Radial Observation-Well Pumping Drawdown Fitting", "Ratio-Spectrophotometer Gas-Tube Thermal Absorption"],
            "methodsZh": ["砂柱测压管水头损失渗透系数测定", "观测井群径向水位降深抽水试验", "长管气体热电堆红外吸收光度实验"],
            "objectsEn": ["Confined & Unconfined Alluvial Sand Aquifers", "Municipal Fountain & Artesian Basin Networks", "Atmospheric Water-Vapor & CO2 Absorption Columns"],
            "objectsZh": ["承压与潜水冲积砂层含水层", "自流盆地承压井与城市给水砂滤池", "大气水汽与二氧化碳长波吸收气柱"],
        },
    ],
    "for_ecol": [
        {
            "maxYear": 1899,
            "topicsEn": [
                "Humboldtian Isothermal Elevation Zones Linking Alpine & Latitudinal Plant-Community Physiognomy",
                "Möbius Oyster-Bank Biocenosis (Living Community) & Forbes Microcosm Lake Food-Web Interdependence",
                "Warming Ecological Plant Geography (Hydrophytes, Xerophytes, Halophytes) & Cowles Sand-Dune Succession",
            ],
            "topicsZh": [
                "洪堡等温线与安第斯山垂直植被带谱揭示海拔与纬度植物群落对应规律",
                "莫比乌斯牡蛎礁“生物群落（Biocenosis）”概念与湖泊微宇宙食物网依存关系",
                "瓦尔明植物生态适应型分类（水生、旱生、盐生）与密歇根湖沙丘植物演替序列",
            ],
            "methodsEn": ["Barometric Altitudinal Vegetation Transect Mapping", "Chronosequence Dune-to-Forest Quadrat Surveying", "Benthic Dredge Community Species Censusing"],
            "methodsZh": ["气压测高垂直山体植被样带测绘", "空间代时间沙丘演替样方调查", "浅海牡蛎礁底栖群落物种普查"],
            "objectsEn": ["Andean Altitudinal Cloud-Forest & Páramo Belts", "Lake Michigan Chronosequence Sand Dunes", "Wadden-Sea Oyster-Bed Biocenoses"],
            "objectsZh": ["高山垂直气候植被带谱剖面", "湖滨沙丘至阔叶林演替序列", "浅海牡蛎礁共生生物群落"],
        },
    ],
    "econ_mac": [
        {
            "maxYear": 1899,
            "topicsEn": [
                "Hume’s Price-Specie-Flow Automatic Gold-Standard Adjustment & Cantillon Injection-Path Effects",
                "Bagehot’s Lombard Street Central-Bank Lender-of-Last-Resort Rule During Financial Panics",
                "Wicksell’s Cumulative Inflation Process Driven by Divergence of Market vs. Natural Interest Rates",
            ],
            "topicsZh": [
                "休谟“价格-铸币流动机制”国际金本位自动均衡论与坎蒂隆货币注入路径非中性效应",
                "白芝浩《伦巴第街》金融恐慌期央行“最后贷款人”敞开贴现救市铁律",
                "维克赛尔自然利率与市场货币利率背离引发的物价累积波动过程理论",
            ],
            "methodsEn": ["Specie-Bullion Trade-Balance Arbitrage Deduction", "Bank-of-England Reserve & Discount-Rate Panic Chronicles", "Price-Index Purchasing-Power Chain Construction"],
            "methodsZh": ["金银铸币跨境套利均衡逻辑推演", "英格兰银行贴现率与准备金危机实证编年", "批发物价指数编制与货币购买力测算"],
            "objectsEn": ["Gold-Standard Bullion & Bill-of-Exchange Markets", "London Money-Market Overend-Gurney & Baring Panics", "19th-Century Wholesale Commodity Price Series"],
            "objectsZh": ["国际金本位金银硬币与汇票市场", "伦敦贴现市场银行挤兑恐慌案例", "十九世纪大宗商品批发物价长序列"],
        },
    ],
    "econ_int": [
        {
            "maxYear": 1899,
            "topicsEn": [
                "Ricardian Comparative Advantage (English Cloth vs. Portuguese Wine) Proving Mutual Gains Without Absolute Edge",
                "Mill’s Reciprocal Demand Equations Pinning Terms of Trade Inside Comparative-Cost Ratios",
                "List’s National-System Infant-Industry Tariff Stage Theory vs. Cobden-Chevalier Free-Trade Networks",
            ],
            "topicsZh": [
                "李嘉图比较优势原理（英国毛呢与葡萄牙葡萄酒）：无绝对优势亦可实现双赢国际分工",
                "约翰·穆勒相互需求方程确定两国比较成本区间内的实际贸易条件比率",
                "李斯特幼稚产业阶段性关税保护国民体系与科布登-谢瓦利埃最惠国自由贸易条约网",
            ],
            "methodsEn": ["Two-Country Two-Good Unit-Labor-Cost Matrix Analysis", "Reciprocal Offer-Curve Terms-of-Trade Geometry", "Customs-House Bilateral Tariff & Export Volume Audits"],
            "methodsZh": ["两国两商品单位劳动投入比较矩阵推演", "相互需求提供曲线贸易条件几何分析", "海关进出口税率与贸易货值统计比对"],
            "objectsEn": ["Corn-Laws Grain Tariffs & Textile Export Flows", "Most-Favored-Nation Bilateral Commercial Treaties", "Bilateral Unit-Labor Productivity Schedules"],
            "objectsZh": ["《谷物法》关税废除前后英欧贸易流", "双边最惠国通商关税条约网络", "跨国工农业相对劳动生产率表"],
        },
    ],
    "econ_urb": [
        {
            "maxYear": 1899,
            "topicsEn": [
                "Von Thünen’s Isolated-State Concentric Land-Use Rings Governed by Perishability & Wagon Transport Costs",
                "Marshallian Industrial-District External Economies: Skilled-Labor Pooling, Supplier Links & Idea Spillovers",
                "Henry George’s Single-Tax Capture of Unimproved Urban Land-Value Rents & Weber Industrial Location Triangles",
            ],
            "topicsZh": [
                "杜能《孤立国》同心圆农业区位圈层模型：运费梯度与易腐性决定地租竞价曲线",
                "马歇尔产业区外部经济三要素：专业劳动力蓄水池、中间投入共享与技术耳濡目染溢出",
                "亨利·乔治城市土地自然增值“单一税”理论与工业原料-市场运费最小区位三角",
            ],
            "methodsEn": ["Distance-Decay Transport-Cost Bid-Rent Calculus", "Estate Grain-Wagon Cost & Yield Ledger Accounting", "Industrial-District Agglomeration Case Comparison"],
            "methodsZh": ["距离衰减马车运费与地租竞价微积分", "庄园谷物马车运距成本账簿实算", "专业化产业集聚区外部规模经济比较"],
            "objectsEn": ["Concentric Dairy, Forest, Grain & Grazing Rings", "Lancashire Cotton & Sheffield Cutlery Districts", "Rapidly Urbanizing Railway-Hub Land Parcels"],
            "objectsZh": ["城市外围鲜奶林木谷物畜牧同心圈", "兰开夏纺织与谢菲尔德刀具产业集聚区", "铁路枢纽推动的近代大都市地租曲线"],
        },
    ],
    "dem_geo": [
        {
            "maxYear": 1899,
            "topicsEn": [
                "Graunt & Halley Mortality Life Tables Computing Age-Specific Survival & Annuity Present Values",
                "Malthusian Geometric Population Pressure vs. Preventive/Positive Checks & Quetelet Social-Physics Averages",
                "Ravenstein’s Seven Empirical Laws of Rural-to-Urban Stepwise Migration & Distance Decay",
            ],
            "topicsZh": [
                "格兰特与哈雷死亡率生命表：从伦敦丧葬周报推算分年龄存活率与终身年金现值",
                "马尔萨斯人口几何级数增长与生活资料算术级数约束论及凯特勒“平均人”社会统计学",
                "拉文斯坦人口迁移七大经验定律：短距阶梯式城乡迁移、反向流与女性短距迁移优势",
            ],
            "methodsEn": ["Bills-of-Mortality Radix Life-Table Decrement Calculus", "Birthplace-by-Residence Decennial Census Matrix Flows", "Parish Baptism-Marriage-Burial Register Aggregation"],
            "methodsZh": ["死亡周报年龄别存活率生命表递减推算", "人口普查出生地-现住地跨郡迁移矩阵分析", "教区洗礼婚丧登记册长期人口序列汇总"],
            "objectsEn": ["London Bills of Mortality & Breslau Age Registers", "19th-Century UK & European Decennial Censuses", "Industrializing Rural-to-Town Migration Streams"],
            "objectsZh": ["伦敦死亡周报与布雷斯劳分龄户籍册", "十九世纪近代国家十年期人口普查表", "工业化浪潮下的乡村向工商业城镇迁移流"],
        },
    ],
    "crim_pen": [
        {
            "maxYear": 1899,
            "topicsEn": [
                "Beccaria’s Proportional Deterrence Principle: Certainty and Swiftness of Punishment Outweigh Brutality",
                "John Howard’s Sanitary Penitentiary Inspections & Bentham’s Circular Inspection-House (Panopticon) Design",
                "Guerry & Quetelet Moral-Statistics Cartography Revealing Seasonal & Regional Stability of Crime Rates",
            ],
            "topicsZh": [
                "贝卡里亚罪刑法定与罪刑相称论：刑罚的确定性与及时性远比残酷性更具威慑力",
                "约翰·霍华德欧洲监狱卫生实录调查与边沁环形全景敞视教养院建筑设计",
                "盖里与凯特勒“道德统计学”犯罪地图：揭示犯罪率跨年份跨区域的社会规律稳定性",
            ],
            "methodsEn": ["Shaded Choropleth Judicial-Statistics Cartography", "Proportional Utility-Deterrence Penalty Calculus", "On-Site Gaol Typhus, Diet & Solitary-Cell Audits"],
            "methodsZh": ["司法审判统计分级设色专题地图绘制", "威慑边际效用与罪刑阶梯比例推演", "监狱斑疹伤寒卫生、膳食与分房监禁实地勘查"],
            "objectsEn": ["French Ministry of Justice Compte Général Crime Maps", "18th-19th Century European Gaols & Penitentiaries", "Capital-Punishment & Torture Abolition Charters"],
            "objectsZh": ["法国司法部全国犯罪与文化程度分布图", "十八至十九世纪欧洲监狱与改良教养院", "废除酷刑与削减死刑的近代刑法改革草案"],
        },
    ],
    "comm_jour": [
        {
            "maxYear": 1899,
            "topicsEn": [
                "Milton’s Unlicensed Printing Plea (Areopagitica), 17th-Century Corantos & Coffeehouse Periodical Publics",
                "Steam-Driven Rotary Penny-Press Mass Dailies Shifting Newspaper Finance from Party Subsidy to Circulation",
                "Associated-Press Telegraph Wire Compression Fostering Inverted-Pyramid Lead Writing & Fact Objectivity",
            ],
            "topicsZh": [
                "弥尔顿《论出版自由》废除书报事前审查辩词、早期定期新闻纸与咖啡馆公共议政空间",
                "蒸汽轮转印报机与“便士报”大众化革命：报业经济从政党津贴转向大众发行与商业广告",
                "电报通讯社按字计费催生的“倒金字塔”核心事实导语写作规范与超党派客观报道伦理",
            ],
            "methodsEn": ["Historical Censorship-Licensing & Stamp-Tax Audit", "Telegraph Wire-Dispatch Lead-Paragraph Comparison", "Coffeehouse & Salon Periodical Readership Tracing"],
            "methodsZh": ["书报审查特许令与知识印花税档案考证", "电报通讯稿导语压缩结构文本比对", "咖啡馆与沙龙定期报刊订阅流通网追踪"],
            "objectsEn": ["17th-18th Century Coffeehouse Gazettes & Pamphlets", "Steam-Cylinder Penny-Press Metropolitan Dailies", "Transcontinental Telegraph Wire-Service Dispatches"],
            "objectsZh": ["十七至十八世纪咖啡馆政论小册与公报", "蒸汽轮转机印行的都市大众便士日报", "跨洲电报通讯社拍发的倒金字塔新闻电讯"],
        },
    ],
    "hist_sci": [
        {
            "maxYear": 1899,
            "topicsEn": [
                "Whewell’s History & Philosophy of the Inductive Sciences: Coining 'Scientist' and 'Consilience of Inductions'",
                "Mach’s Historical-Critical Mechanics Exposing Hidden Metaphysical Assumptions in Absolute Space and Time",
                "Condorcet-Comte Three-Stage Historical Classification of Sciences & Ruan Yuan’s Biographies of Astronomers (Chouren Zhuan)",
            ],
            "topicsZh": [
                "惠威尔《归纳科学的历史与哲学》：首创“科学家（Scientist）”一词并提出独立证据汇合判据（Consilience）",
                "马赫《力学史评》：以历史批判法剖析牛顿绝对时空观中的经验基础与形而上学预设",
                "阮元《畴人传》汇考古今中外历算名家源流与实证主义科学学科历史演进谱系",
            ],
            "methodsEn": ["Historical Reconstruction of Primary Astronomical & Mechanics Texts", "Consilience Convergence Audit Across Independent Phenomena", "Comparative East-West Calendrical & Mathematical Biography"],
            "methodsZh": ["天文学与力学原始文献历史批判重构", "跨独立现象归纳证据汇合度检验", "中西历算学家传记与算术源流比勘"],
            "objectsEn": ["Keplerian, Galilean & Newtonian Mechanics Manuscripts", "46-Juan Chouren Zhuan Calendrical Biographies", "Royal Society & Paris Académie Eloges Historiques"],
            "objectsZh": ["开普勒、伽利略与牛顿力学原典手稿", "《畴人传》四十六卷古今中西历算家传略", "皇家学会与巴黎科学院院士科学史评传"],
        },
    ],
    "film_med": [
        {
            "maxYear": 1899,
            "topicsEn": [
                "Niépce-Daguerre Silver-Iodide Mirror Plates & Talbot Negative-Positive Calotype Paper Multiples",
                "Muybridge Multi-Camera Trip-Wire Equine Chronophotography & Marey Single-Plate Photographic Gun",
                "Lumière Cinématographe Claw-Intermittent 16-fps Projection & Persistence-of-Vision Phenakistiscopes",
            ],
            "topicsZh": [
                "达盖尔碘化银铜板镜面显影术与塔尔博特卡罗式“负片-正片”纸基可复制摄影体系",
                "迈布里奇多相机绊线骏马腾空连续摄影实证与马雷单底片频闪“摄影枪”运动轨迹分解",
                "卢米埃尔抓片爪间歇输片摄放一体电影机与视觉暂留费纳奇镜动画圆盘",
            ],
            "methodsEn": ["Mercury-Vapor Latent-Image Silver Amalgamation", "Electromagnetic Trip-Wire Millisecond Shutter Sequencing", "Maltese-Cross & Claw Intermittent Perforated-Film Transport"],
            "methodsZh": ["汞蒸气潜影显影与硫代硫酸钠定影术", "电磁绊线毫秒级快门序列高速抓拍", "抓片爪间歇停顿输片与旋转遮光器同步投影"],
            "objectsEn": ["Silvered Copper Daguerreotypes & Calotype Negatives", "24-Camera Galloping-Horse Chronophotograph Grids", "Hand-Cranked 35mm Cinématographe Actualités"],
            "objectsZh": ["镀银铜板达盖尔相片与卡罗式纸基负片", "二十四机阵列奔马四蹄腾空连续相片", "手摇35毫米卢米埃尔纪实短片胶片"],
        },
    ],
    "bio_cell": [
        {
            "maxYear": 1899,
            "topicsEn": [
                "Hooke’s Microscopic Cork Cellulae & Schleiden-Schwann Unified Plant-Animal Nucleated Cell Theory",
                "Virchow’s Cellular Pathology Axiom (Omnis Cellula e Cellula) Refuting Spontaneous Blastema Formation",
                "Flemming’s Aniline-Stained Chromatin Mitotic Thread Splitting & Roux-Driesch Blastomere Cleavage Trials",
            ],
            "topicsZh": [
                "胡克软木塞蜂窝“细胞”显微发现与施莱登-施旺动植物统一有核细胞学说",
                "微耳和《细胞病理学》“一切细胞皆源于既有细胞”公理证伪无结构胚基自然发生论",
                "弗莱明苯胺染色质有丝分裂纵裂观察与海胆卵裂球分离调整发育实验",
            ],
            "methodsEn": ["Oil-Immersion Apochromatic Microscopy & Aniline Chromatin Staining", "Blastomere Hot-Needle Ablation & Calcium-Free Separation", "Microtome Paraffin Serial Tissue Sectioning"],
            "methodsZh": ["油浸消色差物镜与苯胺染料染色质显色", "早期卵裂球分离与受精卵显微操作", "石蜡包埋旋转切片机连续组织切片"],
            "objectsEn": ["Salamander & Sea-Urchin Mitotic Blastomeres", "Cork, Orchid & Cartilage Nucleated Tissue Sections", "Meiotic Germ-Cell Polar-Body Divisions"],
            "objectsZh": ["蝾螈与海胆受精卵有丝分裂卵裂球", "软木、兰花与软骨有核细胞连续切片", "生殖细胞减数分裂极体形成标本"],
        },
    ],
    "bio_micr": [
        {
            "maxYear": 1899,
            "topicsEn": [
                "Leeuwenhoek Single-Lens Rainwater 'Animalcules' & Pasteur Swan-Neck Flask Refutation of Spontaneous Generation",
                "Koch’s Four Pure-Culture Postulates on Solid Agar-Gelatin Plates Isolating Anthrax, TB & Cholera Bacilli",
                "Gram Crystal-Violet Differential Cell-Wall Staining, Winogradsky Chemolithotrophy & Tobacco-Mosaic Filterable Agents",
            ],
            "topicsZh": [
                "列文虎克单透镜显微镜雨水“微动物”发现与巴斯德曲颈瓶无菌肉汤实验彻底证伪自然发生说",
                "科赫琼脂固体平板纯培养四项病原学法则与炭疽杆菌、结核分枝杆菌、霍乱弧菌分离",
                "革兰氏结晶紫细菌细胞壁鉴别染色、维诺格拉茨基化能自养硝化菌与烟草花叶可滤过病原发现",
            ],
            "methodsEn": ["Swan-Neck Dust-Trapping Sterile Broth Incubation", "Agar-Filled Petri-Dish Streak Pure-Colony Isolation", "Chamberland Unglazed-Porcelain Candle Filtration"],
            "methodsZh": ["曲颈烧瓶尘埃沉降无菌肉汤培养对照", "琼脂培养皿划线单菌落纯种分离术", "素烧瓷烛滤器除菌滤液感染试验"],
            "objectsEn": ["Pure Bacillus anthracis & Vibrio cholerae Colonies", "Sulfur- & Nitrogen-Oxidizing Winogradsky Columns", "Single-Lens Biconvex Brass Microscope Mounts"],
            "objectsZh": ["炭疽杆菌与霍乱弧菌琼脂纯培养菌落", "硫细菌与硝化菌微生态富集柱", "高倍率单透镜黄铜手持显微镜"],
        },
    ],
    "math_comb": [
        {
            "maxYear": 1899,
            "topicsEn": [
                "Eulerian Walk Vertex-Degree Parity Solving the Seven Bridges of Königsberg Without Metric Lengths",
                "Euler’s Convex Polyhedral Invariant (V - E + F = 2), Kirkman Schoolgirl Designs & Hamiltonian Icosahedral Cycles",
                "Cayley’s n^(n-2) Labeled-Tree Enumeration Formula & Kempe-Heawood Planar Map-Coloring Reducibility",
            ],
            "topicsZh": [
                "欧拉仅凭顶点奇偶度数不变量解决哥尼斯堡七桥一笔画难题开创位置几何与图论",
                "凸多面体顶棱面欧拉示性数恒等式（V - E + F = 2）、柯克曼区组设计与正二十面体哈密顿回路",
                "凯莱标号树计数公式 n^(n-2) 与平面地图四色/五色肯普链归约着色理论",
            ],
            "methodsEn": ["Vertex-Degree Parity Handshaking Invariants", "Planar Dual-Graph Contraction & Kempe-Chain Swaps", "Generating-Function Partition & Tree Enumeration"],
            "methodsZh": ["顶点度数奇偶握手守恒判据", "平面对偶图收缩与肯普双色链交换", "母函数分拆与标号树双射计数法"],
            "objectsEn": ["Seven-Bridge Multigraphs & Icosahedral Skeletons", "Planar Map Triangulations & Eulerian Polyhedra", "Labeled Rooted Trees & Steiner Triple Systems"],
            "objectsZh": ["七桥多重图与正多面体棱骨架", "平面地图三角剖分对偶图", "标号生成树与斯坦纳三元区组系"],
        },
    ],
}


def main() -> None:
    disc_defs = []
    lex_map: dict[str, list[dict]] = {}
    anc_v: dict[str, str] = {}
    med_v: dict[str, str] = {}
    ren_v: dict[str, str] = {}
    mid_v: dict[str, str] = {}

    for d in b90.NEW_DISCIPLINES:
        did = d["id"]
        disc_defs.append({
            "id": did,
            "code": d["code"],
            "category": d["category"],
            "nameEn": d["nameEn"],
            "nameZh": d["nameZh"],
            "minYear": d["minYear"],
            "figures": d["figures"],
            "venuesByEra": d["venuesByEra"],
            "topicsEn": [s.strip() for s in d["topicsEn"]],
            "topicsZh": [s.strip() for s in d["topicsZh"]],
            "methodsEn": [s.strip() for s in d["methodsEn"]],
            "methodsZh": [s.strip() for s in d["methodsZh"]],
            "objectsEn": [s.strip() for s in d["objectsEn"]],
            "objectsZh": [s.strip() for s in d["objectsZh"]],
            "axisBias": d["axisBias"],
        })

        merged_strata = []
        for es in EARLY_STRATA.get(did, []):
            merged_strata.append({
                "maxYear": es["maxYear"],
                "topicsEn": [s.strip() for s in es["topicsEn"]],
                "topicsZh": [s.strip() for s in es["topicsZh"]],
                "methodsEn": [s.strip() for s in es["methodsEn"]],
                "methodsZh": [s.strip() for s in es["methodsZh"]],
                "objectsEn": [s.strip() for s in es["objectsEn"]],
                "objectsZh": [s.strip() for s in es["objectsZh"]],
            })
        for st in d.get("strata", []):
            merged_strata.append({
                "maxYear": st["maxYear"],
                "topicsEn": [s.strip() for s in st["topicsEn"]],
                "topicsZh": [s.strip() for s in st["topicsZh"]],
                "methodsEn": [s.strip() for s in st["methodsEn"]],
                "methodsZh": [s.strip() for s in st["methodsZh"]],
                "objectsEn": [s.strip() for s in st["objectsEn"]],
                "objectsZh": [s.strip() for s in st["objectsZh"]],
            })
        merged_strata.sort(key=lambda x: x["maxYear"])
        for i in range(1, len(merged_strata)):
            assert merged_strata[i]["maxYear"] > merged_strata[i - 1]["maxYear"], f"Duplicate/unsorted maxYear in {did}"
        for st in merged_strata:
            assert len(st["topicsEn"]) == len(st["topicsZh"]) >= 3, f"strata topics {did}"
            assert len(st["methodsEn"]) == len(st["methodsZh"]) >= 3, f"strata methods {did}"
            assert len(st["objectsEn"]) == len(st["objectsZh"]) >= 3, f"strata objects {did}"
        if merged_strata:
            lex_map[did] = merged_strata

        if "ancientVenue" in d:
            anc_v[did] = d["ancientVenue"]
        if "medievalVenue" in d:
            med_v[did] = d["medievalVenue"]
        if "renaissanceVenue" in d:
            ren_v[did] = d["renaissanceVenue"]
        if "mid20cVenue" in d:
            mid_v[did] = d["mid20cVenue"]

    lex_ts = (
        "// Auto-compiled era-stratified historical lexicons & archival venues for all 60 expanded disciplines\n"
        "import type { EraLexiconPool } from './proceduralEraLexicon.ts';\n\n"
        f"export const EXPANDED_ERA_LEXICON: Readonly<Record<string, readonly EraLexiconPool[]>> = {json.dumps(lex_map, ensure_ascii=False, indent=2)};\n\n"
        f"export const EXPANDED_ANCIENT_VENUES: Readonly<Record<string, string>> = {json.dumps(anc_v, ensure_ascii=False, indent=2)};\n\n"
        f"export const EXPANDED_MEDIEVAL_VENUES: Readonly<Record<string, string>> = {json.dumps(med_v, ensure_ascii=False, indent=2)};\n\n"
        f"export const EXPANDED_RENAISSANCE_VENUES: Readonly<Record<string, string>> = {json.dumps(ren_v, ensure_ascii=False, indent=2)};\n\n"
        f"export const EXPANDED_MID20C_VENUES: Readonly<Record<string, string>> = {json.dumps(mid_v, ensure_ascii=False, indent=2)};\n"
    )
    (ROOT / "src" / "data" / "proceduralEraLexiconExpansion.ts").write_text(lex_ts, encoding="utf-8")
    total_pools = sum(len(v) for v in lex_map.values())
    print(f"Refined EXPANDED_ERA_LEXICON across {len(lex_map)} fields -> {total_pools} total historical strata!")


if __name__ == "__main__":
    main()
