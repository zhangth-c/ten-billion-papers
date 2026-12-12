// Auto-compiled 60 expanded disciplines bringing total fields to 90 across 8 branches
import type { DisciplineDef } from './types.ts';

export const EXPANDED_DISCIPLINES: readonly DisciplineDef[] = [
  {
    "id": "cs_sec",
    "code": "cs.CR",
    "category": "AI & Computing",
    "nameEn": "Cybersecurity, Cryptography & Privacy Engineering",
    "nameZh": "网络安全、应用密码学与隐私工程",
    "minYear": 1945,
    "maxYear": 2035,
    "figures": [
      "circuitLogic",
      "turingTape",
      "distributedRing"
    ],
    "venuesByEra": {
      "modern": "IEEE S&P / USENIX Security / CRYPTO / CCS",
      "topOral": "IEEE Oakland Distinguished Security Paper"
    },
    "topicsEn": [
      "Fully Homomorphic Encrypted Cloud Inference",
      "Speculative-Execution Microarchitectural Side Channels",
      "Differential Privacy Composition Under Adaptive Queries",
      "Post-Quantum Module-Lattice Key Encapsulation"
    ],
    "topicsZh": [
      "全同态加密密态云端推理协议",
      "处理器乱序投机执行微架构侧信道攻击",
      "自适应查询下的差分隐私预算组合上界",
      "抗量子模格密钥封装体制与形式化安全归约"
    ],
    "methodsEn": [
      "Symbolic Tamarin Protocol Verification",
      "Coverage-Guided Greybox Fuzzing",
      "Rényi Differential Privacy Accounting"
    ],
    "methodsZh": [
      "协议符号模型形式化核验",
      "覆盖率引导灰盒模糊测试",
      "瑞利散度差分隐私累计核算"
    ],
    "objectsEn": [
      "Out-of-Order Superscalar Caches",
      "Zero-Knowledge Rollup Circuits",
      "Multi-Party Threshold Wallets"
    ],
    "objectsZh": [
      "乱序超标量高速缓存",
      "零知识简洁证明电路",
      "多方门限签名密钥库"
    ],
    "axisBias": [
      12,
      18,
      10,
      11,
      14,
      13
    ]
  },
  {
    "id": "cs_hci",
    "code": "cs.HC",
    "category": "AI & Computing",
    "nameEn": "Human-Computer Interaction, Graphics & Spatial UI",
    "nameZh": "人机交互、计算机图形学与空间界面",
    "minYear": 1960,
    "maxYear": 2035,
    "figures": [
      "cnnFeatureMaps",
      "circuitLogic",
      "manifoldTopology"
    ],
    "venuesByEra": {
      "modern": "ACM CHI / SIGGRAPH / UIST",
      "topOral": "SIGGRAPH Technical Papers Award / CHI Best Paper"
    },
    "topicsEn": [
      "Foveated Neural Radiance Transport for Mixed-Reality Headsets",
      "Direct-Manipulation Mixed-Initiative Human-Agent Canvases",
      "Bidirectional Path-Traced Subsurface Scattering Materials",
      "Haptic Force-Feedback Affordances in Spatial Computing"
    ],
    "topicsZh": [
      "混合现实头显注视点神经辐射传输实时渲染",
      "人机混合主动协作画布与直接操纵交互范式",
      "双向路径追踪次表面散射材质全局光照",
      "空间计算触觉力反馈可供性与眼动意图预测"
    ],
    "methodsEn": [
      "Monte-Carlo Importance Resampling (ReSTIR)",
      "Within-Subjects Latin-Square Usability Studies",
      "Differentiable Mesh Subdivision"
    ],
    "methodsZh": [
      "时空蓄水池重要性重采样光线追踪",
      "被试内拉丁方可用性对照实验",
      "可微曲面细分几何造型"
    ],
    "objectsEn": [
      "Waveguide Optical See-Through Displays",
      "Physically Based BRDF Shaders",
      "Collaborative Mixed-Initiative Editors"
    ],
    "objectsZh": [
      "光波导透视增强现实显示系统",
      "基于物理的双向反射分布材质",
      "多模态协同创作界面"
    ],
    "axisBias": [
      12,
      8,
      12,
      17,
      13,
      15
    ]
  },
  {
    "id": "cs_se",
    "code": "cs.SE",
    "category": "AI & Computing",
    "nameEn": "Software Engineering, Programming Languages & Verification",
    "nameZh": "软件工程、程序语言理论与形式化验证",
    "minYear": 1954,
    "maxYear": 2035,
    "figures": [
      "syntaxParseTree",
      "circuitLogic",
      "turingTape"
    ],
    "venuesByEra": {
      "modern": "POPL / PLDI / ICSE / FSE",
      "topOral": "POPL / ICSE Most Influential Paper"
    },
    "topicsEn": [
      "Ownership & Affine Borrow-Checking Type Soundness",
      "Repository-Level Autonomous Patch Synthesis & Localization",
      "Separation-Logic Machine-Checked Distributed File Systems",
      "Algebraic Effect Handlers & Gradual Dependent Type Inference"
    ],
    "topicsZh": [
      "所有权与仿射借用检查无垃圾回收内存安全类型完备性",
      "仓库级跨文件自主缺陷定位与语义补丁合成验证",
      "基于分离逻辑机器核验的防崩溃并发文件系统",
      "代数效应处理器与渐进依值类型双向推断"
    ],
    "methodsEn": [
      "Interactive Coq/Lean Proof Assistants",
      "Concolic Path-Constraint Solving (SMT)",
      "Abstract Interpretation Fixpoint Widening"
    ],
    "methodsZh": [
      "交互式定理证明器机械化验证",
      "混合符号执行可满足性模理论求解",
      "抽象解释不动点拓宽静态分析"
    ],
    "objectsEn": [
      "Memory-Safe Systems Kernels",
      "Million-Line Monorepo Dependency Graphs",
      "WebAssembly Sandboxed Bytecode"
    ],
    "objectsZh": [
      "内存安全系统级内核代码",
      "百万行级单仓依赖调用图",
      "沙箱化中间字节码虚拟机"
    ],
    "axisBias": [
      10,
      19,
      11,
      16,
      13,
      9
    ]
  },
  {
    "id": "cs_ir",
    "code": "cs.IR",
    "category": "AI & Computing",
    "nameEn": "Information Retrieval, Web Search & Recommender Systems",
    "nameZh": "信息检索、搜索引擎与推荐系统",
    "minYear": 1958,
    "maxYear": 2035,
    "figures": [
      "distributedRing",
      "scalingCurve",
      "neuralMesh"
    ],
    "venuesByEra": {
      "modern": "SIGIR / WWW / WSDM / KDD",
      "topOral": "SIGIR Test of Time / Seoul WWW Best Paper"
    },
    "topicsEn": [
      "Dense Dual-Encoder Contrastive Passage Retrieval",
      "Generative Semantic-ID Tokenization for Recommender Ranking",
      "Counterfactual Inverse-Propensity Unbiased Learning to Rank",
      "Retrieval-Augmented Grounding over Dynamic Knowledge Graphs"
    ],
    "topicsZh": [
      "稠密双编码器对比学习大规模段落语义检索",
      "生成式语义标识分词与端到端序列推荐排序",
      "反事实逆倾向加权消除曝光位置偏差学习排序",
      "面向动态知识图谱的检索增强事实锚定生成"
    ],
    "methodsEn": [
      "Hierarchical Navigable Small-World (HNSW) ANN",
      "Doubly Robust Click-Bias Debiasing",
      "Late-Interaction MaxSim Token Scoring"
    ],
    "methodsZh": [
      "分层可导航小世界图近似最近邻检索",
      "双重稳健点击位置去偏估计",
      "延迟交互细粒度词元相似度匹配"
    ],
    "objectsEn": [
      "Billion-Scale Vector Indices",
      "Implicit User-Item Interaction Streams",
      "Multi-Hop Entity Knowledge Graphs"
    ],
    "objectsZh": [
      "十亿级高维向量索引库",
      "隐式用户交互点击流日志",
      "多跳实体关系知识图谱"
    ],
    "axisBias": [
      10,
      11,
      18,
      11,
      16,
      12
    ]
  },
  {
    "id": "cs_bio",
    "code": "cs.CE",
    "category": "AI & Computing",
    "nameEn": "Bioinformatics, Computational Genomics & Systems Biology",
    "nameZh": "生物信息学、计算基因组学与系统生物学",
    "minYear": 1970,
    "maxYear": 2035,
    "figures": [
      "doubleHelix",
      "proteinFold",
      "scalingCurve"
    ],
    "venuesByEra": {
      "modern": "Bioinformatics / Genome Research / Nature Methods / RECOMB",
      "topOral": "Nature Methods / ISMB Best Paper"
    },
    "topicsEn": [
      "Pangenome Variation Graphs & Telomere-to-Telomere Haplotype Phasing",
      "Optimal-Transport Trajectory Inference in Single-Cell Multi-Omics",
      "Foundation Language Models over Evolutionary Protein Sequences",
      "Spatial Transcriptomic Cell-Cell Communication Graph Deconvolution"
    ],
    "topicsZh": [
      "泛基因组变异图构建与端粒到端粒单倍型完整分相",
      "单细胞多组学发育分化轨迹最优传输推断",
      "跨物种演化蛋白质序列基础语言模型零样本适应度预测",
      "空间转录组微环境细胞间通讯图网络解卷积"
    ],
    "methodsEn": [
      "Burrows-Wheeler FM-Index Seed-and-Extend",
      "Variational Autoencoder Batch Integration",
      "Equivariant SE(3) Backbone Diffusion"
    ],
    "methodsZh": [
      "块排序压缩后缀索引比对算法",
      "变分自编码器跨批次流形整合",
      "三维欧氏等变主链扩散生成"
    ],
    "objectsEn": [
      "Long-Read Nanopore Genome Assemblies",
      "Million-Cell Transcriptomic Atlases",
      "Metagenomic Environmental Contigs"
    ],
    "objectsZh": [
      "长读长纳米孔全基因组组装",
      "百万级单细胞转录组图谱",
      "宏基因组环境微生物重叠群"
    ],
    "axisBias": [
      12,
      14,
      18,
      11,
      16,
      10
    ]
  },
  {
    "id": "math_opt",
    "code": "math.OC",
    "category": "Math & Physics",
    "nameEn": "Optimization, Operations Research & Optimal Control",
    "nameZh": "最优化理论、运筹学与最优控制",
    "minYear": 1939,
    "maxYear": 2035,
    "figures": [
      "scalingCurve",
      "euclideanProof",
      "manifoldTopology"
    ],
    "venuesByEra": {
      "modern": "Mathematical Programming / Operations Research / SIAM J. Optim.",
      "topOral": "Dantzig & Von Neumann Theory Prize Lecture"
    },
    "topicsEn": [
      "Nesterov Accelerated First-Order Momentum & Proximal Splitting",
      "Semidefinite Sums-of-Squares Relaxations for Nonconvex Polynomials",
      "Distributionally Robust Wasserstein Optimization Under Ambiguity",
      "Pontryagin Mean-Field Optimal Control in High-Dimensional PDEs"
    ],
    "topicsZh": [
      "加速一阶动量梯度法最优收敛下界与近端算子分裂",
      "非凸多项式规划平方和半正定松弛层次收敛理论",
      "瓦瑟斯坦球分布鲁棒优化与最坏分布对偶重构",
      "高维偏微分约束下的平均场庞特里亚金最优控制原理"
    ],
    "methodsEn": [
      "Interior-Point Self-Concordant Barrier Paths",
      "ADMM Augmented Lagrangian Decomposition",
      "Cutting-Plane Branch-and-Price"
    ],
    "methodsZh": [
      "自和谐障碍函数内点中心路径法",
      "交替方向乘子增广拉格朗日分解",
      "割平面分支定价整数规划"
    ],
    "objectsEn": [
      "Polyhedral Linear & Integer Cones",
      "Nonconvex Saddle-Point Landscapes",
      "Multi-Echelon Stochastic Networks"
    ],
    "objectsZh": [
      "多面体凸锥与混合整数可行域",
      "高维非凸鞍点损失流形",
      "多级随机网络流与调度系统"
    ],
    "axisBias": [
      11,
      19,
      10,
      15,
      15,
      7
    ]
  },
  {
    "id": "math_dyn",
    "code": "math.DS",
    "category": "Math & Physics",
    "nameEn": "Dynamical Systems, Chaos, PDEs & Fluid Mechanics",
    "nameZh": "动力系统、混沌分形、偏微分方程与流体力学",
    "minYear": 1730,
    "maxYear": 2035,
    "figures": [
      "manifoldTopology",
      "climateSpiral",
      "quantumWave"
    ],
    "venuesByEra": {
      "earlyModern": "Mécanique Analytique / Acta Mathematica",
      "modern": "Comm. Pure Appl. Math. / J. Fluid Mechanics / Inventiones",
      "topOral": "CPAM / Clay & Fields PDE Monograph"
    },
    "topicsEn": [
      "Finite-Time Singularity Blow-Up Scenarios in 3D Euler & Navier-Stokes",
      "KAM Quasi-Periodic Torus Persistence in Nearly Integrable Hamiltonians",
      "Kolmogorov-Obukhov Multifractal Intermittency in High-Reynolds Turbulence",
      "Landau Damping Regularity in Nonlinear Vlasov-Poisson Plasmas"
    ],
    "topicsZh": [
      "三维不可压缩欧拉与纳维-斯托克斯方程有限时间奇点爆破机制",
      "近可积哈密顿系统准周期不变环面存续 KAM 定理",
      "高雷诺数充分发展湍流能谱标度律与多标度间歇性级串",
      "非线性弗拉索夫等离子体方程朗道阻尼整体正则性证明"
    ],
    "methodsEn": [
      "Littlewood-Paley Microlocal Paraproducts",
      "Lyapunov Exponent & Smale Horseshoe Symbolic Coding",
      "Direct Numerical Spectral DNS"
    ],
    "methodsZh": [
      "微局部分析二进频率分解估计",
      "李雅普诺夫指数与马蹄映射符号动力学",
      "伪谱法全尺度直接数值湍流模拟"
    ],
    "objectsEn": [
      "Incompressible Vortex-Stretching Filaments",
      "Strange Attractors & Homoclinic Tangles",
      "Dispersive Soliton Wave Trains"
    ],
    "objectsZh": [
      "不可压缩涡管拉伸细丝结构",
      "奇异吸引子与同宿横截缠结",
      "色散孤立子非线性波列"
    ],
    "axisBias": [
      13,
      20,
      8,
      15,
      13,
      10
    ]
  },
  {
    "id": "math_comb",
    "code": "math.CO",
    "category": "Math & Physics",
    "nameEn": "Combinatorics, Graph Theory & Discrete Geometry",
    "nameZh": "组合数学、图论与离散几何",
    "minYear": 1736,
    "maxYear": 2035,
    "figures": [
      "complexityGraph",
      "euclideanProof",
      "distributedRing"
    ],
    "venuesByEra": {
      "earlyModern": "Commentarii Academiae Petropolitanae (Königsberg Memoir)",
      "modern": "Combinatorica / J. Combinatorial Theory / Annals of Math.",
      "topOral": "Abel & Fulkerson Discrete Math Lecture"
    },
    "topicsEn": [
      "Szemerédi Regularity Lemmas & Arithmetic Progressions in Dense Sets",
      "Sphere-Packing Optimality in 8 and 24 Dimensions via Modular Forms",
      "Robertson-Seymour Graph Minors & Excluded-Treewidth Structural Theorems",
      "Polynomial-Method Incidence Bounds in Finite-Field Kakeya Problems"
    ],
    "topicsZh": [
      "稠密图塞梅雷迪正则引理与素数集中任意长等差数列存在性",
      "八维与二十四维欧氏空间最密球堆积模形式最优性证明",
      "图子式良拟序罗伯逊-西摩结构定理与树宽排除刻画",
      "有限域挂谷集与点线关联计数上界的多项式代数方法"
    ],
    "methodsEn": [
      "Erdős Probabilistic Second-Moment Method",
      "Cohn-Elkies Poisson Summation Linear Bounds",
      "Spectral Expander Cheeger Inequalities"
    ],
    "methodsZh": [
      "埃尔德什概率法二阶矩存在性证明",
      "泊松求和线性规划傅里叶上界",
      "谱展开图奇格等周不等式"
    ],
    "objectsEn": [
      "Ramanujan Expander Graphs",
      "E8 & Leech Optimal Lattices",
      "Matroid Characteristic Polynomials"
    ],
    "objectsZh": [
      "拉马努金最优谱间隙扩展图",
      "八维与二十四维偶幺模格",
      "拟阵特征多项式对数凹序列"
    ],
    "axisBias": [
      15,
      21,
      1,
      17,
      11,
      10
    ]
  },
  {
    "id": "phys_nuc",
    "code": "nucl-th",
    "category": "Math & Physics",
    "nameEn": "Nuclear Physics, Fission, Fusion & Plasma Confinement",
    "nameZh": "原子核物理、裂变聚变与等离子体约束",
    "minYear": 1896,
    "maxYear": 2035,
    "figures": [
      "feynmanDiagram",
      "singularityCore",
      "quantumWave"
    ],
    "venuesByEra": {
      "modern": "Nuclear Fusion / Physical Review C / PRL",
      "topOral": "PRL Ignition Landmark / IAEA Fusion Plenary"
    },
    "topicsEn": [
      "Burning-Plasma Lawson Ignition (Q > 1) in Inertial Laser Hohlraums",
      "High-Temperature Superconducting Compact Tokamak Pedestal Stability",
      "Neutron-Rich r-Process Kilonova Nucleosynthesis Near Drip Lines",
      "Chiral Effective-Field Three-Nucleon Forces in Heavy Magic Nuclei"
    ],
    "topicsZh": [
      "激光间接驱动黑腔惯性约束聚变燃烧等离子体点火增益突破",
      "高温超导强场紧凑型托卡马克边界台基磁流体稳定性",
      "丰中子滴线核素快中子俘获过程与双中子星千新星核合成",
      "手征有效场论三体核力对重幻数核结合能与中子皮预言"
    ],
    "methodsEn": [
      "Gyrokinetic Turbulence Simulation",
      "Ab-Initio Coupled-Cluster Nuclear Many-Body",
      "Time-of-Flight Radioactive Beam Spectrometry"
    ],
    "methodsZh": [
      "回旋动理学等离子体微观湍流模拟",
      "第一性原理耦合簇核多体计算",
      "放射性束流飞行时间质谱测量"
    ],
    "objectsEn": [
      "Deuterium-Tritium Ignition Capsules",
      "Quasi-Isodynamic Stellarator Coils",
      "Doubly Magic Exotic Isotopes"
    ],
    "objectsZh": [
      "氘氚低温聚变点火靶丸",
      "三维扭曲仿星器磁约束位形",
      "双幻数极端丰中子同位素"
    ],
    "axisBias": [
      12,
      16,
      17,
      10,
      12,
      11
    ]
  },
  {
    "id": "phys_opt",
    "code": "physics.optics",
    "category": "Math & Physics",
    "nameEn": "Photonics, Lasers, Nonlinear Optics & Attosecond Pulses",
    "nameZh": "光子学、激光物理、非线性光学与阿秒脉冲",
    "minYear": 1954,
    "maxYear": 2035,
    "figures": [
      "opticalPrism",
      "quantumWave",
      "circuitLogic"
    ],
    "venuesByEra": {
      "modern": "Nature Photonics / Optica / PRL",
      "topOral": "Nobel Ultrafast Laser Lecture / CLEO Postdeadline"
    },
    "topicsEn": [
      "High-Harmonic Attosecond XUV Pulses Probing Valence Electron Motion",
      "Optical Frequency-Comb Ruler Metrology & Strontium Lattice Atomic Clocks",
      "Chirped-Pulse Petawatt Laser Amplification Without Gain-Medium Damage",
      "Topological Photonic-Crystal Metasurfaces & Soliton Microcombs"
    ],
    "topicsZh": [
      "高次谐波阿秒极紫外光脉冲实时追拍价电子轨道运动",
      "飞秒光学频率梳精密光谱标尺与锶光晶格原子钟跃迁",
      "啁啾脉冲展宽放大拍瓦级超强超短激光无损增益技术",
      "拓扑光子晶体超构表面波前调控与芯片孤子微腔光梳"
    ],
    "methodsEn": [
      "Chirped-Pulse Grating Stretch-Compress",
      "f-2f Self-Referenced Comb Locking",
      "Attosecond Streaking Photoelectron Chronoscopy"
    ],
    "methodsZh": [
      "光栅展宽压缩啁啾脉冲放大术",
      "倍频自参考载波包络相位锁定",
      "阿秒条纹相机光电子能谱测时"
    ],
    "objectsEn": [
      "Silicon-Nitride Whispering-Gallery Microresonators",
      "Optical-Lattice Strontium Ensembles",
      "Sub-Wavelength Dielectric Metasurfaces"
    ],
    "objectsZh": [
      "氮化硅回音壁高Q微腔",
      "光晶格超冷锶原子钟系综",
      "亚波长介电超构光学表面"
    ],
    "axisBias": [
      13,
      16,
      15,
      13,
      13,
      10
    ]
  },
  {
    "id": "phys_soft",
    "code": "cond-mat.soft",
    "category": "Math & Physics",
    "nameEn": "Soft Matter, Polymers, Liquid Crystals & Active Matter",
    "nameZh": "软物质物理、高分子流变、液晶与活性物质",
    "minYear": 1905,
    "maxYear": 2035,
    "figures": [
      "molecularLattice",
      "manifoldTopology",
      "proteinFold"
    ],
    "venuesByEra": {
      "modern": "Soft Matter / PRL / Macromolecules / Nature Physics",
      "topOral": "De Gennes Soft Matter Prize Lecture"
    },
    "topicsEn": [
      "Topological Defect Motility & Flocking Phase Transitions in Active Nematics",
      "Liquid-Liquid Intracellular Biomolecular Condensate Phase Separation",
      "Jamming Rigidity Percolation in Athermal Granular & Colloidal Packings",
      "Shape-Memory Liquid-Crystal Elastomer Actuators & Origami Metamaterials"
    ],
    "topicsZh": [
      "活性向列相物质半整数拓扑缺陷自驱动与集群涌现相变",
      "细胞内无膜细胞器生物大分子液-液相分离凝聚热力学",
      "非热颗粒与胶体稠密堆积阻塞刚性逾渗普适相图",
      "刺激响应液晶弹性体软体致动器与折纸机械超材料"
    ],
    "methodsEn": [
      "Confocal Rheo-Microscopy Particle Tracking",
      "Flory-Huggins & Cahn-Hilliard Spinodal Modeling",
      "Dissipative Particle Hydrodynamics"
    ],
    "methodsZh": [
      "共聚焦显微流变单粒子追踪",
      "弗洛里-哈金斯旋节线相分离建模",
      "耗散粒子流体动力学介观模拟"
    ],
    "objectsEn": [
      "Self-Propelled Active Colloid Swarms",
      "Entangled Polymer Reptation Melts",
      "Cholesteric & Smectic Liquid-Crystal Films"
    ],
    "objectsZh": [
      "自驱动活性胶体微泳集群",
      "缠结高分子蛇行熔体网络",
      "手性胆甾相与近晶相液晶薄膜"
    ],
    "axisBias": [
      12,
      14,
      13,
      13,
      12,
      9
    ]
  },
  {
    "id": "eng_mech",
    "code": "eng.ME",
    "category": "Engineering, Architecture & Design",
    "nameEn": "Mechanical Engineering, Thermodynamics & Turbomachinery",
    "nameZh": "机械工程、热工动力与叶轮机械",
    "minYear": -400,
    "maxYear": 2035,
    "figures": [
      "circuitLogic",
      "opticalPrism",
      "scalingCurve"
    ],
    "venuesByEra": {
      "ancient": "Pneumatica & Mechanica Scroll / Kaogongji Wheelwright Chapters",
      "earlyModern": "Separate Condenser Specification / Inst. Mechanical Engineers",
      "modern": "ASME J. Mechanical Design / Int. J. Heat Mass Transfer",
      "topOral": "ASME Timoshenko & Thurston Lecture"
    },
    "topicsEn": [
      "Topology-Optimized Additive Lattice Heat Exchangers for Supercritical CO2",
      "Triboelectric & Elastohydrodynamic Micro-Textured Bearing Surfaces",
      "Thermoacoustic Instability Suppression in Hydrogen Gas-Turbine Combustors",
      "Compliant Origami Flexure Mechanisms for Sub-Micron Nanopositioning"
    ],
    "topicsZh": [
      "面向超临界二氧化碳布雷顿循环的拓扑优化增材点阵换热器",
      "微织构表面弹流润滑减摩机理与极端工况轴承寿命强化",
      "纯氢燃气轮机贫燃预混燃烧室热声耦合振荡主动抑制",
      "折纸柔顺铰链免装配机构设计与亚微米精密定位平台"
    ],
    "methodsEn": [
      "Adjoint Thermo-Fluid Topology Optimization",
      "High-Speed Particle-Image Velocimetry (PIV)",
      "Finite-Element Fracture Fatigue Mechanics"
    ],
    "methodsZh": [
      "伴随热流固耦合拓扑优化",
      "高频粒子图像测速流场诊断",
      "有限元裂纹扩展断裂疲劳分析"
    ],
    "objectsEn": [
      "Supercritical Turbomachinery Rotors",
      "Laser-Powder-Bed Titanium Lattices",
      "Compliant Monolithic Flexure Stages"
    ],
    "objectsZh": [
      "超临界透平叶轮转子",
      "选区激光熔化钛合金点阵",
      "整体式柔顺微动精密工作台"
    ],
    "axisBias": [
      10,
      14,
      15,
      12,
      11,
      9
    ]
  },
  {
    "id": "eng_aero",
    "code": "eng.AE",
    "category": "Engineering, Architecture & Design",
    "nameEn": "Aerospace, Aerodynamics, Rocketry & Orbital Mechanics",
    "nameZh": "航空航天工程、空气动力学、火箭推进与轨道力学",
    "minYear": 1890,
    "maxYear": 2035,
    "figures": [
      "celestialOrbits",
      "spacetimeCone",
      "scalingCurve"
    ],
    "venuesByEra": {
      "modern": "AIAA Journal / J. Guidance, Control, and Dynamics / Prog. Aerosp. Sci.",
      "topOral": "AIAA Wright Brothers & Von Kármán Lecture"
    },
    "topicsEn": [
      "Supersonic Retropropulsion & Autonomous Convex-Optimization Booster Landing",
      "Rotating-Detonation Pressure-Gain Rocket Engines & Methalox Staged Combustion",
      "Laminar-Flow Transonic Truss-Braced Wings & Morphing Aeroelastic Control",
      "Low-Thrust Halo-Orbit Cislunar Transfers near Earth-Moon Lagrange Manifolds"
    ],
    "topicsZh": [
      "超声速反推气动减速与无损凸优化可重复使用火箭垂直着陆制导",
      "旋转爆震自增压火箭推进与液氧甲烷全流量分级燃烧循环",
      "跨声速自然层流大展弦比机翼与主动气动弹性颤振抑制",
      "地月拉格朗日晕轨道低推力不变流形转移设计"
    ],
    "methodsEn": [
      "Lossless Convexification Powered-Descent Guidance",
      "Large-Eddy Compressible Shock-Boundary CFD",
      "Three-Body Invariant-Manifold Shooting"
    ],
    "methodsZh": [
      "无损凸化动力下降实时制导律",
      "可压缩激波附面层大涡数值模拟",
      "三体不变流形微分修正打靶法"
    ],
    "objectsEn": [
      "Reusable First-Stage Methalox Boosters",
      "Hypersonic Waverider Forebodies",
      "Cislunar Near-Rectilinear Halo Orbits"
    ],
    "objectsZh": [
      "可复用一级液氧甲烷助推器",
      "高超声速乘波体前体构型",
      "地月近直线晕轨道探测器"
    ],
    "axisBias": [
      13,
      16,
      16,
      12,
      12,
      15
    ]
  },
  {
    "id": "eng_elec",
    "code": "eng.EE",
    "category": "Engineering, Architecture & Design",
    "nameEn": "Electrical Engineering, Integrated Circuits & Power Grids",
    "nameZh": "电气电子工程、集成电路设计与智能电网",
    "minYear": 1800,
    "maxYear": 2035,
    "figures": [
      "circuitLogic",
      "scalingCurve",
      "distributedRing"
    ],
    "venuesByEra": {
      "earlyModern": "Trans. American Inst. Electrical Engineers (AIEE)",
      "modern": "IEEE J. Solid-State Circuits (JSSC) / IEEE Trans. Power Syst.",
      "topOral": "ISSCC Plenary / IEEE Medal of Honor Lecture"
    },
    "topicsEn": [
      "3D Heterogeneous Chiplet Interconnects & Backside Power-Delivery Networks",
      "Grid-Forming Virtual-Synchronous Inverters in 100%-Inverter Renewable Grids",
      "Wide-Bandgap Silicon-Carbide & Gallium-Nitride Ultra-Fast EV Traction Drives",
      "Sub-Femtojoule Charge-Domain In-Memory SRAM Mixed-Signal Compute Arrays"
    ],
    "topicsZh": [
      "三维异构芯粒高密度互连封装与晶圆背面供电网络降压抑制",
      "高比例新能源电网构网型虚拟同步逆变器宽频暂态稳定控制",
      "宽禁带碳化硅与氮化镓高频低损电驱功率变换拓扑",
      "亚飞焦电荷域存内混合信号静态随机存储矩阵乘加阵列"
    ],
    "methodsEn": [
      "SPICE Parasitic-Extracted Transient Verification",
      "Lyapunov Direct Transient-Stability Regions",
      "Delta-Sigma Noise-Shaping Oversampling"
    ],
    "methodsZh": [
      "寄生参数提取电路瞬态仿真核验",
      "李雅普诺夫直接法暂态稳定域分析",
      "过采样噪声整形模数转换技术"
    ],
    "objectsEn": [
      "2.5D/3D CoWoS Chiplet Packages",
      "HVDC Multi-Terminal Converter Grids",
      "Successive-Approximation ADC Cores"
    ],
    "objectsZh": [
      "三维先进封装异构算力芯粒",
      "柔性直流多端输电换流电网",
      "逐次逼近低功耗模数转换核"
    ],
    "axisBias": [
      11,
      16,
      16,
      12,
      14,
      10
    ]
  },
  {
    "id": "eng_civil",
    "code": "eng.CE",
    "category": "Engineering, Architecture & Design",
    "nameEn": "Civil & Structural Engineering, Bridges, Dams & Hydraulics",
    "nameZh": "土木与结构工程、桥梁隧道、水利枢纽与抗震",
    "minYear": -2500,
    "maxYear": 2035,
    "figures": [
      "euclideanProof",
      "manifoldTopology",
      "climateSpiral"
    ],
    "venuesByEra": {
      "ancient": "De Architectura Aqueducts / Dujiangyan Weir Manual",
      "earlyModern": "École des Ponts et Chaussées Memoir / Inst. Civil Engineers",
      "modern": "J. Structural Engineering (ASCE) / Géotechnique / Earthq. Eng.",
      "topOral": "ASCE Freyssinet & Terzaghi Lecture"
    },
    "topicsEn": [
      "Base-Isolated Tuned-Mass-Damper Resilience Under Near-Fault Megathrust Quakes",
      "Ultra-High-Performance Self-Healing Bacteria-Calcified Low-Carbon Concrete",
      "Aeroelastic Flutter Suppression on Multi-Kilometer Twin-Box Suspension Spans",
      "Digital-Twin Fiber-Bragg Structural Health Monitoring of Shield Tunnels"
    ],
    "topicsZh": [
      "近断层强震脉冲下隔震支座与调谐质量阻尼器超高层协同抗震韧性",
      "超高性能纤维增强自愈合低碳胶凝混凝土耐久性与碳封存",
      "数公里跨径分体箱梁悬索桥气动颤振稳定性与风嘴导流抑制",
      "光纤布拉格光栅传感驱动的跨海盾构隧道数字孪生结构健康监测"
    ],
    "methodsEn": [
      "Nonlinear Time-History Shake-Table Testing",
      "Effective-Stress Soil Liquefaction Modeling",
      "Wind-Tunnel Section-Model Flutter Derivatives"
    ],
    "methodsZh": [
      "非线性时程分析与振动台模型试验",
      "土体有效应力孔隙水压液化本构",
      "桥梁节段模型风洞颤振导数识别"
    ],
    "objectsEn": [
      "Multi-Span Cable-Stayed & Suspension Bridges",
      "Liquefiable Alluvial Foundation Soils",
      "Subsea Pressurized Shield Tunnels"
    ],
    "objectsZh": [
      "超大跨径斜拉桥与悬索桥主梁",
      "可液化冲积软土桩基础",
      "高水压跨海盾构沉管隧道"
    ],
    "axisBias": [
      9,
      16,
      16,
      12,
      11,
      9
    ]
  },
  {
    "id": "eng_chem",
    "code": "eng.CH",
    "category": "Engineering, Architecture & Design",
    "nameEn": "Chemical Process Engineering, Reactors & Membranes",
    "nameZh": "化学工程、催化反应器、分离膜与过程放大",
    "minYear": 1885,
    "maxYear": 2035,
    "figures": [
      "molecularLattice",
      "scalingCurve",
      "climateSpiral"
    ],
    "venuesByEra": {
      "modern": "AIChE Journal / Chem. Eng. Science / Nature Chem. Eng.",
      "topOral": "AIChE Danckwerts & Colburn Lecture"
    },
    "topicsEn": [
      "Electrochemical CO2-to-Ethylene Membrane-Electrode Flow Electrolyzers",
      "Sub-Angstrom Mixed-Matrix Zeolite Membranes for Non-Thermal Separations",
      "Continuous Microfluidic Plug-Flow Synthesis of Active Pharmaceuticals",
      "Direct Air Capture Moisture-Swing Sorbent Contactor Process Intensification"
    ],
    "topicsZh": [
      "气体扩散膜电极流动电解槽高效电催化二氧化碳制乙烯放大",
      "亚埃级孔径沸石混合基质分离膜替代高能耗精馏非热分离",
      "微流控塞流连续化制药合成与毫秒级强放热反应安全强化",
      "直接空气碳捕集湿度摆动吸附接触器传质过程强化"
    ],
    "methodsEn": [
      "Residence-Time-Distribution Tracer Dispersion",
      "Pinch-Point Heat-Exchanger Network Synthesis",
      "CFD-DEM Multiphase Fluidized-Bed Coupling"
    ],
    "methodsZh": [
      "停留时间分布示踪返混诊断",
      "夹点技术换热网络能量集成",
      "计算流体-离散元多相流化床耦合"
    ],
    "objectsEn": [
      "Gas-Diffusion Membrane Electrolyzers",
      "Fluidized Catalytic Cracking Risers",
      "Reverse-Osmosis Desalination Modules"
    ],
    "objectsZh": [
      "膜电极气液固三相电解反应器",
      "流化催化裂化提升管反应器",
      "反渗透海水淡化卷式膜组件"
    ],
    "axisBias": [
      10,
      15,
      16,
      11,
      12,
      7
    ]
  },
  {
    "id": "eng_nav",
    "code": "eng.MR",
    "category": "Engineering, Architecture & Design",
    "nameEn": "Naval Architecture, Maritime Navigation & Global Logistics",
    "nameZh": "船舶海洋工程、航海定位与现代集装箱物流",
    "minYear": -1500,
    "maxYear": 2035,
    "figures": [
      "celestialOrbits",
      "distributedRing",
      "climateSpiral"
    ],
    "venuesByEra": {
      "ancient": "Polynesian Star-Compass Lore / Watertight Bulkhead Shipwright Manual",
      "earlyModern": "Board of Longitude Chronometer Trials / Trans. Inst. Naval Architects",
      "modern": "J. Ship Research / Ocean Engineering / Transportation Science",
      "topOral": "SNAME Weinblum Memorial Lecture"
    },
    "topicsEn": [
      "Zero-Emission Green-Ammonia Dual-Fuel Marine Propulsion & Rotor Sails",
      "Intermodal ISO Container Port Crane Scheduling & Liner Network Resilience",
      "Cavitation-Free Skewed Propellers & Air-Lubricated Boundary-Layer Hulls",
      "Autonomous COLREGs Collision-Avoidance Surface Vessels in Congested Straits"
    ],
    "topicsZh": [
      "零碳绿氨双燃料远洋主机推进与马格努斯转子风帆辅助节能",
      "标准集装箱多式联运自动化岸桥协同调度与航线网络抗毁韧性",
      "大侧斜无空泡螺旋桨水声降噪与船底微气泡气膜减阻技术",
      "拥挤海峡符合国际避碰规则的自主无人水面船博弈路径规划"
    ],
    "methodsEn": [
      "Froude Towing-Tank Wave-Resistance Scaling",
      "Mixed-Integer Berth & Stowage Optimization",
      "Boundary-Element Cavitation Sheet Modeling"
    ],
    "methodsZh": [
      "弗劳德数船模拖曳水池兴波试验",
      "混合整数泊位与箱位配载优化",
      "边界元螺旋桨片空泡水动力计算"
    ],
    "objectsEn": [
      "Ultra-Large Container Vessel Hulls",
      "Bulbous-Bow Wave-Canceling Forebodies",
      "Automated Intermodal Terminal Yards"
    ],
    "objectsZh": [
      "超大型集装箱船球鼻艏船体",
      "消波球鼻艏低阻线型",
      "全自动化港口多式联运堆场"
    ],
    "axisBias": [
      10,
      14,
      15,
      12,
      11,
      10
    ]
  },
  {
    "id": "arch_urb",
    "code": "arch.UD",
    "category": "Engineering, Architecture & Design",
    "nameEn": "Architecture, Urban Planning, Housing & Civic Design",
    "nameZh": "建筑学、城市规划、人居环境与公共空间设计",
    "minYear": -2500,
    "maxYear": 2035,
    "figures": [
      "euclideanProof",
      "distributedRing",
      "climateSpiral"
    ],
    "venuesByEra": {
      "ancient": "Vitruvius Ten Books on Architecture / Kaogongji Royal City Plan",
      "earlyModern": "Alberti De Re Aedificatoria / Yingzao Fashi Modular Treatise",
      "modern": "J. American Planning Assoc. / Architectural Research Q. / Urban Studies",
      "topOral": "Pritzker Laureate Monograph / Venice Biennale Golden Lion"
    },
    "topicsEn": [
      "Passive Cross-Laminated Timber High-Rises & Bioclimatic Thermal Mass",
      "Fifteen-Minute Polycentric Transit-Oriented Urbanism & Superblock Reclaiming",
      "Parametric Shell Compression Vaults Minimizing Embodied Structural Carbon",
      "Urban Heat-Island Mitigation via Cool-Canopy Corridors & Sponge Parks"
    ],
    "topicsZh": [
      "正交胶合木高层被动式低碳建筑与生物气候热质量自然通风",
      "十五分钟多中心公交导向紧凑城市与街区慢行公共空间复兴",
      "纯受压找形参数化薄壳穹顶与建筑全生命周期隐含碳削减",
      "城市通风廊道、海绵绿地与高反射冠层缓解热岛效应实证"
    ],
    "methodsEn": [
      "Space-Syntax Axial Visibility Graph Analysis",
      "Graphic Statics Hanging-Chain Form-Finding",
      "Daylight & Urban Microclimate CFD Coupling"
    ],
    "methodsZh": [
      "空间句法轴线可达性与视域图分析",
      "悬链线倒置纯受压图解找形法",
      "建筑采光能耗与街谷微气候耦合模拟"
    ],
    "objectsEn": [
      "Mixed-Use Pedestrian Superblocks",
      "Mass-Timber Modular Structural Bays",
      "Thin-Tile Compression Guastavino Vaults"
    ],
    "objectsZh": [
      "混合功能步行友好超级街区",
      "装配式现代木结构模数开间",
      "纯受压薄壳砖石与木构穹顶"
    ],
    "axisBias": [
      13,
      10,
      11,
      18,
      13,
      16
    ]
  },
  {
    "id": "ind_des",
    "code": "des.ID",
    "category": "Engineering, Architecture & Design",
    "nameEn": "Industrial Design, Ergonomics, Typography & Craft Systems",
    "nameZh": "工业设计、人因工程、字体排印与造物美学",
    "minYear": 1040,
    "maxYear": 2035,
    "figures": [
      "cuneiformGrid",
      "euclideanProof",
      "circuitLogic"
    ],
    "venuesByEra": {
      "ancient": "Bi Sheng Movable-Type Record / Gutenberg Punchcutting Manual",
      "earlyModern": "Encyclopédie Plates / Bauhaus & Ulm Design Books",
      "modern": "Design Studies / Int. J. Design / Ergonomics",
      "topOral": "Compasso d’Oro & Red Dot Luminary Monograph"
    },
    "topicsEn": [
      "Design-for-Disassembly Circular Modular Electronics & Repairability Scoring",
      "Universal Inclusive Tactile Affordances & Cognitive Load Reduction in Everyday Tools",
      "Variable Parametric Multi-Script Typefaces Optimizing Low-Vision Readability",
      "Biomechanical Anthropometric Seating & Exoskeleton Load Redistribution"
    ],
    "topicsZh": [
      "面向循环经济的易拆解模块化消费电子架构与可维修性分级设计",
      "无障碍通用设计触觉可供性线索与日常器物防呆低认知负荷法则",
      "多文种可变参数化字体字怀均衡与低视力阅读眼动易读性优化",
      "人体测量生物力学坐姿脊柱减压与轻量化被动外骨骼负荷重分布"
    ],
    "methodsEn": [
      "Signifier-Affordance Norman Error Auditing",
      "Electromyography & Pressure-Map Ergonomics",
      "Bezier Glyph Hinting & Crowdsourced Legibility"
    ],
    "methodsZh": [
      "示能与意符误操作心智模型审计",
      "表面肌电与体压分布人因工效测试",
      "字形轮廓微调与眼动扫视阅读评测"
    ],
    "objectsEn": [
      "Modular Repairable Consumer Hardware",
      "Multi-Script Variable Font Masters",
      "Ergonomic Hand Tools & Workstations"
    ],
    "objectsZh": [
      "可拆解模块化日常硬件产品",
      "跨语系可变轴数字字体母版",
      "符合人体工学的手持工具与座椅"
    ],
    "axisBias": [
      13,
      10,
      11,
      19,
      11,
      16
    ]
  },
  {
    "id": "eng_tele",
    "code": "eng.TC",
    "category": "Engineering, Architecture & Design",
    "nameEn": "Telecommunications, Wireless, Radar & Optical Networks",
    "nameZh": "通信工程、无线蜂窝网络、雷达与光纤传输",
    "minYear": 1837,
    "maxYear": 2035,
    "figures": [
      "distributedRing",
      "quantumWave",
      "circuitLogic"
    ],
    "venuesByEra": {
      "earlyModern": "J. Society of Telegraph Engineers / Proc. IRE",
      "modern": "IEEE J. Selected Areas in Comm. (JSAC) / IEEE Trans. Info. Theory",
      "topOral": "IEEE Marconi & Shannon Communications Lecture"
    },
    "topicsEn": [
      "Massive MIMO Cell-Free Millimeter-Wave & Reconfigurable Intelligent Surfaces",
      "Polar & Low-Density Parity-Check Codes Achieving Capacity at Finite Blocklengths",
      "Hollow-Core Antiresonant Optical Fibers & Coherent Probabilistic Constellation Shaping",
      "Integrated Sensing-and-Communications Waveforms for Low-Earth-Orbit Mega-Constellations"
    ],
    "topicsZh": [
      "去蜂窝超大规模多天线波束赋形与可重构智能超表面无线信道调控",
      "有限码长逼近香农容量的极化码与低密度奇偶校验码译码架构",
      "空芯反谐振超低时延光纤与概率星座整形相干光通信传输",
      "低轨巨型卫星星座星间激光链路与通感一体化正交时频空波形"
    ],
    "methodsEn": [
      "Successive-Cancellation List Polar Decoding",
      "Digital Back-Propagation Kerr Compensation",
      "Zero-Forcing Spatial Precoding"
    ],
    "methodsZh": [
      "连续消除列表极化码译码",
      "光纤克尔非线性数字反向传播补偿",
      "迫零与最小均方空间预编码"
    ],
    "objectsEn": [
      "Massive-MIMO Phased-Array Base Stations",
      "Coherent Dense-WDM Submarine Cables",
      "LEO Inter-Satellite Optical Mesh Links"
    ],
    "objectsZh": [
      "大规模有源相控阵基站天线",
      "相干密集波分复用跨洋海缆",
      "低轨星座星间激光网格链路"
    ],
    "axisBias": [
      11,
      17,
      16,
      12,
      15,
      10
    ]
  },
  {
    "id": "eng_auto",
    "code": "eng.AU",
    "category": "Engineering, Architecture & Design",
    "nameEn": "Manufacturing, Precision Metrology, Semiconductors & Print Tech",
    "nameZh": "先进制造、精密计量、极紫外光刻与工业自动化",
    "minYear": 1750,
    "maxYear": 2035,
    "figures": [
      "circuitLogic",
      "opticalPrism",
      "scalingCurve"
    ],
    "venuesByEra": {
      "earlyModern": "Jacquard Loom Patent / Whitworth Screw-Thread Standard",
      "modern": "CIRP Annals / Precision Engineering / J. Micro/Nanopatterning",
      "topOral": "SPIE Advanced Lithography / CIRP Taylor Medal"
    },
    "topicsEn": [
      "High-NA Extreme-Ultraviolet (13.5 nm) Tin-Droplet Plasma Lithography",
      "Laser-Interferometer Picometer Stage Servoing & Atomic-Layer Etching",
      "In-Situ Coaxial Melt-Pool Pyrometry in Multi-Laser Metal Powder-Bed Fusion",
      "Zero-Defect Digital-Twin Statistical Process Control in Giga-Castings"
    ],
    "topicsZh": [
      "高数值孔径 13.5 纳米极紫外锡液滴等离子体反射光刻成像系统",
      "双频激光干涉皮米级磁悬浮工件台同步追迹与原子层自限刻蚀",
      "多激光金属粉末床熔融同轴熔池热辐射在线监测与孔隙闭环消除",
      "一体化压铸与智能产线零缺陷多变量统计过程控制数字孪生"
    ],
    "methodsEn": [
      "Computational Optical Proximity & Inverse Lithography",
      "Heterodyne Laser Interferometry",
      "Shewhart-CUSUM Multivariate Control Charts"
    ],
    "methodsZh": [
      "计算光刻反向掩模波前优化",
      "双频外差激光干涉纳米测长",
      "累积和多变量统计质量控制图"
    ],
    "objectsEn": [
      "Mo/Si Multilayer Bragg EUV Mirrors",
      "magnetically Levitated Dual Wafer Stages",
      "Atomic-Layer Self-Limiting Precursors"
    ],
    "objectsZh": [
      "钼硅四十层布拉格极紫外反射镜",
      "磁悬浮双工件台高速步进系统",
      "原子层沉积与自限刻蚀晶圆"
    ],
    "axisBias": [
      10,
      17,
      17,
      11,
      13,
      9
    ]
  },
  {
    "id": "eng_enrg",
    "code": "eng.EN",
    "category": "Engineering, Architecture & Design",
    "nameEn": "Clean Energy, Photovoltaics, Batteries & Grid Decarbonization",
    "nameZh": "能源工程、光伏风电、储能电池与深度脱碳",
    "minYear": 1839,
    "maxYear": 2035,
    "figures": [
      "scalingCurve",
      "molecularLattice",
      "climateSpiral"
    ],
    "venuesByEra": {
      "earlyModern": "Becquerel Photovoltaic Memoir / Planté Lead-Acid Cell",
      "modern": "Joule / Nature Energy / Energy & Environmental Science",
      "topOral": "Nature Energy Cover / Queen Elizabeth Engineering Prize"
    },
    "topicsEn": [
      "Silicon-Perovskite Monolithic Tandem Solar Cells Exceeding 33% Shockley-Queisser Limits",
      "Anode-Free Solid-State Sulfide & Sodium-Ion Grid-Scale Storage Batteries",
      "Aero-Servo-Hydro-Elastic Control of 20-MW Floating Offshore Wind Turbines",
      "Solid-Oxide Reversible Electrolysis & Underground Geologic Hydrogen Storage"
    ],
    "topicsZh": [
      "突破单结肖克利-奎伊瑟效率极限的钙钛矿/晶硅两端叠层太阳电池",
      "无负极硫化物全固态电池界面稳定化与低成本钠离子长时电网储能",
      "二十兆瓦级深远海漂浮式风电机组气动-水动-系泊伺服耦合减载控制",
      "可逆固体氧化物高温电解制氢与地下盐穴大规模绿氢地质储库"
    ],
    "methodsEn": [
      "Operando Synchrotron X-Ray Battery Tomography",
      "Quasi-Fermi-Level Photoluminescence Imaging",
      "Capacity-Expansion Unit-Commitment Optimization"
    ],
    "methodsZh": [
      "电池充放电原位同步辐射断层成像",
      "准费米能级分裂光致发光定量表征",
      "风光储跨季节电力容量规划优化"
    ],
    "objectsEn": [
      "Passivated-Contact Perovskite-Silicon Tandems",
      "Lithium-Iron-Phosphate & Sodium Grid Packs",
      "Semi-Submersible Floating Wind Rotors"
    ],
    "objectsZh": [
      "钝化接触钙钛矿晶硅叠层器件",
      "磷酸铁锂与钠离子百兆瓦储能簇",
      "半潜式深海漂浮百米风电叶轮"
    ],
    "axisBias": [
      11,
      15,
      17,
      12,
      16,
      11
    ]
  },
  {
    "id": "eng_bme",
    "code": "eng.BM",
    "category": "Engineering, Architecture & Design",
    "nameEn": "Biomedical Engineering, Medical Imaging, Prosthetics & Biosensors",
    "nameZh": "生物医学工程、医学成像、神经假肢与微流控诊断",
    "minYear": 1895,
    "maxYear": 2035,
    "figures": [
      "neuronSpike",
      "clinicalKaplan",
      "circuitLogic"
    ],
    "venuesByEra": {
      "modern": "Nature Biomedical Engineering / IEEE Trans. Med. Imaging / Lab on a Chip",
      "topOral": "Lasker-DeBakey Medical Device Lecture"
    },
    "topicsEn": [
      "Osseointegrated Bidirectional Myoelectric Bionic Limbs with Tactile Nerve Feedback",
      "Compressed-Sensing Photon-Counting Computed Tomography & Ultra-Low-Field Portable MRI",
      "Wearable Continuous Sweat/Interstitial-Fluid Aptamer Electrochemical Biosensors",
      "3D-Bioprinted Vascularized Organ-on-a-Chip Microphysiological Drug Screens"
    ],
    "topicsZh": [
      "骨整合双向肌电仿生假肢与外周神经微电极触觉本体感觉闭环重建",
      "光子计数能谱计算机断层成像与压缩感知超低场床旁核磁共振",
      "无创连续组织液适配体电化学可穿戴生物传感与闭环人工胰腺",
      "三维生物打印血管化人体器官芯片微生理药效毒性高通量筛查"
    ],
    "methodsEn": [
      "k-Space Sparse Compressed-Sensing Reconstruction",
      "Microfluidic Droplet Dielectrophoresis",
      "Implantable Hermetic Biocompatibility Testing"
    ],
    "methodsZh": [
      "欠采样频域稀疏压缩感知重建",
      "微流控液滴介电泳单细胞操控",
      "植入式器件气密封装生物相容测试"
    ],
    "objectsEn": [
      "Multi-Channel Cochlear & Retinal Implants",
      "Vascularized Microfluidic Organ Chips",
      "Magnetic-Gradient Spin-Echo Scanners"
    ],
    "objectsZh": [
      "多通道人工耳蜗与视网膜假体",
      "血管化微流控人体器官芯片",
      "空间梯度场磁共振断层扫描仪"
    ],
    "axisBias": [
      12,
      15,
      16,
      13,
      15,
      12
    ]
  },
  {
    "id": "med_surg",
    "code": "med.SG",
    "category": "Life & Medicine",
    "nameEn": "Surgery, Anatomy, Transplantation & Minimally Invasive Care",
    "nameZh": "外科学、人体解剖、器官移植与微创机器人手术",
    "minYear": -1700,
    "maxYear": 2035,
    "figures": [
      "clinicalKaplan",
      "doubleHelix",
      "circuitLogic"
    ],
    "venuesByEra": {
      "ancient": "Edwin Smith Surgical Papyrus / Sushruta Samhita Flap Rhinoplasty",
      "earlyModern": "Vesalius Fabrica / Paré Arterial Ligature & Lister Antisepsis",
      "modern": "Annals of Surgery / The Lancet / J. Neurosurgery",
      "topOral": "American Surgical Assoc. Medallion / Lasker Clinical Lecture"
    },
    "topicsEn": [
      "Normothermic Ex-Vivo Machine Perfusion Revitalizing Marginal Donor Organs",
      "Fluorescence-Guided Laparoscopic & Robotic Single-Port Microvascular Anastomosis",
      "Gene-Edited Porcine Xenotransplantation Overcoming Hyperacute Complement Rejection",
      "Endovascular Stent-Retriever Mechanical Thrombectomy in Acute Ischemic Stroke"
    ],
    "topicsZh": [
      "离体常温机械携氧灌注修复边缘供体肝脏心脏移植存活率",
      "近红外荧光分子导航单孔腔镜手术机器人超显微血管吻合",
      "多基因敲除猪异种器官移植跨越超急性补体排斥免疫屏障",
      "急性大血管闭塞脑卒中支架取栓机械再通黄金时间窗拓展"
    ],
    "methodsEn": [
      "Normothermic Oxygenated Machine Perfusion",
      "Indocyanine-Green Near-Infrared Angiography",
      "Randomized Sham-Controlled Surgical Trials"
    ],
    "methodsZh": [
      "离体常温携氧血液机械灌注",
      "吲哚菁绿近红外荧光实时造影",
      "外科手术随机对照临床终点评估"
    ],
    "objectsEn": [
      "Vascularized Allograft & Xenograft Organs",
      "Articulated Wristed Laparoscopic Arms",
      "Cerebral & Coronary Arterial Occlusions"
    ],
    "objectsZh": [
      "同种与基因修饰异种移植器官",
      "多自由度腕式微创手术器械",
      "颅内与冠状动脉血栓闭塞血管"
    ],
    "axisBias": [
      11,
      15,
      17,
      13,
      16,
      12
    ]
  },
  {
    "id": "med_phar",
    "code": "med.PK",
    "category": "Life & Medicine",
    "nameEn": "Pharmacology, Medicinal Chemistry & Targeted Therapeutics",
    "nameZh": "药理学、药物化学、毒理学与靶向递送",
    "minYear": -1500,
    "maxYear": 2035,
    "figures": [
      "molecularLattice",
      "clinicalKaplan",
      "proteinFold"
    ],
    "venuesByEra": {
      "ancient": "Shennong Bencaojing / Dioscorides De Materia Medica",
      "earlyModern": "Bencao Gangmu (1,892 Entries) / Ehrlich Magic-Bullet Chemotherapy",
      "modern": "Nature Reviews Drug Discovery / J. Medicinal Chemistry / Mol. Pharmacol.",
      "topOral": "Lasker & Nobel Pharmacology Lecture"
    },
    "topicsEn": [
      "PROTAC Targeted Protein Degraders & Molecular-Glue E3-Ligase Recruiters",
      "Biased Allosteric GPCR Ligands Separating Analgesia from Respiratory Depression",
      "Antibody-Drug Conjugates with Tumor-Cleavable Bystander Payload Linkers",
      "Ionizable Lipid-Nanoparticle Organ-Selective Extrahepatic RNA Delivery"
    ],
    "topicsZh": [
      "蛋白降解靶向嵌合体 (PROTAC) 与分子胶招募泛素连接酶攻克不可成药靶点",
      "偏向性变构 G 蛋白偶联受体激动剂实现强效镇痛与呼吸抑制副作用解耦",
      "肿瘤微环境可裂解连接子抗体偶联药物 (ADC) 精准旁观者杀伤效应",
      "可电离脂质纳米粒器官靶向处方实现肝外组织特异性核酸药物递送"
    ],
    "methodsEn": [
      "Structure-Based Cryo-EM Fragment Docking",
      "ADME-Tox Pharmacokinetic Clearance Modeling",
      "DNA-Encoded Billion-Compound Library Screening"
    ],
    "methodsZh": [
      "基于冷冻电镜结构的分子片段对接",
      "药代动力学吸收分布代谢排泄建模",
      "十亿级 DNA 编码化合物库亲和筛选"
    ],
    "objectsEn": [
      "Undruggable Transcription-Factor Pockets",
      "G-Protein-Coupled Receptor Conformations",
      "Cleavable Monoclonal Antibody-Drug Conjugates"
    ],
    "objectsZh": [
      "传统不可成药转录因子浅口袋",
      "七次跨膜受体活性变构构象",
      "单克隆抗体-细胞毒载荷偶联物"
    ],
    "axisBias": [
      12,
      16,
      17,
      12,
      17,
      10
    ]
  },
  {
    "id": "med_psyc",
    "code": "med.PY",
    "category": "Life & Medicine",
    "nameEn": "Psychiatry, Clinical Psychology & Mental Health",
    "nameZh": "精神病学、临床心理学与心理治疗",
    "minYear": 1793,
    "maxYear": 2035,
    "figures": [
      "neuronSpike",
      "clinicalKaplan",
      "distributedRing"
    ],
    "venuesByEra": {
      "earlyModern": "Pinel Traité sur l’Aliénation Mentale / Kraepelin Compendium",
      "modern": "World Psychiatry / JAMA Psychiatry / Lancet Psychiatry",
      "topOral": "Lancet Mental Health Commission / Rhoda & Bernard Sarnat Prize"
    },
    "topicsEn": [
      "Polygenic & Circuit-Level Endophenotypes Across Transdiagnostic Psychiatric Spectra",
      "Rapid-Acting NMDA Antagonist & Psilocybin-Assisted Synaptogenesis in Refractory Depression",
      "Scalable Task-Shared Stepped-Care Cognitive Behavioral Therapy in Low-Resource Settings",
      "Digital Phenotyping & Circadian Sleep-Phase Biomarkers Preceding Bipolar Relapse"
    ],
    "topicsZh": [
      "跨诊断精神障碍谱系多基因风险与前额叶-边缘环路内表型分类",
      "难治性抑郁症速效谷氨酸受体拮抗与突触树突棘重塑神经可塑性机制",
      "初级保健非专科人员分级认知行为心理干预全球可及性随机试验",
      "穿戴式昼夜节律睡眠相位生物标志物预警双相情感障碍复发转换"
    ],
    "methodsEn": [
      "Randomized Double-Blind Active-Placebo Trials",
      "Network Symptom-Contagion Psychometrics",
      "Resting-State Functional Connectivity fMRI"
    ],
    "methodsZh": [
      "积极安慰剂对照双盲临床试验",
      "症状网络中心度心理测量建模",
      "静息态脑网络功能连接组学"
    ],
    "objectsEn": [
      "Treatment-Resistant Mood Disorder Cohorts",
      "Prefrontal-Amygdala Corticolimbic Circuits",
      "Transdiagnostic DSM/ICD Symptom Networks"
    ],
    "objectsZh": [
      "难治性心境障碍随访患者队列",
      "前额叶-杏仁核情绪调节神经环路",
      "跨诊断精神症状关联网络"
    ],
    "axisBias": [
      12,
      13,
      15,
      14,
      16,
      14
    ]
  },
  {
    "id": "bio_imm",
    "code": "q-bio.IM",
    "category": "Life & Medicine",
    "nameEn": "Immunology, Virology, Vaccines & Host Defense",
    "nameZh": "免疫学、病毒学、疫苗学与宿主防御",
    "minYear": 1796,
    "maxYear": 2035,
    "figures": [
      "doubleHelix",
      "clinicalKaplan",
      "proteinFold"
    ],
    "venuesByEra": {
      "earlyModern": "Jenner Inquiry into Cow-Pox / Metchnikoff Phagocytosis Memoir",
      "modern": "Nature Immunology / Immunity / J. Experimental Medicine",
      "topOral": "Nobel Immunology & Lasker Vaccine Lecture"
    },
    "topicsEn": [
      "Structure-Based Prefusion-Stabilized Viral Glycoprotein Universal Immunogens",
      "cGAS-STING Cytosolic DNA Innate Sensing & Autoimmune Interferonopathies",
      "Exhausted CD8+ T-Cell Epigenetic Scarring & Bispecific T-Cell Engagers",
      "Germinal-Center Somatic Hypermutation Trajectories Guiding Broadly Neutralizing Antibodies"
    ],
    "topicsZh": [
      "基于冷冻电镜结构的融合前构象锁定病毒刺突广谱疫苗抗原设计",
      "胞质游离核酸天然免疫受体通路与自身免疫干扰素病分子开关",
      "慢性抗原刺激下耗竭 T 细胞表观遗传印记与双特异性抗体衔接器激活",
      "生发中心体细胞高频突变演化轨迹定向诱导广谱中和抗体成熟"
    ],
    "methodsEn": [
      "Single-Cell TCR/BCR Repertoire Sequencing",
      "Pseudovirus Neutralization Titration",
      "Multiparameter Mass Cytometry (CyTOF)"
    ],
    "methodsZh": [
      "单细胞免疫组库克隆追踪测序",
      "假病毒微量中和滴度测定",
      "高维质谱流式细胞免疫分型"
    ],
    "objectsEn": [
      "Germinal-Center Affinity-Matured B Cells",
      "Prefusion Viral Envelope Trimers",
      "Toll-Like & Cytosolic Pattern Receptors"
    ],
    "objectsZh": [
      "淋巴结生发中心亲和力成熟B细胞",
      "融合前稳态病毒包膜三聚体",
      "天然免疫模式识别受体家族"
    ],
    "axisBias": [
      14,
      16,
      17,
      12,
      18,
      13
    ]
  },
  {
    "id": "bio_cell",
    "code": "q-bio.CB",
    "category": "Life & Medicine",
    "nameEn": "Cell Biology, Embryology, Regeneration & Stem Cells",
    "nameZh": "细胞生物学、发育胚胎学、自噬与干细胞再生",
    "minYear": 1665,
    "maxYear": 2035,
    "figures": [
      "doubleHelix",
      "evolutionTree",
      "proteinFold"
    ],
    "venuesByEra": {
      "earlyModern": "Hooke Micrographia / Schwann-Schleiden Cell Theory",
      "modern": "Cell / Developmental Cell / Nature Cell Biology / Cell Stem Cell",
      "topOral": "Nobel Developmental & Stem-Cell Lecture"
    },
    "topicsEn": [
      "Self-Organizing Stem-Cell Gastruloids & Patient-Derived Brain/Gut Organoids",
      "Partial Epigenetic Yamanaka Reprogramming Reversing Cellular Senescence Clocks",
      "Mechanotransduction YAP/TAZ Nuclear Shuttling Directing Lineage Fate on Soft Matrices",
      "Selective Mitophagy Quality Control & Lysosomal Nutrient-Sensing mTORC1 Hubs"
    ],
    "topicsZh": [
      "胚胎干细胞自组织类原肠胚与患者源性三维脑肠类器官形态发生",
      "瞬时部分表观遗传重编程逆转组织细胞衰老甲基化时钟而不致瘤",
      "基质刚度机械力转导调控核质穿梭因子决定干细胞谱系分化命运",
      "受损线粒体选择性自噬质量控制与溶酶体营养感应信号中枢"
    ],
    "methodsEn": [
      "Lattice Light-Sheet 4D Live Organoid Imaging",
      "CRISPR Lineage-Barcoded Fate Mapping",
      "Traction-Force Polyacrylamide Hydrogels"
    ],
    "methodsZh": [
      "晶格光片四维活体类器官无损成像",
      "基因条形码单细胞谱系示踪术",
      "牵引力显微镜可调刚度水凝胶"
    ],
    "objectsEn": [
      "3D Self-Patterning Cerebral & Intestinal Organoids",
      "Induced Pluripotent Stem-Cell Clones",
      "Autophagosome-Lysosome Fusion Vesicles"
    ],
    "objectsZh": [
      "自组织三维脑与肠道类器官",
      "诱导多能干细胞重编程克隆",
      "自噬体-溶酶体膜融合囊泡"
    ],
    "axisBias": [
      14,
      15,
      16,
      14,
      17,
      12
    ]
  },
  {
    "id": "bio_micr",
    "code": "q-bio.MN",
    "category": "Life & Medicine",
    "nameEn": "Microbiology, Bacteriology, Archaea & Microbiome Ecology",
    "nameZh": "微生物学、细菌古菌演化与人体微生态组",
    "minYear": 1674,
    "maxYear": 2035,
    "figures": [
      "doubleHelix",
      "evolutionTree",
      "molecularLattice"
    ],
    "venuesByEra": {
      "earlyModern": "Leeuwenhoek Animalcules Letters / Pasteur-Koch Memoirs",
      "modern": "Nature Microbiology / Cell Host & Microbe / ISME Journal",
      "topOral": "Leeuwenhoek Medal & ASM Plenary"
    },
    "topicsEn": [
      "Gut-Brain Short-Chain Fatty Acid & Bile-Acid Metabolites Modulating Host Immunity",
      "Asgard Archaeal Cytoskeletal Precursors Illuminating Eukaryogenesis",
      "Bacteriophage Anti-CRISPR Defense Arms Races & Programmable Phage Cocktails",
      "Quorum-Sensing Autoinducer Disruption Dissolving Polymicrobial Biofilms"
    ],
    "topicsZh": [
      "肠道菌群短链脂肪酸与次级胆汁酸代谢谱重塑宿主黏膜免疫与肠脑轴",
      "深海阿斯加德古菌真核特征细胞骨架蛋白揭示真核生命内共生起源",
      "噬菌体-细菌天然免疫攻防军备竞赛与定制噬菌体鸡尾酒清除超级耐药菌",
      "群体感应自诱导信号淬灭瓦解多菌种致病生物被膜耐药屏障"
    ],
    "methodsEn": [
      "Gnotobiotic Germ-Free Mouse Colonization",
      "Shotgun Metagenomic Binning (MAGs)",
      "Anaerobic Culturomics & Microfluidics"
    ],
    "methodsZh": [
      "无菌小鼠定植因果表型验证",
      "宏基因组组装分箱恢复未培养菌株",
      "严格厌氧高通量培养组学分离"
    ],
    "objectsEn": [
      "Commensal Gut Microbiome Consortia",
      "Deep-Sea Hydrothermal Asgard Archaea",
      "Multidrug-Resistant Pseudomonas Biofilms"
    ],
    "objectsZh": [
      "人体肠道共生菌群生态群落",
      "深海热液口阿斯加德古菌支系",
      "多重耐药铜绿假单胞菌生物被膜"
    ],
    "axisBias": [
      13,
      15,
      16,
      12,
      16,
      11
    ]
  },
  {
    "id": "agr_food",
    "code": "agr.FS",
    "category": "Life & Medicine",
    "nameEn": "Agronomy, Plant Breeding, Soil Science & Food Technology",
    "nameZh": "农学、作物育种、土壤肥料与食品科学",
    "minYear": -2500,
    "maxYear": 2035,
    "figures": [
      "evolutionTree",
      "doubleHelix",
      "climateSpiral"
    ],
    "venuesByEra": {
      "ancient": "Fan Shengzhi Shu / Qimin Yaoshu & Columella De Re Rustica",
      "earlyModern": "Liebig Organic Chemistry in Agriculture / Rothamsted Field Plots",
      "modern": "Nature Food / Theoretical & Applied Genetics / Plant Cell",
      "topOral": "World Food Prize (Borlaug) Lecture"
    },
    "topicsEn": [
      "C4 Photosynthetic Pathway Engineering & Photorespiration Bypass in Rice and Wheat",
      "Perennial Deep-Root Grains, Arbuscular Mycorrhizal Carbon Sequestration & No-Till Soils",
      "Genomic-Selection Climate-Resilient Flood/Drought-Tolerant Crop Germplasm",
      "Precision Microbial Fermentation & Plant-Protein Shear-Cell Fibrillar Texturization"
    ],
    "topicsZh": [
      "水稻小麦引入碳四高光效通路与光呼吸旁路工程大幅提升光能转化率",
      "多年生深根粮食作物驯化、丛枝菌根真菌固碳与免耕黑土有机质恢复",
      "全基因组选择聚合耐淹耐旱耐盐碱基因育成气候韧性主粮品种",
      "微生物精密发酵合成乳清蛋白与植物蛋白剪切流变纤维化重组机理"
    ],
    "methodsEn": [
      "Multi-Environment Genomic Prediction (GBLUP)",
      "Eddy-Covariance Agroecosystem Fluxes",
      "CRISPR Promoter Cis-Regulatory Tuning"
    ],
    "methodsZh": [
      "多环境全基因组育种值最佳线性预测",
      "农田涡度相关碳水通量连续监测",
      "顺式调控元件定量编辑育种"
    ],
    "objectsEn": [
      "Semi-Dwarf & Hybrid Rice/Wheat Germplasm",
      "Rhizosphere Mycorrhizal Microbiomes",
      "Maillard & Fermented Food Matrices"
    ],
    "objectsZh": [
      "半矮秆与三系两系杂交稻麦种质库",
      "根际固氮与菌根共生土壤微域",
      "美拉德风味与发酵食品胶体基质"
    ],
    "axisBias": [
      11,
      15,
      17,
      13,
      14,
      11
    ]
  },
  {
    "id": "med_ped",
    "code": "med.OB",
    "category": "Life & Medicine",
    "nameEn": "Obstetrics, Pediatrics, Genetics Screening & Aging",
    "nameZh": "妇产儿科学、围产遗传筛查与衰老长寿医学",
    "minYear": 1840,
    "maxYear": 2035,
    "figures": [
      "clinicalKaplan",
      "doubleHelix",
      "scalingCurve"
    ],
    "venuesByEra": {
      "earlyModern": "Apgar Newborn Score / Guthrie Newborn PKU Screen",
      "modern": "The Lancet Child & Adolescent Health / JAMA Pediatrics / Nature Aging",
      "topOral": "Lasker Perinatal & Gerontology Lecture"
    },
    "topicsEn": [
      "Cell-Free Fetal DNA Non-Invasive Prenatal Whole-Exome Screening",
      "Rapid Whole-Genome Sequencing in Neonatal ICUs & Antisense Spinal Muscular Atrophy Rescue",
      "Senolytic Clearance of p16Ink4a Senescent Cells & Epigenetic Aging-Clock Biomarkers",
      "Preterm Pulmonary Surfactant, Kangaroo Mother Care & Human-Milk Oligosaccharide Microbiomes"
    ],
    "topicsZh": [
      "母体血浆游离胎儿 DNA 无创产前染色体与单基因病精准筛查",
      "新生儿重症监护超快速全基因组测序与脊髓性肌萎缩症反义核酸救治",
      "衰老细胞靶向清除剂改善器官纤维化与DNA甲基化表观生理年龄时钟",
      "早产儿肺表面活性物质替代、袋鼠式母婴护理与母乳低聚糖定植保护"
    ],
    "methodsEn": [
      "Maternal Plasma Cell-Free DNA Counting",
      "Horvath Multi-Tissue Methylation Clocks",
      "Birth-Cohort Developmental Follow-Up"
    ],
    "methodsZh": [
      "母血游离核酸高深度测序计数",
      "跨组织表观遗传甲基化时钟建模",
      "出生队列儿童生长发育长期随访"
    ],
    "objectsEn": [
      "Very-Low-Birthweight Preterm Neonates",
      "Maternal-Fetal Placental Interfaces",
      "Centenarian Healthy-Aging Cohorts"
    ],
    "objectsZh": [
      "极低出生体重早产新生儿队列",
      "母胎胎盘免疫营养交换屏障",
      "百岁健康长寿老人前瞻队列"
    ],
    "axisBias": [
      11,
      16,
      17,
      13,
      16,
      12
    ]
  },
  {
    "id": "chem_phys",
    "code": "chem.PC",
    "category": "Earth & Chemistry",
    "nameEn": "Physical Chemistry, Electrochemistry & Ultrafast Kinetics",
    "nameZh": "物理化学、电化学界面与超快化学动力学",
    "minYear": 1800,
    "maxYear": 2035,
    "figures": [
      "molecularLattice",
      "quantumWave",
      "scalingCurve"
    ],
    "venuesByEra": {
      "earlyModern": "Gibbs Equilibrium of Heterogeneous Substances / Zeitschrift Phys. Chem.",
      "modern": "J. Physical Chemistry Letters / Nature Chemistry / J. Chem. Phys.",
      "topOral": "Faraday Discussions & Ahmed Zewail Ultrafast Lecture"
    },
    "topicsEn": [
      "Conical-Intersection Non-Adiabatic Wavepacket Dynamics on Femtosecond Potential Surfaces",
      "Single-Entity Nanoelectrochemistry & Electric-Double-Layer Operando Vibrational Sum-Frequency",
      "Machine-Learned Neural Interatomic Potentials Approaching Coupled-Cluster Accuracy",
      "Marcus Inverted-Region Photoinduced Electron-Transfer Harpoon Reactions"
    ],
    "topicsZh": [
      "分子激发态圆锥交叉非绝热波包演化与飞秒过渡态实时光谱追踪",
      "单颗粒纳米碰撞电化学与固液双电层界面和频振动光谱原位解析",
      "逼近耦合簇量子化学精度的机器学习原子间势函数分子动力学",
      "马库斯电子转移倒转区超快电荷分离动力学与交叉分子束散射角分布"
    ],
    "methodsEn": [
      "Crossed-Molecular-Beam Velocity-Map Imaging",
      "Sum-Frequency Generation Surface Spectroscopy",
      "CCSD(T) & Neural Potential Path-Integral MD"
    ],
    "methodsZh": [
      "交叉分子束速度成图散射实验",
      "界面选择性和频产生振动光谱",
      "高精度量子化学路径积分分子动力学"
    ],
    "objectsEn": [
      "Electrode-Electrolyte Double-Layer Interfaces",
      "Conical-Intersection Photochemical Funnels",
      "Solvated Electron & Radical Clusters"
    ],
    "objectsZh": [
      "电极-电解液纳米双电层界面",
      "光化学激发态圆锥交叉势能面",
      "溶剂化电子与氢键水簇网络"
    ],
    "axisBias": [
      12,
      18,
      14,
      13,
      14,
      7
    ]
  },
  {
    "id": "chem_inor",
    "code": "chem.IN",
    "category": "Earth & Chemistry",
    "nameEn": "Inorganic, Coordination, Analytical & Supramolecular Chemistry",
    "nameZh": "无机配位化学、分析化学与分子机器超分子组装",
    "minYear": 1860,
    "maxYear": 2035,
    "figures": [
      "molecularLattice",
      "opticalPrism",
      "doubleHelix"
    ],
    "venuesByEra": {
      "earlyModern": "Werner Coordination Theory / Z. Anorg. Chemie",
      "modern": "Inorganic Chemistry / Analytical Chemistry / JACS",
      "topOral": "Nobel Molecular Machines & Supramolecular Lecture"
    },
    "topicsEn": [
      "Light-Driven Unidirectional Catenane & Rotaxane Artificial Molecular Motors",
      "Nitrogenase Iron-Molybdenum Cofactor Mimics for Ambient Dinitrogen Reduction",
      "Single-Cell Orbitrap & Ion-Mobility Native Mass Spectrometry of Intact Megadalton Complexes",
      "Reticular Zeolitic Imidazolate & Covalent-Organic Frameworks Harvesting Desert Air Water"
    ],
    "topicsZh": [
      "光驱动单向旋转索烃轮烷人工分子马达与远离平衡态棘轮做功",
      "仿固氮酶铁钼辅因子配位簇合物温和条件下常温常压催化氮气还原",
      "完整百万道尔顿大分子复合物非变性离子淌度高分辨质谱解析",
      "网状化学多孔框架材料从极干旱沙漠空气中昼夜循环吸湿取水"
    ],
    "methodsEn": [
      "Single-Crystal X-Ray & Electron Diffraction",
      "Electrospray Orbitrap Tandem Mass Spectrometry",
      "EPR & Mössbauer Spin-State Spectroscopy"
    ],
    "methodsZh": [
      "微晶三维电子衍射与单晶衍射",
      "电喷雾静电场轨道阱串联质谱",
      "顺磁共振与穆斯堡尔价态谱学"
    ],
    "objectsEn": [
      "Mechanically Interlocked Rotaxanes & Catenanes",
      "High-Spin Bioinorganic Metalloenzyme Cores",
      "Reticular Porous Framework Crystals"
    ],
    "objectsZh": [
      "机械互锁轮烷与索烃分子机器",
      "生物无机金属酶多核活性簇",
      "网状多孔配位聚合物单晶"
    ],
    "axisBias": [
      12,
      16,
      15,
      13,
      14,
      9
    ]
  },
  {
    "id": "earth_oce",
    "code": "earth.OC",
    "category": "Earth & Chemistry",
    "nameEn": "Oceanography, Marine Circulation, Glaciology & Cryosphere",
    "nameZh": "海洋学、大洋环流、冰川极地科学与冰冻圈",
    "minYear": 1770,
    "maxYear": 2035,
    "figures": [
      "climateSpiral",
      "manifoldTopology",
      "evolutionTree"
    ],
    "venuesByEra": {
      "earlyModern": "Franklin Gulf Stream Chart / HMS Challenger Deep-Sea Reports",
      "modern": "J. Physical Oceanography / The Cryosphere / Nature Geoscience",
      "topOral": "Sverdrup Gold Medal & Seligman Glaciology Lecture"
    },
    "topicsEn": [
      "Atlantic Meridional Overturning Circulation (AMOC) Early-Warning Salt-Advection Tipping",
      "Marine Ice-Sheet Grounding-Line Instability in West Antarctica’s Thwaites Glacier",
      "Autonomous Biogeochemical Argo Float Arrays Mapping Twilight-Zone Biological Carbon Pumps",
      "Hydrothermal Serpentinization Lost-City Alkaline Vents & Abiotic Prebiotic Gradients"
    ],
    "topicsZh": [
      "大西洋经向翻转环流盐度平流反馈早期失稳信号与淡水强迫临界点",
      "西南极海基冰盖接地线后退海洋冰崖不稳定性与全球海平面贡献量化",
      "全球自主剖面浮标网观测大洋弱光层生物碳泵沉降通量与脱氧扩张",
      "深海碱性热液喷口蛇纹石化质子梯度与前生命非生物有机合成环境"
    ],
    "methodsEn": [
      "Autonomous Biogeochemical Argo Profiling",
      "InSAR Satellite Ice-Velocity Interferometry",
      "Eddy-Resolving Primitive-Equation Ocean Models"
    ],
    "methodsZh": [
      "全球自主升降剖面浮标连续观测",
      "星载合成孔径雷达干涉冰流测速",
      "涡分辨率大洋原始方程数值模拟"
    ],
    "objectsEn": [
      "Thermohaline Deep-Water Formation Gyres",
      "Antarctic Grounding-Line Ice Shelves",
      "Abyssal Hydrothermal Vent Ecosystems"
    ],
    "objectsZh": [
      "温盐深层水下沉翻转环流带",
      "南极冰架底部接地线融化腔",
      "深海热液喷口化能自养群落"
    ],
    "axisBias": [
      11,
      15,
      17,
      12,
      14,
      11
    ]
  },
  {
    "id": "earth_geo",
    "code": "earth.GL",
    "category": "Earth & Chemistry",
    "nameEn": "Structural Geology, Seismology, Volcanology & Mineralogy",
    "nameZh": "构造地质学、地震学、火山学与矿物岩石学",
    "minYear": 132,
    "maxYear": 2035,
    "figures": [
      "climateSpiral",
      "manifoldTopology",
      "molecularLattice"
    ],
    "venuesByEra": {
      "ancient": "Zhang Heng Houfeng Didong Yi Seismoscope Chronicle",
      "earlyModern": "Steno Superposition Prodromus / Hutton Theory of the Earth",
      "modern": "Geology / Earth Planet. Sci. Lett. (EPSL) / JGR Solid Earth",
      "topOral": "Wollaston & Penrose Geology Medal Lecture"
    },
    "topicsEn": [
      "Slow-Slip Episodic Tremor Events & Distributed Acoustic Fiber Sensing Along Subduction Megathrusts",
      "Large Low-Shear-Velocity Mantle Superplumes Linking Core-Mantle Boundary to Flood Basalts",
      "Hadean Detrital Zircon (>4.3 Ga) Oxygen Isotopes Proving Early Liquid Hydrospheres",
      "Muon Radiography & Tilt-InSAR Magma-Chamber Pressurization Forecasting Eruptions"
    ],
    "topicsZh": [
      "俯冲带断层慢滑移非火山颤动事件与海底光缆分布式声学应变地震预警",
      "核幔边界大低剪切波速超级地幔柱驱动大火成岩省与超大陆裂解动力学",
      "冥古宙四十三亿年碎屑锆石氧同位素揭示早期地球液态水圈与大陆地壳起源",
      "宇宙线缪子透视成像与形变雷达联合反演活火山浅部岩浆房增压喷发前兆"
    ],
    "methodsEn": [
      "Distributed Acoustic Sensing (DAS) Fiber Arrays",
      "SHRIMP U-Pb Zircon Geochronology",
      "Full-Waveform Adjoint Seismic Tomography"
    ],
    "methodsZh": [
      "通信光缆分布式声波应变密集阵列",
      "离子探针锆石微区铀铅同位素定年",
      "伴随全波形三维地震层析反演"
    ],
    "objectsEn": [
      "Subduction-Zone Asperity Fault Patches",
      "Hadean Jack-Hills Zircon Crystals",
      "Core-Mantle Ultra-Low-Velocity Zones"
    ],
    "objectsZh": [
      "俯冲带大地震闭锁凹凸体断层面",
      "冥古宙古老锆石微区包裹体",
      "核幔边界超低速部分熔融带"
    ],
    "axisBias": [
      11,
      15,
      16,
      12,
      13,
      10
    ]
  },
  {
    "id": "earth_hyd",
    "code": "earth.HY",
    "category": "Earth & Chemistry",
    "nameEn": "Hydrology, Atmospheric Chemistry, Ozone & Water Resources",
    "nameZh": "水文学、大气化学、臭氧层保护与水资源科学",
    "minYear": 1850,
    "maxYear": 2035,
    "figures": [
      "climateSpiral",
      "molecularLattice",
      "scalingCurve"
    ],
    "venuesByEra": {
      "earlyModern": "Darcy Les Fontaines Publiques de Dijon / Tyndall Vapor Absorption",
      "modern": "Water Resources Research / Atmos. Chem. Phys. / Nature Water",
      "topOral": "Stockholm Water Prize & Crutzen Atmospheric Lecture"
    },
    "topicsEn": [
      "GRACE Twin-Satellite Gravimetry Tracking Transboundary Aquifer Groundwater Depletion",
      "Secondary Organic Aerosol Cloud-Condensation Nuclei & Tropospheric Hydroxyl Radical Budgets",
      "Antarctic Stratospheric Ozone Recovery Following Montreal-Protocol Halocarbon Phase-Out",
      "Atmospheric Rivers, Flash-Drought Land-Atmosphere Feedbacks & Virtual-Water Trade Flows"
    ],
    "topicsZh": [
      "双星重力卫星时变重力场定量揭示全球跨界深层含水层地下水超采亏空",
      "大气挥发性有机物二次有机气溶胶成核增长与云凝结核辐射间接强迫",
      "蒙特利尔议定书淘汰氟氯烃后南极平流层臭氧空洞恢复归因观测证据",
      "大气长河极端暴雨输运通道、骤旱陆气土壤湿度反馈与全球虚拟水贸易流动"
    ],
    "methodsEn": [
      "Satellite Gravity-Recovery Anomaly Inversion",
      "Proton-Transfer-Reaction Aerosol Mass Spec",
      "Distributed Catchment Ecohydrological Modeling"
    ],
    "methodsZh": [
      "星间激光测距时变重力反演水储量",
      "质子转移反应气溶胶在线质谱",
      "分布式流域生态水文耦合模型"
    ],
    "objectsEn": [
      "Confined Alluvial Groundwater Aquifers",
      "Polar Stratospheric Nitric-Acid Clouds",
      "Biogenic Monoterpene Aerosol Plumes"
    ],
    "objectsZh": [
      "承压冲积平原深层地下水库",
      "极地平流层冰晶异相催化云",
      "森林源单萜二次有机气溶胶羽流"
    ],
    "axisBias": [
      11,
      16,
      17,
      13,
      15,
      11
    ]
  },
  {
    "id": "earth_pla",
    "code": "astro-ph.EP",
    "category": "Earth & Chemistry",
    "nameEn": "Planetary Science, Meteoritics, Exoplanets & Astrobiology",
    "nameZh": "行星科学、陨石地球化学、太阳系探测与天体生物学",
    "minYear": 1950,
    "maxYear": 2035,
    "figures": [
      "celestialOrbits",
      "climateSpiral",
      "molecularLattice"
    ],
    "venuesByEra": {
      "modern": "Icarus / Planetary Science Journal / Nature Astronomy / Science",
      "topOral": "Kuiper Prize & Carl Sagan Medal Lecture"
    },
    "topicsEn": [
      "Returned Carbonaceous Asteroid Samples (Bennu & Ryugu) Bearing Prebiotic Nucleobases & Phosphates",
      "Subsurface Tidal-Heated Liquid Oceans & Plume Biosignature Chemistry on Enceladus and Europa",
      "JWST Transmission Spectroscopy of Temperate Rocky Exoplanet Secondary Atmospheres",
      "Kinetic Impactor Momentum Transfer (DART) Deflecting Binary Asteroid Orbital Periods"
    ],
    "topicsZh": [
      "小行星原位采样返回碳质球粒物质检出全套核碱基、手性氨基酸与富磷水蚀矿物",
      "土卫二与木卫二潮汐加热冰下全球液态海洋冰羽喷流宜居能量与有机分子表征",
      "空间红外望远镜透射光谱探测宜居带岩质系外行星次生大气二氧化碳与水汽",
      "动能撞击器动量传递成倍改变双小行星伴星公转周期的行星防御实证试验"
    ],
    "methodsEn": [
      "NanoSIMS Presolar-Grain Isotope Mapping",
      "Exoplanet Transit & Phase-Curve Retrieval",
      "Smoothed-Particle Giant-Impact Hydrocodes"
    ],
    "methodsZh": [
      "纳米二次离子质谱前太阳晶粒分析",
      "系外行星凌星透射光谱贝叶斯反演",
      "光滑粒子流体巨型撞击数值仿真"
    ],
    "objectsEn": [
      "CI/CM Carbonaceous Chondrite Regoliths",
      "Icy-Moon Subsurface Brine Oceans",
      "Hot-Jupiter & Sub-Neptune Atmospheres"
    ],
    "objectsZh": [
      "原始碳质小行星风化层返样",
      "外太阳系冰卫星地下咸水海洋",
      "亚海王星与超级地球大气层"
    ],
    "axisBias": [
      14,
      15,
      16,
      14,
      14,
      16
    ]
  },
  {
    "id": "for_ecol",
    "code": "ecol.CS",
    "category": "Earth & Chemistry",
    "nameEn": "Conservation Biology, Ecosystem Ecology, Forestry & Biodiversity",
    "nameZh": "生态学、保护生物学、森林碳汇与生物多样性",
    "minYear": 1866,
    "maxYear": 2035,
    "figures": [
      "evolutionTree",
      "climateSpiral",
      "distributedRing"
    ],
    "venuesByEra": {
      "earlyModern": "Haeckel Generelle Morphologie (Oecologie) / Warming Plantesamfund",
      "modern": "Ecology Letters / Conservation Biology / Nature Ecology & Evolution",
      "topOral": "E.O. Wilson & Tyler Environmental Prize Lecture"
    },
    "topicsEn": [
      "Trophic Rewilding Apex-Predator Cascades Restoring Riparian Carbon & Vegetation",
      "Global 30×30 Connected Habitat Corridors & Environmental-DNA (eDNA) River Biodiversity",
      "Amazonian Evapotranspiration Tipping Points & Old-Growth Mycorrhizal Carbon Resilience",
      "Pollinator Mutualistic Network Nestedness & Agroecological Hedgerow Refugia"
    ],
    "topicsZh": [
      "顶级捕食者重引入营养级联效应修复河岸植被更新与生态系统固碳功能",
      "全球生态廊道连通性优化规划与水体环境 DNA 宏条形码无损生物多样性普查",
      "亚马逊雨林蒸腾降水自维持干旱退化临界点与原始老龄林地下菌根碳库韧性",
      "传粉昆虫-显花植物互惠网络嵌套结构稳定性与农田生境廊道庇护效应"
    ],
    "methodsEn": [
      "Environmental-DNA Metabarcoding Surveys",
      "Mark-Recapture Occupancy & Species-Area Modeling",
      "LiDAR Forest Canopy Biomass Mapping"
    ],
    "methodsZh": [
      "环境水土游离 DNA 宏条形码监测",
      "标志重捕占域模型与种面积关系拟合",
      "机载激光雷达森林三维冠层生物量反演"
    ],
    "objectsEn": [
      "Fragmented Tropical Rainforest Landscapes",
      "Keystone Predator-Herbivore Food Webs",
      "Coral-Reef Symbiodinium Holobionts"
    ],
    "objectsZh": [
      "破碎化热带雨林生境斑块",
      "关键种捕食者-食草动物食物网",
      "造礁珊瑚-虫黄藻共生全生物体"
    ],
    "axisBias": [
      12,
      14,
      16,
      15,
      15,
      14
    ]
  },
  {
    "id": "fin_mkt",
    "code": "q-fin.PR",
    "category": "Economics, Finance & Management",
    "nameEn": "Financial Economics, Asset Pricing, Derivatives & Microstructure",
    "nameZh": "金融经济学、资产定价、期权衍生品与市场微观结构",
    "minYear": 1900,
    "maxYear": 2035,
    "figures": [
      "scalingCurve",
      "supplyDemandNash",
      "distributedRing"
    ],
    "venuesByEra": {
      "modern": "Journal of Finance / J. Financial Economics / Rev. Financial Studies",
      "topOral": "Fischer Black Prize & Nobel Asset-Pricing Lecture"
    },
    "topicsEn": [
      "Automated Market-Maker Constant-Function Liquidity Provision & Adverse Arbitrage Loss",
      "Factor-Zoo Shrinkage via High-Dimensional Stochastic Discount-Factor Regularization",
      "Rough-Volatility Fractional Brownian Order-Flow & Flash-Crash Limit-Order-Book Fragility",
      "Climate Transition-Risk Carbon Premia & Greenium Yield Spreads in Sovereign Debt"
    ],
    "topicsZh": [
      "恒定函数自动做市商流动性供给几何与知情套利逆向选择损耗解析",
      "高维因子动物园收缩正则化与随机贴现因子样本外定价核估计",
      "粗糙波动率分数布朗订单流长记忆与高频限价订单簿闪崩流动性枯竭",
      "气候转型风险碳溢价因子与绿色债券收益率利差横截面实证检验"
    ],
    "methodsEn": [
      "Risk-Neutral Martingale Measure Pricing",
      "Fama-MacBeth Cross-Sectional Factor Regressions",
      "High-Frequency Limit-Order Hawkes Processes"
    ],
    "methodsZh": [
      "风险中性等价鞅测度无套利定价",
      "跨期横截面两步风险溢价回归",
      "高频限价订单流自激点过程建模"
    ],
    "objectsEn": [
      "Limit-Order-Book Bid-Ask Queues",
      "Cross-Sectional Equity Factor Portfolios",
      "Contingent Option Volatility Surfaces"
    ],
    "objectsZh": [
      "高频电子限价订单簿买卖队列",
      "股票横截面多因子特征组合",
      "期权隐含波动率微笑曲面"
    ],
    "axisBias": [
      11,
      16,
      16,
      12,
      16,
      12
    ]
  },
  {
    "id": "econ_mac",
    "code": "econ.MC",
    "category": "Economics, Finance & Management",
    "nameEn": "Macroeconomics, Monetary Policy, Central Banking & Crises",
    "nameZh": "宏观经济学、货币银行政策、经济周期与金融危机",
    "minYear": 1752,
    "maxYear": 2035,
    "figures": [
      "scalingCurve",
      "supplyDemandNash",
      "distributedRing"
    ],
    "venuesByEra": {
      "earlyModern": "Hume Of Money / Thornton Paper Credit & Keynes General Theory",
      "modern": "American Economic Review / QJE / J. Monetary Economics",
      "topOral": "NBER Macroeconomics Annual / Nobel Macro Lecture"
    },
    "topicsEn": [
      "Heterogeneous-Agent New Keynesian (HANK) Hand-to-Mouth Monetary Transmission",
      "Financial-Accelerator Balance-SheetRuns, Shadow Banking & Macroprudential Leverage Caps",
      "Zero-Lower-Bound Forward Guidance, Quantitative Easing & Fiscal-Theory Inflation Surges",
      "Endogenous R&D Creative-Destruction Growth Under Automation & Demographic Aging"
    ],
    "topicsZh": [
      "异质性代理人新凯恩斯模型边际消费倾向分布与货币政策财富传导渠道",
      "银行资产负债表期限错配挤兑、金融加速器效应与宏观审慎逆周期资本缓冲",
      "零利率下限前瞻性指引、量化宽松资产购买与供给冲击通胀预期锚定机制",
      "自动化技术替代与人口老龄化约束下的熊彼特创造性破坏内生经济增长"
    ],
    "methodsEn": [
      "High-Frequency FOMC Monetary-Shock Identification",
      "Sequence-Space Jacobian HANK Solvers",
      "Structural Vector Autoregression (SVAR)"
    ],
    "methodsZh": [
      "央行议息窗口高频利率期货外生冲击识别",
      "序列空间雅可比异质代理人均衡求解",
      "结构向量自回归脉冲响应分解"
    ],
    "objectsEn": [
      "Household Liquid-Illiquid Balance Sheets",
      "Yield-Curve Term Premia & Sovereign Debt",
      "Interbank Repo & Central-Bank Reserves"
    ],
    "objectsZh": [
      "家庭流动性与非流动性资产负债表",
      "国债收益率期限结构与准备金池",
      "银行间回购拆借与信贷周期面板"
    ],
    "axisBias": [
      12,
      15,
      15,
      13,
      17,
      13
    ]
  },
  {
    "id": "econ_int",
    "code": "econ.IT",
    "category": "Economics, Finance & Management",
    "nameEn": "International Trade, Global Supply Chains & Exchange Rates",
    "nameZh": "国际贸易、全球价值链、汇率金融与产业政策",
    "minYear": 1817,
    "maxYear": 2035,
    "figures": [
      "supplyDemandNash",
      "distributedRing",
      "scalingCurve"
    ],
    "venuesByEra": {
      "earlyModern": "Ricardo Principles Ch. VII / Ohlin Interregional Trade",
      "modern": "J. International Economics / AER / Econometrica",
      "topOral": "Ohlin Lecture & Krugman Trade Geography Monograph"
    },
    "topicsEn": [
      "Quantitative Multi-Sector Global Value-Chain Input-Output Geopolitical Decoupling Welfare",
      "Melitz Heterogeneous-Firm Export Selection, Tariff Pass-Through & Local Labor-Market Adjustment",
      "Dominant-Currency Dollar Invoicing, Global Financial Cycles & Trilemma Capital Controls",
      "Carbon-Border Adjustment Tariffs & Critical-Mineral Supply-Chain Bottleneck Resilience"
    ],
    "topicsZh": [
      "多部门全球投入产出价值链一般均衡模型量化地缘贸易重组福利损益",
      "异质性企业出口自选择效应、关税完全转嫁与制造业区域劳动力市场长期调整",
      "美元主导计价货币黏性定价、全球金融周期溢出与不可能三角资本流动管理",
      "碳边境调节机制防止碳泄漏效应与关键矿产供应链网络瓶颈去风险化评估"
    ],
    "methodsEn": [
      "Exact-Hat Algebra Gravity General Equilibrium",
      "Shift-Share Bartik Import-Exposure IV",
      "Customs Firm-Product-Destination Microdata"
    ],
    "methodsZh": [
      "精确帽代数引力一般均衡反事实模拟",
      "份额移动行业进口冲击工具变量法",
      "海关企业-产品-目的国微观交易分析"
    ],
    "objectsEn": [
      "Multi-Country Input-Output Value Chains",
      "Bilateral Gravity Trade & Tariff Flows",
      "Currency-Invoiced Customs Shipments"
    ],
    "objectsZh": [
      "跨国多部门投入产出增加值贸易网",
      "双边引力贸易流量与关税税目表",
      "计价货币微观海关进出口提单"
    ],
    "axisBias": [
      11,
      15,
      16,
      13,
      15,
      11
    ]
  },
  {
    "id": "econ_dev",
    "code": "econ.DV",
    "category": "Economics, Finance & Management",
    "nameEn": "Development Economics, Poverty Alleviation & Human Capital",
    "nameZh": "发展经济学、减贫实验、人力资本与制度增长",
    "minYear": 1950,
    "maxYear": 2035,
    "figures": [
      "clinicalKaplan",
      "supplyDemandNash",
      "scalingCurve"
    ],
    "venuesByEra": {
      "modern": "QJE / Econometrica / J. Development Economics / AER",
      "topOral": "Nobel Poverty-Alleviation RCT Lecture / BREAD Plenary"
    },
    "topicsEn": [
      "Ten-Year Persistence of Ultra-Poor Graduation Productive-Asset & Coaching Transfers",
      "Unconditional Mobile-Money Cash Transfers, General-Equilibrium Village Multipliers & Nutrition",
      "Satellite Nighttime-Light & Daytime Imagery Deep Mapping of Sub-District Poverty Dynamics",
      "Teaching-at-the-Right-Level Pedagogical RCTs Closing Foundational Literacy & Numeracy Gaps"
    ],
    "topicsZh": [
      "极端贫困户生产性资产加技能辅导“毕业计划”十年追踪持久脱贫效应",
      "无条件移动货币现金转移支付的村庄一般均衡财政乘数与儿童营养获益",
      "融合夜间灯光与日间遥感影像高空间分辨率动态测绘县乡级减贫轨迹",
      "按学生实际水平分组教学随机对照试验弥合发展中国家基础读写算学鸿沟"
    ],
    "methodsEn": [
      "Cluster-Randomized Multi-Arm Village Trials",
      "Spatial Regression-Discontinuity Colonial Borders",
      "High-Frequency Household Consumption Diaries"
    ],
    "methodsZh": [
      "村庄整群随机多臂对照田野实验",
      "历史行政边界空间断点回归识别",
      "高频农户收支消费追踪日记调查"
    ],
    "objectsEn": [
      "Ultra-Poor Rural Asset-Transfer Cohorts",
      "Sub-National Nighttime Luminosity Grids",
      "Primary-School Foundational Learning Classrooms"
    ],
    "objectsZh": [
      "极端贫困农村生计扶持随访家庭",
      "全球夜间灯光与高分遥感网格",
      "发展中国家基础教育干预学校样本"
    ],
    "axisBias": [
      12,
      16,
      17,
      14,
      17,
      14
    ]
  },
  {
    "id": "acct_aud",
    "code": "bus.AC",
    "category": "Economics, Finance & Management",
    "nameEn": "Accounting, Actuarial Science, Auditing & Fiscal Ledgers",
    "nameZh": "会计学、复式簿记史、精算保险与审计治理",
    "minYear": -3200,
    "maxYear": 2035,
    "figures": [
      "cuneiformGrid",
      "supplyDemandNash",
      "scalingCurve"
    ],
    "venuesByEra": {
      "ancient": "Uruk Clay Bullae Accounting Tokens / Hammurabi Merchant Receipts",
      "earlyModern": "Pacioli Summa Double-Entry Tractatus / Halley Breslau Life-Annuity Table",
      "modern": "The Accounting Review / J. Accounting & Economics / ASTIN Bulletin",
      "topOral": "Pacioli & Actuarial Cramér Medal Lecture"
    },
    "topicsEn": [
      "Natural-Capital & Scope-3 Supply-Chain Carbon Balance-Sheet Liability Recognition",
      "Benford-Law & Graph-Neural Detection of Multi-Tier Related-Party Earnings Manipulation",
      "Extreme-Value Catastrophe Reinsurance Pricing Under Non-Stationary Wildfire & Flood Tail Risk",
      "Fair-Value Intangibles Accounting vs. R&D Expensing Distortions in Knowledge Economies"
    ],
    "topicsZh": [
      "自然资本耗竭与供应链范围三碳排放负债并入企业资产负债表核算准则",
      "基于关联交易资金闭环图谱的财务舞弊盈余操纵识别与审计独立性实证",
      "非平稳极端野火洪灾重尾风险下的巨灾再保险极值精算定价与偿付能力模型",
      "知识经济研发无形资产资本化与费用化会计失真对长期创新投入的扭曲"
    ],
    "methodsEn": [
      "Accrual-vs-Cash Discretionary Earnings Models",
      "Extreme-Value Copula Ruin-Probability Calculus",
      "Cryptographic Zero-Knowledge Proof-of-Reserves"
    ],
    "methodsZh": [
      "应计项目与真实盈余管理操纵分离模型",
      "极值连接函数破产概率精算理论",
      "零知识默克尔树准备金可验证审计"
    ],
    "objectsEn": [
      "Audited Public-Company 10-K Ledger Filings",
      "Catastrophe Reinsurance Loss-Triangle Tranches",
      "Intangible R&D & Carbon Asset Accounts"
    ],
    "objectsZh": [
      "上市公司经审计财务报表附注库",
      "巨灾再保险未决赔款流量三角形",
      "研发无形资产与碳排放权账户"
    ],
    "axisBias": [
      9,
      17,
      15,
      14,
      12,
      8
    ]
  },
  {
    "id": "mgmt_org",
    "code": "bus.OR",
    "category": "Economics, Finance & Management",
    "nameEn": "Management, Organizational Theory, Strategy & Supply Chains",
    "nameZh": "管理学、组织行为学、创新战略与供应链韧性",
    "minYear": 1911,
    "maxYear": 2035,
    "figures": [
      "distributedRing",
      "supplyDemandNash",
      "scalingCurve"
    ],
    "venuesByEra": {
      "modern": "Management Science / Administrative Science Quarterly / Strategic Mgmt. J.",
      "topOral": "Herbert Simon & Drucker Strategy Monograph"
    },
    "topicsEn": [
      "Psychological Safety, Hybrid Remote Coordination & Human-AI Teaming Productivity RCTs",
      "Multi-Tier Supply-Chain Bullwhip Amplification & Network Rerouting Under Geopolitical Shocks",
      "Ambidextrous Exploration-Exploitation Governance Surviving Disruptive Platform Transitions",
      "Structured Management-Practice Field Experiments Raising Manufacturing Plant Productivity"
    ],
    "topicsZh": [
      "团队心理安全感、混合远程异步协作与人机协同决策生产率随机对照田野实验",
      "多级供应链网络牛鞭效应信息放大抑制与断供冲击下拓扑冗余重路由韧性",
      "探索与利用双元组织架构跨越颠覆性技术S曲线的战略转型存活实证",
      "结构化现代管理实践干预提升制造业工厂全要素生产率与质量良率实验"
    ],
    "methodsEn": [
      "World-Management-Survey Randomized Firm Trials",
      "Multi-Echelon Inventory Stochastic Programming",
      "Organizational Network Email/Commit Graph Analysis"
    ],
    "methodsZh": [
      "跨国企业管理实践随机干预试验",
      "多级库存牛鞭效应随机动态规划",
      "组织内部协作网络拓扑中心度分析"
    ],
    "objectsEn": [
      "Multi-Tier Semiconductor & Auto Supply Webs",
      "R&D Exploration vs. Exploitation Business Units",
      "Cross-Functional Software & Hospital Teams"
    ],
    "objectsZh": [
      "多级跨国芯片与汽车供应链网络",
      "双元研发探索与成熟业务部门",
      "跨职能研发与医院手术协作团队"
    ],
    "axisBias": [
      11,
      13,
      15,
      15,
      15,
      13
    ]
  },
  {
    "id": "econ_beh",
    "code": "econ.BH",
    "category": "Economics, Finance & Management",
    "nameEn": "Behavioral & Experimental Economics, Nudges & Market Psychology",
    "nameZh": "行为与实验经济学、助推架构与跨期选择偏差",
    "minYear": 1953,
    "maxYear": 2035,
    "figures": [
      "supplyDemandNash",
      "neuronSpike",
      "scalingCurve"
    ],
    "venuesByEra": {
      "modern": "AER / QJE / Econometrica / Management Science",
      "topOral": "Vernon Smith & Kahneman-Thaler Behavioral Lecture"
    },
    "topicsEn": [
      "Cognitive-Scarcity Bandwidth Taxes Under Poverty & Automated Default Choice Architecture",
      "Rational Inattention, Salience Shrouded Fees & Algorithmic Dark-Pattern Consumer Welfare Loss",
      "Mega-Study Tournament Field Experiments Comparing dozens of Simultaneous Behavioral Nudges",
      "Social-Signaling Prosociality, Narratives & Motivated Reasoning in Economic Expectations"
    ],
    "topicsZh": [
      "贫困稀缺心智带宽税实验证据与默认选项助推架构提升长期储蓄参保率",
      "理性疏忽注意力约束、隐蔽附加费显著性扭曲与算法暗黑模式消费者福利损失",
      "万人级“巨型研究”同场并行赛马对比数十种行为助推干预的真实持久效应量",
      "社会形象信号动机、经济叙事传染与有动机推理对宏观通胀消费预期的塑造"
    ],
    "methodsEn": [
      "Incentive-Compatible Induced-Value Lab Markets",
      "Multi-Arm Mega-Study Field Randomization",
      "Structural Quasi-Hyperbolic (β-δ) Estimation"
    ],
    "methodsZh": [
      "激励相容诱导价值实验室双边市场",
      "数十干预组并行巨型田野随机试验",
      "准双曲贴现参数结构计量估计"
    ],
    "objectsEn": [
      "401(k) & Organ-Donor Default Enrollment Rolls",
      "Ultimatum, Trust & Public-Goods Lab Markets",
      "Shrouded Retail & Credit-Card Fee Contracts"
    ],
    "objectsZh": [
      "养老金与器官捐献默认参保登记库",
      "最后通牒与公共品博弈实验市场",
      "隐蔽附加费信用卡与零售定价合约"
    ],
    "axisBias": [
      14,
      15,
      15,
      16,
      17,
      17
    ]
  },
  {
    "id": "econ_urb",
    "code": "econ.UR",
    "category": "Economics, Finance & Management",
    "nameEn": "Urban, Regional, Housing, Transport & Environmental Economics",
    "nameZh": "城市与区域经济学、住房交通与环境碳定价",
    "minYear": 1826,
    "maxYear": 2035,
    "figures": [
      "supplyDemandNash",
      "climateSpiral",
      "distributedRing"
    ],
    "venuesByEra": {
      "earlyModern": "Von Thünen Isolated State Land-Rent Rings / Pigou Welfare Externalities",
      "modern": "J. Urban Economics / J. Public Economics / JAERE / QJE",
      "topOral": "Nordhaus Climate-Economy & Glaeser Urban Lecture"
    },
    "topicsEn": [
      "Spatial General-Equilibrium Commuting Models Quantifying Zoning Housing-Supply Restrictions",
      "Social Cost of Carbon Integrated Assessment & Cap-and-Trade vs. Pigouvian Carbon Taxes",
      "Congestion-Pricing Cordon Tolls, High-Speed Rail Market Access & Agglomeration Spillovers",
      "Neighborhood Opportunity Atlases & Moving-to-Opportunity Childhood Intergenerational Gains"
    ],
    "topicsZh": [
      "空间一般均衡通勤引力模型量化土地容积率管制对房价飙升与总量生产率拖累",
      "碳社会成本气候-经济综合评估模型与庇古碳税及总量控制碳交易市场效率比较",
      "核心区拥堵费定价弹性、高铁网络市场可达性重构与知识密集产业集聚外部性",
      "社区成长环境因果效应图谱与迁居高机会社区对低收入家庭儿童成年收入的长远提升"
    ],
    "methodsEn": [
      "Quantitative Spatial Commuting Gravity Equilibrium",
      "Dynamic Integrated Climate-Economy (DICE) Optimization",
      "Boundary-Discontinuity School/Zoning Valuation"
    ],
    "methodsZh": [
      "定量空间通勤引力一般均衡模型",
      "气候-经济动态综合评估最优路径求解",
      "学区与规划边界特征房价断点回归"
    ],
    "objectsEn": [
      "Cellphone & Census Bilateral Commuting Matrices",
      "Emissions-Trading Allowance Auction Markets",
      "Metropolitan Land-Use & Floor-Area Caps"
    ],
    "objectsZh": [
      "都市圈双边通勤流量与地价梯度",
      "碳排放配额拍卖与交易市场",
      "大都市住宅用地管制与容积率上限"
    ],
    "axisBias": [
      12,
      15,
      16,
      14,
      15,
      13
    ]
  },
  {
    "id": "pol_gov",
    "code": "pol.GV",
    "category": "Society, Law & Governance",
    "nameEn": "Political Science, Comparative Institutions, Voting & Statecraft",
    "nameZh": "政治学、比较政体制度、投票选择与国家治理",
    "minYear": -500,
    "maxYear": 2035,
    "figures": [
      "distributedRing",
      "supplyDemandNash",
      "euclideanProof"
    ],
    "venuesByEra": {
      "ancient": "Aristotle Athenaion Politeia / Shangjunshu & Hanfeizi Statecraft",
      "earlyModern": "Montesquieu Spirit of Laws / Condorcet Jury & Borda Voting Memoirs",
      "modern": "American Political Science Review (APSR) / AJPS / World Politics",
      "topOral": "Johan Skytte Prize in Political Science Lecture"
    },
    "topicsEn": [
      "Affective Partisan Polarization, Gerrymandering Markov-Chain Audits & Ranked-Choice Moderation",
      "State Fiscal-Administrative Capacity, Meritocratic Bureaucracy & Public-Service Delivery RCTs",
      "Citizen Deliberative Mini-Publics & Quadratic/Liquid Voting Overcoming Collective Gridlock",
      "Information Autocracy, Digital Censorship Friction & Authoritarian Responsiveness Paradoxes"
    ],
    "topicsZh": [
      "情感极化不对称敌意机制、选区划分马尔可夫链蒙特卡洛不公审计与排序复选温和化效应",
      "国家财政汲取与基层行政能力建设、文官绩效激励及公共服务最后一公里随机实验",
      "随机抽样公民协商议事团化解极化议题僵局与偏好看重投票机制实验",
      "信息细微摩擦审查对公共集体行动的选择性阻断与基层政务回应性治理悖论"
    ],
    "methodsEn": [
      "Markov-Chain Redistricting Ensemble Audits",
      "Close-Election Regression Discontinuity",
      "Conjoint Multi-Attribute Voter-Choice Surveys"
    ],
    "methodsZh": [
      "选区重划马尔可夫链随机系综审计",
      "微弱票差胜选断点回归因果识别",
      "联合实验多维候选人偏好拆解调查"
    ],
    "objectsEn": [
      "Legislative Roll-Call Ideal-Point Matrices",
      "Single-Member vs. Proportional Electoral Rules",
      "Street-Level Bureaucratic Service Agencies"
    ],
    "objectsZh": [
      "议会唱名表决意识形态理想点矩阵",
      "多数决与比例代表选举制度跨国面板",
      "基层公共服务行政执行科层机构"
    ],
    "axisBias": [
      12,
      14,
      14,
      15,
      15,
      15
    ]
  },
  {
    "id": "int_rel",
    "code": "pol.IR",
    "category": "Society, Law & Governance",
    "nameEn": "International Relations, Diplomacy, Peace Studies & Strategy",
    "nameZh": "国际关系、外交史、冲突调解与大战略研究",
    "minYear": -431,
    "maxYear": 2035,
    "figures": [
      "supplyDemandNash",
      "distributedRing",
      "cuneiformGrid"
    ],
    "venuesByEra": {
      "ancient": "Thucydides Peloponnesian War / Sunzi & Kautilya Mandala Diplomacy",
      "earlyModern": "Grotius Law of War and Peace / Kant Perpetual Peace & Clausewitz Vom Kriege",
      "modern": "International Organization / International Security / World Politics",
      "topOral": "Grawemeyer World Order & Peace Research Lecture"
    },
    "topicsEn": [
      "Weaponized Interdependence over Chokepoint Financial & Semiconductor Hub Networks",
      "Bargaining Failure Under Rapid Power Shifts, Audience Costs & Cyber Escalation Thresholds",
      "UN Peacekeeping Deployment Grid-Cell Efficacy Reducing Civilian Battle Deaths After Civil Wars",
      "Polycentric Climate Clubs, Sovereign Debt Restructuring & Global Commons Treaty Verification"
    ],
    "topicsZh": [
      "不对称全球金融结算与芯片技术中枢网络的“相互依赖武器化”咽喉博弈机制",
      "权力快速转移期的承诺难题、国内观众成本信号与网络太空灰色地带升级阈值",
      "联合国维和部队网格级驻扎显著降低内战停火后平民伤亡与战火复燃实证评估",
      "气候俱乐部激励相容减排同盟设计与全球公地军控核查透明信任机制"
    ],
    "methodsEn": [
      "Fearon Bargaining-Range & Costly-Signaling Games",
      "Geo-Referenced Conflict Event (UCDP/ACLED) Panels",
      "Declassified Diplomatic-Cable Archival Process Tracing"
    ],
    "methodsZh": [
      "危机讨价还价区间与高成本信号博弈",
      "地理编码冲突事件时空面板计量",
      "解密外交电报与内阁纪要过程追踪"
    ],
    "objectsEn": [
      "Asymmetric Hub-and-Spoke Alliance & Trade Webs",
      "Post-Civil-War Ceasefire Buffer Zones",
      "Nuclear & Emerging-Tech Arms-Control Regimes"
    ],
    "objectsZh": [
      "中枢辐射型全球贸易金融技术网络",
      "内战后维和缓冲区与停火协议",
      "战略军控核查与多边条约体系"
    ],
    "axisBias": [
      12,
      12,
      13,
      16,
      15,
      16
    ]
  },
  {
    "id": "edu_ped",
    "code": "edu.PD",
    "category": "Society, Law & Governance",
    "nameEn": "Education, Pedagogy, Learning Sciences & Human Development",
    "nameZh": "教育学、学习科学、儿童认知发展与教学法",
    "minYear": -500,
    "maxYear": 2035,
    "figures": [
      "neuronSpike",
      "scalingCurve",
      "distributedRing"
    ],
    "venuesByEra": {
      "ancient": "Analects Xueji Pedagogical Treatise / Quintilian Institutio Oratoria",
      "earlyModern": "Comenius Didactica Magna / Rousseau Émile & Montessori Method",
      "modern": "Review of Educational Research / J. Learning Sciences / Child Dev.",
      "topOral": "Yidan Prize & Piaget-Vygotsky Learning Lecture"
    },
    "topicsEn": [
      "Socratic AI Mastery Tutoring Approaching Bloom’s Two-Sigma One-on-One Learning Gains",
      "Early-Childhood Executive-Function Preschool Investments Yielding Multi-Decade Life Returns",
      "Desirable Difficulties: Retrieval Practice, Interleaved Spacing & Productive Failure Over Passive Rereading",
      "Growth-Mindset & Belonging Interventions Closing First-Generation STEM Persistence Gaps"
    ],
    "topicsZh": [
      "苏格拉底式启发自适应精熟辅导逼近布鲁姆一对一教学两西格玛学业跃升效应",
      "生命早期学前儿童执行功能与非认知品格教育投入的跨四十年高社会回报率追踪",
      "合意困难学习科学：主动提取练习、交错间隔与建设性失败远胜被动重复划线重读",
      "成长型思维与学术归属感简短干预缩小第一代大学生理工科缀学差距多校复现"
    ],
    "methodsEn": [
      "Multi-Site Classroom Cluster-Randomized Trials",
      "Item-Response-Theory Adaptive Psychometrics",
      "Multi-Decade Perry/Abecedarian Cohort Follow-Up"
    ],
    "methodsZh": [
      "多校班级整群随机对照教学实验",
      "项目反应理论自适应能力等值测验",
      "学前干预数十年成年结局纵向追踪"
    ],
    "objectsEn": [
      "Mastery-Based Adaptive Tutoring Classrooms",
      "Early-Childhood Bilingual & Numeracy Cohorts",
      "Metacognitive Retrieval-Practice Curricula"
    ],
    "objectsZh": [
      "精熟学习自适应启发辅导课堂",
      "早期儿童读写数感与执行功能队列",
      "元认知主动提取与交错练习课程"
    ],
    "axisBias": [
      12,
      14,
      15,
      17,
      15,
      14
    ]
  },
  {
    "id": "dem_geo",
    "code": "soc.DM",
    "category": "Society, Law & Governance",
    "nameEn": "Demography, Population Transitions, Migration & Human Geography",
    "nameZh": "人口学、生育转型、全球迁徙与人文地理学",
    "minYear": 1662,
    "maxYear": 2035,
    "figures": [
      "scalingCurve",
      "climateSpiral",
      "distributedRing"
    ],
    "venuesByEra": {
      "earlyModern": "Graunt Bills of Mortality (1662) / Ravenstein Laws of Migration",
      "modern": "Demography / Population and Development Review / Ann. AAG",
      "topOral": "IUSSP Laureate & Vautrin Lud Geography Prize Lecture"
    },
    "topicsEn": [
      "Sub-Replacement Ultra-Low Fertility Convergence, Career-Family Opportunity Costs & Old-Age Support Ratios",
      "Climate-Induced Arid-Zone Internal Migration Gravity Projections & Remittance Resilience Networks",
      "Deaths-of-Despair Midlife Mortality Reversals & Sub-National Geographic Lifespan Divergence",
      "Mobile-Phone Mobility Traces & Satellite Settlement Grids Redefining Planetary Urbanization"
    ],
    "topicsZh": [
      "全球超低生育率收敛下限、母职惩罚时间机会成本与代际老年抚养比结构转型",
      "极端干旱升温驱动的气候人口迁移引力预测模型与跨国侨汇风险分担网络",
      "“绝望之死”中年预期寿命局部逆转现象与区域间健康寿命鸿沟扩大归因分解",
      "匿名手机信令时空轨迹与全球高分人居聚落网格重绘行星尺度都市圈功能边界"
    ],
    "methodsEn": [
      "Lee-Carter Stochastic Mortality Forecasting",
      "Arriaga Age-Cause Life-Expectancy Decomposition",
      "Bilateral Gravity Poisson Pseudo-Maximum-Likelihood"
    ],
    "methodsZh": [
      "李-卡特随机死亡率主成分预测模型",
      "预期寿命差异分年龄分死因分解法",
      "双边人口迁移泊松伪最大似然引力模型"
    ],
    "objectsEn": [
      "Human-Mortality-Database Multi-Century Cohorts",
      "Bilateral Origin-Destination Migration Flows",
      "Total-Fertility & Parity-Progression Schedules"
    ],
    "objectsZh": [
      "多世纪跨国人类死亡率生命表数据库",
      "城乡与跨国迁出迁入双边人口流",
      "分孩次递进总和生育率队列面板"
    ],
    "axisBias": [
      11,
      16,
      17,
      14,
      15,
      13
    ]
  },
  {
    "id": "crim_pen",
    "code": "law.CR",
    "category": "Society, Law & Governance",
    "nameEn": "Criminology, Penology, Policing & Restorative Justice",
    "nameZh": "犯罪学、刑罚学、警务改革与修复性司法",
    "minYear": 1764,
    "maxYear": 2035,
    "figures": [
      "distributedRing",
      "scalingCurve",
      "euclideanProof"
    ],
    "venuesByEra": {
      "earlyModern": "Beccaria On Crimes and Punishments / Quetelet Moral Statistics",
      "modern": "Criminology / J. Quantitative Criminology / Crime and Justice",
      "topOral": "Stockholm Prize in Criminology Lecture"
    },
    "topicsEn": [
      "Micro-Geographic Hot-Spot Street-Segment Concentration of Urban Violence Without Spatial Displacement",
      "Swiftness-and-Certainty vs. Harshness of Sanctions: Criminogenic Recidivism Effects of Pretrial Detention",
      "Focused-Deterrence Community Violence Interruption & Summer Youth-Employment RCTs",
      "Restorative Victim-Offender Conferencing & Lead/Air-Pollution Environmental Neurotoxin Crime Drops"
    ],
    "topicsZh": [
      "城市暴力犯罪在极少数微观街段高度聚集定律及热点治理无空间转移溢出随机实验",
      "刑罚确定性与及时性远胜严苛重刑威慑：审前羁押致犯罪再犯率上升法官随机分案证据",
      "聚焦威慑社区暴力阻断干预与青少年暑期就业加认知辅导大幅降低持械伤害试验",
      "被害人-加害人修复性司法协商降低再犯率与无铅汽油环境去毒化驱动犯罪率长期下降考"
    ],
    "methodsEn": [
      "Random-Judge-Assignment Pretrial Instrumental Variables",
      "Place-Based Street-Segment Randomized Patrol/Lighting Trials",
      "Age-Period-Cohort Trajectory Group Modeling"
    ],
    "methodsZh": [
      "随机分案法官严厉度工具变量识别",
      "微观街段照明与巡逻整群随机实验",
      "生命历程年龄-犯罪轨迹潜类别建模"
    ],
    "objectsEn": [
      "Micro-Grid Urban Street-Segment Incident Maps",
      "Pretrial Bail & Recidivism Court Cohorts",
      "Restorative Conferencing Diversion Programs"
    ],
    "objectsZh": [
      "城市微观街段案件空间分布网格",
      "审前保释与刑满释放再犯追踪队列",
      "修复性司法社区分流和解项目"
    ],
    "axisBias": [
      12,
      15,
      16,
      15,
      14,
      14
    ]
  },
  {
    "id": "comm_jour",
    "code": "comm.MD",
    "category": "Society, Law & Governance",
    "nameEn": "Communication, Journalism, Media Studies & Public Sphere",
    "nameZh": "传播学、新闻学、媒介理论与数字公共领域",
    "minYear": 1605,
    "maxYear": 2035,
    "figures": [
      "distributedRing",
      "scalingCurve",
      "syntaxParseTree"
    ],
    "venuesByEra": {
      "earlyModern": "Milton Areopagitica Press Freedom / Lippmann Public Opinion",
      "modern": "Journal of Communication / Political Communication / New Media & Society",
      "topOral": "ICA Fellows & McLuhan-Innis Media Ecology Lecture"
    },
    "topicsEn": [
      "True-vs-False News Diffusion Velocity Asymmetries Driven by Human Novelty-Outrage Sharing",
      "Local-Newspaper News-Desert Closures Elevating Municipal Borrowing Costs & Split-Ticket Decline",
      "Prebunking Inoculation Accuracy Nudges & Community-Notes Bridging Algorithms Against Misinformation",
      "Algorithmic Chrono-Feed vs. Ranked-Feed Field Experiments on Affective Polarization & Civic Knowledge"
    ],
    "topicsZh": [
      "虚假消息较真相传播更快更广的新奇愤怒情绪分享驱动机制大规模实证",
      "地方调查报刊倒闭形成“新闻荒漠”导致市政腐败融资成本上升与选民跨党监督退化",
      "心理预防接种“预先辟谣”准确性提示与跨阵营共识桥接社区附注抑制谣言扩散实验",
      "平台时间序与算法排序信息流大规模随机切换实验对政治极化与公共知情度的真实影响"
    ],
    "methodsEn": [
      "Platform Feed-Ranking Randomized Deactivation Trials",
      "Cascade-Tree Diffusion Structural Virality Metrics",
      "Difference-in-Differences Local Newsroom Closure Audits"
    ],
    "methodsZh": [
      "社交媒体信息流排序算法随机对照实验",
      "转发级联树结构病毒度形态测度",
      "地方编辑部关停双重差分治理审计"
    ],
    "objectsEn": [
      "Verified vs. Rumor Retweet Cascade Forests",
      "County-Level Local Journalism Ecosystems",
      "Cross-Partisan Bridging Consensus Annotations"
    ],
    "objectsZh": [
      "事实核查真假新闻转发级联树林",
      "县域地方调查新闻报刊生态面板",
      "跨立场共识度桥接众包附注系统"
    ],
    "axisBias": [
      13,
      13,
      15,
      16,
      16,
      18
    ]
  },
  {
    "id": "hist_wor",
    "code": "hist.WH",
    "category": "Humanities, History & Arts",
    "nameEn": "Historiography, World History, Annales & Social History",
    "nameZh": "历史学、史学理论、年鉴学派与全球社会史",
    "minYear": -450,
    "maxYear": 2035,
    "figures": [
      "cuneiformGrid",
      "alchemicalScroll",
      "distributedRing"
    ],
    "venuesByEra": {
      "ancient": "Herodotus Histories / Sima Qian Shiji (Biographical-Annals)",
      "earlyModern": "Ranke Primary-Archive Seminar / Braudel Mediterranean Longue Durée",
      "modern": "American Historical Review / Past & Present / Annales HSS",
      "topOral": "Holberg & Kluge Historical Prize Monograph"
    },
    "topicsEn": [
      "Pomeranz Great-Divergence Coal-and-Colony Contingencies Between Yangtze Delta and Britain",
      "Little-Ice-Age Paleoclimate Harvest Shocks & Seventeenth-Century Global General Crisis",
      "Subaltern History-from-Below, Microhistory Archival Trials & Atlantic Slave-Voyage Databases",
      "epidemiological Columbian Exchanges, Silver Galleon Circuits & Connected Early-Modern Globalization"
    ],
    "topicsZh": [
      "加州学派“大分流”重审：江南与英格兰十八世纪生活水准相当及煤矿美洲偶然禀赋突破",
      "小冰期火山树轮气候寒冷冲击与十七世纪欧亚全球普遍危机财政叛乱联动考",
      "自下而上的庶民微观史学审判档案重构与跨大西洋奴隶贸易三万六千航次量化数据库",
      "哥伦布大交换物种病菌重塑世界人口与马尼拉大帆船白银环流开启首轮全球化实证"
    ],
    "methodsEn": [
      "Longue-Durée Geo-Ecological Structural Braudelian Synthesis",
      "Multi-Archive Cross-Referenced Microhistorical Reconstruction",
      "Cliometric Parish, Customs & Voyages Digitization"
    ],
    "methodsZh": [
      "长时段地理生态结构与局势事件三层综合",
      "多国异地一手审判税册档案互证微观史",
      "计量史学海关船单与教区家谱数字化"
    ],
    "objectsEn": [
      "Trans-Oceanic Maritime Customs & Bullion Logs",
      "Inquisition, Local-Magistrate & Peasant Petitions",
      "Tree-Ring & Grain-Price Multi-Century Chronicles"
    ],
    "objectsZh": [
      "跨洋海商船单与白银流入税册",
      "地方县衙诉讼状纸与异端审讯笔录",
      "数百年树轮物候与粮价灾荒编年档"
    ],
    "axisBias": [
      13,
      12,
      11,
      18,
      15,
      15
    ]
  },
  {
    "id": "hist_sci",
    "code": "hist.ST",
    "category": "Humanities, History & Arts",
    "nameEn": "History & Philosophy of Science, Technology & Metascience",
    "nameZh": "科学技术史、科学哲学、范式革命与元科学",
    "minYear": 1837,
    "maxYear": 2035,
    "figures": [
      "euclideanProof",
      "distributedRing",
      "alchemicalScroll"
    ],
    "venuesByEra": {
      "earlyModern": "Whewell History of the Inductive Sciences / Duhem Aim & Structure",
      "modern": "Isis / Social Studies of Science / Research Policy / Nature",
      "topOral": "Sarton Medal & Lakatos Science-Philosophy Lecture"
    },
    "topicsEn": [
      "Declining Disruptive CD-Index Citation Consolidation & Large-Team vs. Small-Team Discovery Roles",
      "Pre-Registration, Adversarial Collaboration & Open-Code Mandates Curbing p-Hacking Publication Bias",
      "Trading Zones, Epistemic Opacity of Deep Neural Oracles & Instrument-Driven Conceptual Revolutions",
      "Needham Puzzle Comparative Trajectories of Artisanal Tech, Print Networks & Institutional Academies"
    ],
    "topicsZh": [
      "科学颠覆性引证指数长期变迁规律：小团队开创零到一颠覆范式而大团队深耕拓展验证",
      "注册报告审稿前置制度、竞争学派对抗性合作实验与消除阳性发表偏倚的元科学改革",
      "跨学科“交易区”黑箱仪器共同体演化与深度模型认识论不透明性对科学解释观的重塑",
      "李约瑟难题比较科技史：工匠经验传承、活字书坊知识扩散与近代学会同行评议制度生成"
    ],
    "methodsEn": [
      "Disruption-Index Citation-Graph Scientometrics",
      "Laboratory Ethnography & Instrument Replication",
      "Registered-Report Meta-Analytic Funnel Auditing"
    ],
    "methodsZh": [
      "颠覆性引文网络结构科学计量学",
      "实验室田野人类学与历史仪器复原实验",
      "注册报告漏斗图发表偏倚元分析"
    ],
    "objectsEn": [
      "Century-Scale Patent & Citation Knowledge Graphs",
      "Historical Air-Pumps, Astrolabes & Lab Notebooks",
      "Multi-Lab Adversarial Replication Consortia"
    ],
    "objectsZh": [
      "百年跨学科论文与专利引用演化网",
      "历史真空泵浑仪实物与科学家实验手稿",
      "多学派联合预注册对抗复现联盟"
    ],
    "axisBias": [
      14,
      13,
      13,
      17,
      15,
      16
    ]
  },
  {
    "id": "arch_ant",
    "code": "hist.AR",
    "category": "Humanities, History & Arts",
    "nameEn": "Archaeology, Ancient DNA, Paleography & Material Culture",
    "nameZh": "考古学、古DNA人类演化、金石简帛与物质文化",
    "minYear": 1092,
    "maxYear": 2035,
    "figures": [
      "cuneiformGrid",
      "evolutionTree",
      "alchemicalScroll"
    ],
    "venuesByEra": {
      "ancient": "Lü Dalin Kaogutu (1092 Bronze Catalog) / Ouyang Xiu Jigu Lu",
      "earlyModern": "Thomsen Three-Age System / Petrie Seriation & Anyang Yinxu Excavations",
      "modern": "Antiquity / J. Archaeological Science / Nature / PNAS",
      "topOral": "Nobel Paleogenomics & Balzan Archaeology Lecture"
    },
    "topicsEn": [
      "Petrous-Bone Ancient-DNA Paleogenomics Revealing Neanderthal-Denisovan Introgression & Steppe Migrations",
      "Canopy-Penetrating Airborne LiDAR Uncovering High-Density Lowland Maya & Amazonian Agrarian Cities",
      "Bayesian Radiocarbon Calibration Curves & ZooMS Collagen Peptide Barcoding of Pleistocene Megafauna",
      "Excavated Warring-States & Han Bamboo Manuscripts Rewriting Early Legal, Medical & Philosophical Canons"
    ],
    "topicsZh": [
      "颞骨岩部古基因组测序揭示尼安德特与丹尼索瓦古人类基因渗入及欧亚草原人群大迁徙",
      "机载穿透冠层激光雷达遥感揭开热带雨林覆盖下的玛雅与亚马逊高密度城市道路水网",
      "高精度树轮碳十四贝叶斯日历校正曲线与古蛋白质组学鉴定更新世古人类碎骨种属",
      "睡虎地、马王堆与郭店清华出土战国秦汉简帛改写早期律令医方与先秦学术思想史"
    ],
    "methodsEn": [
      "Ultraclean Petrous-Bone Ancient-DNA Extraction",
      "Full-Waveform Canopy-Penetrating Airborne LiDAR",
      "AMS Radiocarbon Wiggle-Match Dendrochronology"
    ],
    "methodsZh": [
      "超净室颞骨古 DNA 损伤修复测序",
      "穿透植被机载全波形激光雷达测绘",
      "加速器质谱碳十四树轮摆动匹配定年"
    ],
    "objectsEn": [
      "Neanderthal, Denisovan & Neolithic Petrous Bones",
      "Sub-Canopy LiDAR Urban Causeway Grids",
      "Waterlogged Tomb Bamboo & Silk Slips"
    ],
    "objectsZh": [
      "旧石器与新石器古人类颞骨样本",
      "雨林冠层下激光扫描古城路网遗址",
      "饱水墓葬出土战国秦汉简牍帛书"
    ],
    "axisBias": [
      14,
      15,
      15,
      16,
      15,
      16
    ]
  },
  {
    "id": "eth_bio",
    "code": "phil.ET",
    "category": "Humanities, History & Arts",
    "nameEn": "Moral Philosophy, Bioethics, Animal Welfare & AI Alignment Ethics",
    "nameZh": "伦理学、生命伦理、代际正义与人工智能伦理",
    "minYear": -500,
    "maxYear": 2035,
    "figures": [
      "euclideanProof",
      "distributedRing",
      "singularityCore"
    ],
    "venuesByEra": {
      "ancient": "Nicomachean Ethics / Mencius Four Sprouts of Compassion",
      "earlyModern": "Spinoza Ethics / Kant Groundwork & Mill Utilitarianism",
      "modern": "Philosophy & Public Affairs / Ethics / Hastings Center Report",
      "topOral": "Berggruen Philosophy Prize & Belmont Bioethics Lecture"
    },
    "topicsEn": [
      "Germline Heritable Genome-Editing Moratoria, Dual-Use Pathogen Governance & Organ-Allocation Equity",
      "Moral Status of Sentient Non-Human Animals, Artificial Minds & Intergenerational Discount-Rate Parfit Paradoxes",
      "Value Alignment under Moral Pluralism: Contractualist Social Choice vs. Reward-Specification Gaming",
      "Epistemic Injustice, Informed-Consent Autonomy & Algorithmic Triage Fairness Impossibility Trade-Offs"
    ],
    "topicsZh": [
      "人类生殖系可遗传基因编辑伦理红线、两用生物安全治理与稀缺器官分配公平准则",
      "有感知力非人动物与人工心智的道德地位判据及帕菲特非同一性跨代气候正义悖论",
      "价值多元主义下的人工智能对齐契约论：防范单一效用目标极端化与奖励函数钻空",
      "证言与阐释层面的“认知不公”、知情同意自主权边界与算法分诊公平指标不可能定理"
    ],
    "methodsEn": [
      "Wide Reflective-Equilibrium Case Triangulation",
      "Axiomatic Population-Ethics Impossibility Proofs",
      "Empirical Trolley & Moral-Machine Cross-Cultural Audits"
    ],
    "methodsZh": [
      "广泛反思平衡直觉原则互校法",
      "人口伦理学公理化不可能定理推演",
      "跨文化道德两难情境实验哲学调查"
    ],
    "objectsEn": [
      "Belmont-Style Clinical Consent & Triage Protocols",
      "Future-Generation Population Welfare Axioms",
      "Multi-Stakeholder AI Governance Charters"
    ],
    "objectsZh": [
      "临床受试者知情同意与重症分诊伦理规范",
      "跨世代人口福利聚合公理体系",
      "多元价值人工智能对齐治理准则"
    ],
    "axisBias": [
      14,
      13,
      4,
      18,
      14,
      17
    ]
  },
  {
    "id": "lit_poet",
    "code": "hum.LT",
    "category": "Humanities, History & Arts",
    "nameEn": "Poetics, Literary Theory, Narrative, Rhetoric & World Literature",
    "nameZh": "文学理论、诗学、叙事学、修辞学与比较文学",
    "minYear": -400,
    "maxYear": 2035,
    "figures": [
      "syntaxParseTree",
      "alchemicalScroll",
      "cuneiformGrid"
    ],
    "venuesByEra": {
      "ancient": "Aristotle Poetics & Rhetoric / Liu Xie Wenxin Diaolong",
      "earlyModern": "Vico New Science / Coleridge Biographia & Russian Formalism",
      "modern": "New Literary History / PMLA / Critical Inquiry / Poetics Today",
      "topOral": "Holberg Literary Monograph & Norton Poetics Lectures"
    },
    "topicsEn": [
      "Distant-Reading Computational Stylometry & Narrative-Arc Sentiment Topologies Across 100,000 Novels",
      "World-Literature Translation Circulation Asymmetries, Postcolonial Polyphony & Ecological Ecocriticism",
      "Cognitive Narratology: Theory-of-Mind Simulation, Unreliable Focalization & Embodied Metaphor Blending",
      "Oral-Formulaic Parry-Lord Epic Composition vs. Print-Novel Free Indirect Interiority"
    ],
    "topicsZh": [
      "十万部小说跨世纪“远读”计算文体学、叙事弧线情感拓扑与文类演化定量图谱",
      "世界文学跨语种翻译流通中心-边缘不对称格局、后殖民复调叙事与生态批评自然书写",
      "认知叙事学心智理论模拟机制、不可靠内聚焦自由间接引语与概念隐喻具身映射",
      "荷马与史诗口头程式化即兴吟诵法则向印刷小说心理内在性独白的历史转型"
    ],
    "methodsEn": [
      "Burrows’s Delta Authorship Stylometry",
      "Genette Focalization & Narrative-Time Structural Parsing",
      "Close-Reading Intertextual Hermeneutics"
    ],
    "methodsZh": [
      "高频虚词词频距离作者归属文体计量",
      "热奈特叙事时距聚焦层级结构剖析",
      "文本细读互文性与阐释学循环批评"
    ],
    "objectsEn": [
      "Multi-Century Digitized World-Novel Corpora",
      "Oral-Formulaic Epics & Modernist Stream-of-Consciousness",
      "Translated Cross-Cultural Literary Canons"
    ],
    "objectsZh": [
      "跨世纪多语种数字化小说戏剧文库",
      "口头传统史诗与现代主义意识流文本",
      "跨文化译介传播经典文学谱系"
    ],
    "axisBias": [
      14,
      9,
      8,
      19,
      13,
      16
    ]
  },
  {
    "id": "art_aes",
    "code": "hum.FA",
    "category": "Humanities, History & Arts",
    "nameEn": "Art History, Linear Perspective, Color Theory & Visual Aesthetics",
    "nameZh": "艺术史、透视与色彩科学、图像学与视觉美学",
    "minYear": 450,
    "maxYear": 2035,
    "figures": [
      "opticalPrism",
      "euclideanProof",
      "cnnFeatureMaps"
    ],
    "venuesByEra": {
      "ancient": "Xie He Six Principles of Painting / Polykleitos Canon Proportions",
      "earlyModern": "Alberti Della Pittura Perspective / Chevreul Simultaneous Color Contrast",
      "modern": "The Art Bulletin / October / Leonardo / J. Aesthetics & Art Criticism",
      "topOral": "Mellon Lectures in the Fine Arts & Aby Warburg Iconology Monograph"
    },
    "topicsEn": [
      "Macro-X-Ray Fluorescence & Hyperspectral Reflectance Revealing Hidden Underdrawings Beneath Masterpieces",
      "Perceptual Color-Appearance Spaces (CIECAM/Oklab), Retinex Constancy & Computational Neuroaesthetics",
      "Panofsky-Warburg Iconological Pathosformel Migration Across Global Transcultural Visual Archives",
      "Ways of Seeing, Museum Provenance Decolonization & Generative Visual Aura Critiques"
    ],
    "topicsZh": [
      "无损宏观 X 射线荧光扫描与高光谱反射成像透视名画底层修改草稿与颜料化学退化史",
      "均匀感知色貌空间建模、视网膜皮层色彩恒常性算法与视觉构图神经美学眼动实证",
      "潘诺夫斯基图像志三层次阐释学与瓦尔堡“激情公式”跨文化视觉母题迁徙数字图谱",
      "机械与算法复制时代的艺术灵光嬗变、观看之道视觉权力批判与博物馆藏品流传溯源"
    ],
    "methodsEn": [
      "Non-Invasive Macro-XRF & Infrared Reflectography",
      "Iconographical-Iconological Motif Triangulation",
      "Psychophysical Uniform-Color-Space Scaling"
    ],
    "methodsZh": [
      "非侵入式宏观荧光与红外反射成像",
      "前图像志-图像志-图像学三层互证",
      "心理物理学等距色差感知标度实验"
    ],
    "objectsEn": [
      "Layered Oil, Tempera & Mineral-Ink Masterworks",
      "Cross-Cultural Aby-Warburg Mnemosyne Atlases",
      "Opponent-Channel Perceptual Color Solids"
    ],
    "objectsZh": [
      "多层油画蛋彩与青绿水墨传世画迹",
      "跨文明视觉母题记忆女神图像集",
      "拮抗通道三维均匀感知色立体"
    ],
    "axisBias": [
      13,
      11,
      10,
      19,
      13,
      16
    ]
  },
  {
    "id": "mus_acou",
    "code": "hum.MU",
    "category": "Humanities, History & Arts",
    "nameEn": "Musicology, Temperament Theory, Architectural Acoustics & Audio",
    "nameZh": "音乐学、十二平均律、建筑声学与数字音频合成",
    "minYear": -550,
    "maxYear": 2035,
    "figures": [
      "quantumWave",
      "euclideanProof",
      "scalingCurve"
    ],
    "venuesByEra": {
      "ancient": "Pythagorean Monochord Ratios / Guanzi Sanfen Sunyi Bell Tuning",
      "earlyModern": "Zhu Zaiyu Equal Temperament (2^(1/12)) / Helmholtz Sensations of Tone",
      "modern": "J. Acoustical Soc. America (JASA) / J. Amer. Musicological Soc. / Computer Music J.",
      "topOral": "Sabine Acoustics Medal & Ernst von Siemens Musicology Monograph"
    },
    "topicsEn": [
      "Wave-Field Spatial Audio Ambisonics & Differentiable Physical-Modeling Instrument Synthesis",
      "Concert-Hall Binaural Lateral-Reflection Spaciousness & Metamaterial Acoustic Diffusers",
      "Cross-Cultural Universals and Diversity of Tonality, Polyrhythm & Infant-Directed Song Corpora",
      "Psychoacoustic Masking Perceptual Codecs & Neural Source Separation of Polyphonic Orchestras"
    ],
    "topicsZh": [
      "波场合成三维空间全息声场重放与可微物理建模乐器非线性弦管发声合成",
      "音乐厅双耳侧向早期反射空间包围感优化与超构表面宽频声学扩散体设计",
      "全球跨文化民歌摇篮曲语料库检验人类音阶协和感与复节奏共性及文化多样性",
      "人耳临界频带心理声学掩蔽感知编码与交响多声部盲源乐器分离算法"
    ],
    "methodsEn": [
      "Finite-Difference Time-Domain Room Acoustics",
      "Psychoacoustic Critical-Band Bark Masking",
      "Computational Symbolic Counterpoint Corpus Analysis"
    ],
    "methodsZh": [
      "时域有限差分厅堂三维声场仿真",
      "临界频带听觉掩蔽阈值心理声学测试",
      "符号乐谱对位和声计算音乐学统计"
    ],
    "objectsEn": [
      "Shoebox & Vineyard Concert-Hall Geometries",
      "Non-Western Microtonal & Polyrhythmic Corpora",
      "Nonlinear Bowed-String & Reed Resonators"
    ],
    "objectsZh": [
      "鞋盒式与梯田式交响音乐厅声场",
      "跨文化微音程与复节奏田野录音集",
      "非线性擦弦与簧片声学耦合振子"
    ],
    "axisBias": [
      13,
      15,
      11,
      18,
      12,
      14
    ]
  },
  {
    "id": "film_med",
    "code": "hum.FM",
    "category": "Humanities, History & Arts",
    "nameEn": "Photography, Cinema Montage, Animation & Interactive Game Studies",
    "nameZh": "摄影史、电影蒙太奇美学、动画技术与游戏学",
    "minYear": 1839,
    "maxYear": 2035,
    "figures": [
      "cnnFeatureMaps",
      "opticalPrism",
      "rlMazePolicy"
    ],
    "venuesByEra": {
      "earlyModern": "Daguerreotype Manual / Muybridge Animal Locomotion & Cahiers du Cinéma",
      "modern": "Cinema Journal / Screen / Game Studies / SMPTE Motion Imaging",
      "topOral": "Academy Sci-Tech Award & Sight & Sound Critical Monograph"
    },
    "topicsEn": [
      "Procedural Possibility Spaces, Ludonarrative Emergence & Flow-Channel Difficulty Pacing in Games",
      "Virtual-Production LED Volume Real-Time Camera-Tracked In-Camera Visual Effects",
      "ACES Wide-Gamut Perceptual HDR Color Pipelines & High-Frame-Rate Motion-Blur Psychophysics",
      "Documentary Indexicality, Deepfake Provenance Watermarking & Participatory Spectator Culture"
    ],
    "topicsZh": [
      "电子游戏程序性修辞可能性空间、玩法与叙事涌现张力及心流通道动态难度节律研究",
      "虚拟制片巨幕实时摄影机追踪视锥内渲染彻底重构电影现场光影调度",
      "学院色彩编码系统广色域高动态范围影院管线与高帧率快门角运动模糊知觉心理物理",
      "摄影纪实指涉性信任危机、加密溯源防伪水印与参与式迷群跨媒介叙事生态"
    ],
    "methodsEn": [
      "Procedural-Rhetoric Mechanics & Playtrace Telemetry",
      "Eye-Tracking Continuity-Editing Attentional Continuity",
      "Colorimetric Spectral Gamut Mapping"
    ],
    "methodsZh": [
      "游戏机制程序修辞与玩家轨迹遥测",
      "剪辑切点观众眼动注意力连贯性实验",
      "宽色域光谱色度动态色调映射"
    ],
    "objectsEn": [
      "Emergent Sandbox & Roguelike Rule Systems",
      "Anamorphic & Virtual-Production Soundstages",
      "Long-Take vs. Rapid-Montage Shot Databases"
    ],
    "objectsZh": [
      "涌现式沙盒与肉鸽游戏规则空间",
      "实时虚拟制片数字摄影棚",
      "电影镜头平均时长与景别剪辑语料库"
    ],
    "axisBias": [
      13,
      10,
      11,
      18,
      13,
      18
    ]
  }
];
