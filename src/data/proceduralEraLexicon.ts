import {
  EXPANDED_ANCIENT_VENUES,
  EXPANDED_ERA_LEXICON,
  EXPANDED_MEDIEVAL_VENUES,
  EXPANDED_MID20C_VENUES,
  EXPANDED_RENAISSANCE_VENUES,
} from './proceduralEraLexiconExpansion.ts';
import type { DisciplineDef, WorkKind } from './types.ts';

export interface EraLexiconPool {
  maxYear: number; // inclusive ceiling for this historical stratum
  topicsEn: readonly string[];
  topicsZh: readonly string[];
  methodsEn: readonly string[];
  methodsZh: readonly string[];
  objectsEn: readonly string[];
  objectsZh: readonly string[];
}

/**
 * Era-stratified vocabulary pools for procedural generation across 30 disciplines.
 * Ordered ascending by `maxYear`; when `year > maxYear` of all strata here (i.e. >= 2013),
 * the generator falls through to the contemporary/frontier pools on `DisciplineDef`.
 */
export const ERA_LEXICON_BY_DISC: Readonly<Record<string, readonly EraLexiconPool[]>> = {
  // ================= AI & COMPUTING =================
  cs_nlp: [
    {
      maxYear: 1989,
      topicsEn: [
        'Context-Free Phrase-Structure Parsing',
        'Markov N-Gram Entropy of Printed English',
        'Chart & Earley Ambiguity Disambiguation',
        'Vector-Space Term-Frequency Indexing',
      ],
      topicsZh: [
        '上下文无关短语结构句法分析',
        '印刷文本马尔可夫 N 元信息熵估计',
        'Earley 动态规划句法消歧',
        '向量空间词频逆文档索引检索',
      ],
      methodsEn: [
        'Cocke-Younger-Kasami Tabulation',
        'Hidden Markov Baum-Welch Re-Estimation',
        'Finite-State Morphological Transducers',
      ],
      methodsZh: ['CYK 表格动态规划', '隐马尔可夫前向后向重估', '有限状态形态转换机'],
      objectsEn: ['Phrase-Structure Treebanks', 'Telegraph & Newspaper Corpora', 'Bilingual Lexicon Entries'],
      objectsZh: ['短语结构树库', '电报与报刊双语语料', '受控词典条目'],
    },
    {
      maxYear: 2012,
      topicsEn: [
        'Statistical Phrase-Based Machine Translation',
        'Conditional Random Field Sequence Labeling',
        'Latent Dirichlet Topic Mixtures',
        'Log-Linear Maximum-Entropy Tagging',
      ],
      topicsZh: [
        '基于短语对齐的统计机器翻译',
        '条件随机场序列标注推断',
        '潜在狄利克雷主题混合建模',
        '对数线性最大熵词性标注',
      ],
      methodsEn: ['Viterbi Beam Decoding', 'Collapsed Gibbs Topic Sampling', 'EM Word-Alignment Symmetrization'],
      methodsZh: ['维特比束搜索解码', '坍缩吉布斯主题采样', '期望最大化词对齐对称化'],
      objectsEn: ['Parliamentary Parallel Bitexts', 'Web Hypertext Document Collections', 'Dependency Parse Graphs'],
      objectsZh: ['议会双语平行语料', '万维网超文本集合', '依存句法关系图'],
    },
    {
      maxYear: 2022,
      topicsEn: [
        'Multi-Head Self-Attention Sequence Transduction',
        'Bidirectional Masked Language Pretraining',
        'Continuous Skip-Gram Word Vector Analogies',
        'Byte-Pair Subword Neural Machine Translation',
      ],
      topicsZh: [
        '多头自注意力序列转换架构',
        '双向掩码语言模型预训练表征',
        '连续词向量空间语义类比嵌入',
        '子词字节对编码神经机器翻译',
      ],
      methodsEn: ['Scaled Dot-Product Attention', 'AdamW Warmup Cosine Decay', 'Cross-Entropy Label Smoothing'],
      methodsZh: ['缩放点积注意力机制', '解耦权重衰减余弦退火', '交叉熵标签平滑正则'],
      objectsEn: ['Encoder-Decoder Transformer Stacks', 'Multilingual Web Pretraining Corpora', 'Contextual Token Embeddings'],
      objectsZh: ['编码器-解码器注意力堆栈', '多语种大规模预训练语料', '上下文动态词元表征'],
    },
  ],

  cs_cv: [
    {
      maxYear: 1989,
      topicsEn: [
        'Variational Horn-Schunck Optical Flow Fields',
        'Zero-Crossing Laplacian Edge Detection',
        'Binocular Stereo Epipolar Reconstruction',
        'Generalized Hough Parametric Shape Voting',
      ],
      topicsZh: [
        '变分光流运动场平滑估计',
        '拉普拉斯零交叉多尺度边缘检测',
        '双目立体对极几何三维重建',
        '广义霍夫参数空间形状投票',
      ],
      methodsEn: ['Gaussian Pyramid Convolution', ' Sobel-Canny Gradient Hysteresis', 'Photometric Stereo Reflectance'],
      methodsZh: ['高斯金字塔多尺度卷积', '梯度双阈值非极大抑制', '光度立体反射率解算'],
      objectsEn: ['Grayscale Vidicon Line Scans', 'Polyhedral Line Drawings', 'Rigid Binocular Image Pairs'],
      objectsZh: ['灰度光栅扫描图像', '多面体线画投影图', '刚体双目视差像对'],
    },
    {
      maxYear: 2012,
      topicsEn: [
        'Scale-Invariant Keypoint Descriptor Matching',
        'Graph-Cut Markov Random Field Segmentation',
        'Multi-View Bundle Adjustment Structure-from-Motion',
        'Boosted Haar-Cascade Object Detection',
      ],
      topicsZh: [
        '尺度不变局部特征点匹配',
        '图割马尔可夫随机场图像分割',
        '多视图光束法平差运动恢复结构',
        '级联积分图快速目标检测',
      ],
      methodsEn: ['RANSAC Fundamental-Matrix Fitting', 'Histogram-of-Oriented-Gradients SVM', 'Normalized Cuts Spectral Clustering'],
      methodsZh: ['随机抽样一致基础矩阵拟合', '方向梯度直方图支持向量机', '归一化割谱聚类'],
      objectsEn: ['Unordered Architectural Photo Collections', 'Calibrated Stereo Rigs', 'Deformable Part Templates'],
      objectsZh: ['非标定建筑图像集', '标定双目摄像阵列', '可变形部件模板'],
    },
  ],

  cs_rl: [
    {
      maxYear: 1989,
      topicsEn: [
        'Bellman Dynamic-Programming Policy Iteration',
        'Alpha-Beta Minimax Game-Tree Pruning',
        'Temporal-Difference Credit Assignment',
        'Admissible Heuristic A* Graph Search',
      ],
      topicsZh: [
        '贝尔曼动态规划策略迭代',
        'Alpha-Beta 极小极大博弈树剪枝',
        '时序差分多步信用分配',
        '可采纳启发式 A* 最短路径搜索',
      ],
      methodsEn: ['Backward Value Induction', 'Iterative Deepening Minimax', 'Eligibility-Trace Bootstrapping'],
      methodsZh: ['逆向值函数归纳', '迭代加深博弈搜索', '资格迹自举更新'],
      objectsEn: ['Finite Markov Decision Chains', 'Zero-Sum Board-Game Trees', 'Discrete Gridworld Mazes'],
      objectsZh: ['有限马尔可夫决策链', '零和棋类博弈树', '离散网格状态迷宫'],
    },
    {
      maxYear: 2012,
      topicsEn: [
        'Upper-Confidence-Bound Bandit Regret',
        'Fitted Q-Iteration Function Approximation',
        'Natural Actor-Critic Policy Gradients',
        'Partially Observable Belief-State Planning',
      ],
      topicsZh: [
        '置信上限多臂赌博机遗憾界',
        '拟合 Q 迭代函数逼近收敛性',
        '自然策略梯度行动者-评论家算法',
        '部分可观测信念状态规划',
      ],
      methodsEn: ['UCBTree Monte-Carlo Rollouts', 'Least-Squares Temporal Difference', 'Point-Based POMDP Value Backup'],
      methodsZh: ['置信上限蒙特卡洛树模拟', '最小二乘时序差分求解', '基于点集的信念值回溯'],
      objectsEn: ['Continuous Control Pendulum Tasks', 'Stochastic Multi-Armed Bandits', 'Partially Observable Navigation Maps'],
      objectsZh: ['连续控制倒立摆系统', '随机多臂收益过程', '部分可观测导航地图'],
    },
    {
      maxYear: 2022,
      topicsEn: [
        'Experience-Replay Deep Q-Networks from Raw Pixels',
        'Monte-Carlo Tree Self-Play Without Human Game Knowledge',
        'Clipped-Surrogate Proximal Policy Optimization',
        'Maximum-Entropy Soft Actor-Critic Continuous Control',
      ],
      topicsZh: [
        '基于经验回放的原始像素深度 Q 网络决策',
        '零人类棋谱先验蒙特卡洛树自我博弈学习',
        '截断代理目标近端策略优化算法',
        '最大熵软行动者-评论家连续控制学习',
      ],
      methodsEn: ['Target-Network Double Q-Learning', 'Generalized Advantage Estimation (GAE)', 'PUCT Neural Rollout Search'],
      methodsZh: ['目标网络双重 Q 值更新', '广义优势函数方差缩减估计', '策略价值网络树搜索'],
      objectsEn: ['Atari Pixel Action Environments', 'Perfect-Information Board Games', 'MuJoCo Articulated Locomotion Tasks'],
      objectsZh: ['端到端像素控制环境', '完全信息围棋与棋类博弈', '多关节连续运动仿真平台'],
    },
  ],

  cs_sys: [
    {
      maxYear: 1989,
      topicsEn: [
        'Lamport Logical Clocks & Distributed Mutual Exclusion',
        'Relational Algebra Normal-Form Query Optimization',
        'Virtual-Memory Working-Set Page Replacement',
        'End-to-End Sliding-Window Packet Flow Control',
      ],
      topicsZh: [
        '逻辑时钟偏序与分布式互斥同步',
        '关系代数范式与连接查询优化',
        '虚拟内存工作集页面置换机制',
        '端到端滑动窗口分组流控协议',
      ],
      methodsEn: ['Two-Phase Write-Ahead Commit', 'B+ Tree Clustered Indexing', 'LALR Lookahead Parser Generation'],
      methodsZh: ['预写日志两阶段提交', 'B+ 树聚簇索引检索', '向前看语法分析器生成'],
      objectsEn: ['Time-Sharing Operating Kernels', 'Packet-Switched Ring Networks', 'Relational Transaction Tables'],
      objectsZh: ['分时多任务操作系统内核', '分组交换局域网', '关系型事务数据表'],
    },
    {
      maxYear: 2012,
      topicsEn: [
        'Paxos Consensus over Asynchronous Faulty Replicas',
        'Log-Structured Merge-Tree Storage Engines',
        'MapReduce Parallel Dataflow Fault Recovery',
        'Static Single-Assignment Register Allocation',
      ],
      topicsZh: [
        '异步故障副本下的 Paxos 共识算法',
        '日志结构合并树持久化存储引擎',
        '并行数据流分片容错归约架构',
        '静态单赋值图着色寄存器分配',
      ],
      methodsEn: ['Consistent Hashing Ring Partitioning', 'Multiversion Snapshot Isolation', 'Copy-on-Write Checkpointing'],
      methodsZh: ['一致性哈希环数据分片', '多版本并发快照隔离', '写时复制检查点恢复'],
      objectsEn: ['Commodity Cluster File Systems', 'Wide-Area Replicated State Machines', 'Superscalar Pipeline Compilers'],
      objectsZh: ['商用集群分布式文件系统', '广域复制状态机', '超标量流水线编译器'],
    },
  ],

  cs_theory: [
    {
      maxYear: 1970,
      topicsEn: [
        'Universal Halting Undecidability of Computable Sequences',
        'Church-Lambda Definability & Recursive Partial Functions',
        'Kleene Regular-Expression Automaton Equivalence',
        'Sub-Cubic Divide-and-Conquer Matrix Multiplication',
      ],
      topicsZh: [
        '可计算序列停机问题不可判定性',
        'Lambda 可定义性与一般递归函数等价定理',
        '正则表达式与有限自动机等价刻画',
        '亚立方分治矩阵乘法复杂度界',
      ],
      methodsEn: ['Cantor Diagonalization & Gödel Coding', 'Structural Induction on Automata', 'Master-Theorem Recurrence Splitting'],
      methodsZh: ['康托尔对角线法与编码自指', '自动机状态结构归纳', '递推分治复杂度上界分析'],
      objectsEn: ['Single-Tape Universal Turing Machines', 'Primitive Recursive Arithmetic', 'Deterministic Pushdown Automata'],
      objectsZh: ['单带通用图灵机', '原始递归算术系统', '确定性下推自动机'],
    },
    {
      maxYear: 2005,
      topicsEn: [
        'NP-Completeness of Boolean Satisfiability Reductions',
        'Probabilistically Checkable Interactive Proof Systems',
        'Prime-Factorization Trapdoor Public-Key Cryptography',
        'Randomized Semidefinite Max-Cut Approximation',
      ],
      topicsZh: [
        '布尔可满足性归约与 NP 完全性理论',
        '概率可检验证明与交互式证明系统',
        '大整数分解陷门单向公钥密码体系',
        '半正定规划随机舍入近似比上界',
      ],
      methodsEn: ['Polynomial-Time Gadget Reduction', 'Arthur-Merlin Coin-Flipping Verification', 'Yao Minimax Circuit Lower Bounds'],
      methodsZh: ['多项式时间构件归约', '交互式随机硬币验证协议', '布尔电路复杂度下界分析'],
      objectsEn: ['3-SAT Combinatorial Clauses', 'Bounded-Depth Monotone Circuits', 'trapdoor Permutation Families'],
      objectsZh: ['三元合取范式组合子句', '有界深度单调布尔电路', '单向陷门置换族'],
    },
  ],

  cs_robo: [
    {
      maxYear: 1989,
      topicsEn: [
        'Closed-Loop Cybernetic Servomechanism Stability',
        'Linear-Quadratic Kalman State-Space Filtering',
        'Denavit-Hartenberg Serial Manipulator Kinematics',
        'Impedance Force-Feedback Assembly Control',
      ],
      topicsZh: [
        '闭环控制论伺服机构频域稳定性',
        '线性二次型卡尔曼状态空间滤波',
        '串联机械臂逆运动学解析求解',
        '阻抗力反馈柔顺装配控制律',
      ],
      methodsEn: ['Nyquist-Bode Phase-Margin Shaping', 'Riccati Optimal Feedback Synthesis', 'Jacobian Transpose Torque Control'],
      methodsZh: ['奈奎斯特相位裕度整定', '黎卡提方程最优状态反馈', '雅可比转置关节力矩控制'],
      objectsEn: ['Six-Axis Hydraulic Manipulators', 'Inertial Guidance Gyroscopes', 'Feedback Governor Actuators'],
      objectsZh: ['六自由度工业机械臂', '惯性导航陀螺仪平台', '闭环离心调速执行器'],
    },
    {
      maxYear: 2012,
      topicsEn: [
        'Probabilistic Monte-Carlo Particle Localization (SLAM)',
        'Rapidly-Exploring Random Tree Kinodynamic Planning',
        'Zero-Moment-Point Bipedal Walking Trajectory Generation',
        'Model Predictive Receding-Horizon Obstacle Avoidance',
      ],
      topicsZh: [
        '概率粒子滤波同步定位与建图 (SLAM)',
        '快速扩展随机树动力学运动规划',
        '零力矩点双足动态步行轨迹生成',
        '滚动时域模型预测避障控制',
      ],
      methodsEn: ['Extended Information-Filter SLAM', 'RRT* Asymptotic Rewiring', 'Quadratic-Program Inverse Dynamics'],
      methodsZh: ['扩展信息滤波状态融合', '渐近最优随机采样树重连', '二次规划全身逆动力学'],
      objectsEn: ['Laser-Rangefinder Mobile Robots', 'Underactuated Wheeled-Legged Platforms', 'Autonomous Ground Vehicles'],
      objectsZh: ['激光测距移动机器人', '欠驱动足轮复合平台', '自主地面无人车'],
    },
  ],

  arxiv_weird: [
    {
      maxYear: 2012,
      topicsEn: [
        'Unsupervised Writer’s Block: A Zero-Word Case Study',
        'On the Aerodynamics of Coffee Mugs Thrown During Deadline Night',
        'Analog O(1) Spaghetti-Drop Sorting Under Desk Gravity',
        'Pigeon-Pecking Heuristics vs. Tenured Program Committees',
      ],
      topicsZh: [
        '无监督写作卡壳症的零字数实证个案分析',
        '截稿夜飞掷马克杯的空气动力学与键盘存活率分析',
        '基于桌面重力的意大利面条 O(1) 模拟排序法',
        '鸽子啄食随机启发式与顶会审稿委员会一致性对照',
      ],
      methodsEn: ['Quadruple-Shot Espresso Annealing', 'Coin-Flip Acceptance Thresholding', 'Midnight Whiteboard Erasure'],
      methodsZh: ['四倍浓缩咖啡退火法', '抛硬币录用阈值判定', '午夜白板擦除重构法'],
      objectsEn: ['Sleep-Deprived PhD Students', 'Overfull \\hbox LaTeX Warnings', 'Caffeinated Lab Labradors'],
      objectsZh: ['通宵爆肝博士生', 'LaTeX 排版溢出警告', '摄入过量咖啡因的实验室神兽'],
    },
  ],

  // ================= MATH & PHYSICS =================
  math_pure: [
    {
      maxYear: 1450,
      topicsEn: [
        'Axiomatic Proportion of Incommensurable Magnitudes',
        'Method of Exhaustion for Parabolic & Spherical Quadrature',
        'Rod-Matrix Elimination of Simultaneous Linear Equations',
        'Indeterminate Diophantine & Remainder Congruences',
      ],
      topicsZh: [
        '不可公度量几何比例公理推演',
        '穷竭法割圆与抛物线弓形求积',
        '方程术算筹矩阵消元与正负术',
        '不定丢番图方程与大衍求一剩余术',
      ],
      methodsEn: ['Straightedge-and-Compass Reductio ad Absurdum', 'Counting-Rod Elimination Tabulation', 'Continued-Fraction Euclidean Descent'],
      methodsZh: ['尺规作图归谬演绎法', '红黑算筹直除消元法', '辗转相除无穷递降法'],
      objectsEn: ['Conic Sections & Platonic Solids', 'Pythagorean Rational Triples', 'Sexagesimal & Unit-Fraction Tables'],
      objectsZh: ['圆锥曲线与正多面体', '勾股有理数三元组', '弦表与分数比例卷'],
    },
    {
      maxYear: 1899,
      topicsEn: [
        'Radical Solvability via Permutation Galois Groups',
        'Analytic Continuation of the Zeta Prime-Counting Function',
        'Gaussian Intrinsic Curvature of Non-Euclidean Surfaces',
        'Quadratic Reciprocity & Binary Algebraic Forms',
      ],
      topicsZh: [
        '置换群结构与高次代数方程根式可解性',
        '素数分布 Zeta 函数解析延拓与零点渐近',
        '非欧曲面内蕴高斯曲率与测地线几何',
        '二次互反律与二元二次型等价分类',
      ],
      methodsEn: ['Euler-Lagrange Variational Calculus', 'Cauchy Complex Contour Integration', 'Ideal Dedekind Factorization'],
      methodsZh: ['欧拉-拉格朗日变分法', '柯西复变围道积分', '理想数唯一分解定理'],
      objectsEn: ['Elliptic Integrals & Abelian Jacobians', 'Hyperbolic Lobachevskian Planes', 'Cyclotomic Number Rings'],
      objectsZh: ['椭圆积分与阿贝尔簇', '双曲非欧几何平面', '分圆代数整数环'],
    },
    {
      maxYear: 2012,
      topicsEn: [
        'Modularity of Semistable Elliptic Curves over Rationals',
        'Ricci Flow with Surgery on Closed Three-Manifolds',
        'Étale Cohomology & Characteristic-p Weil Zeta Bounds',
        'Bounded Gaps in Sieve-Weighted Prime Distributions',
      ],
      topicsZh: [
        '有理数域半稳定椭圆曲线模性定理',
        '闭三维流形带手术里奇流几何化纲领',
        '平展上同调与有限域代数簇韦伊猜想界',
        '加权筛法下相邻素数有界间距分布',
      ],
      methodsEn: ['Galois Deformation Ring Lifting', 'Geometric Measure Entropy Monotonicity', 'Selberg-Bombieri Sieve Asymptotics'],
      methodsZh: ['伽罗瓦形变环同余提升', '几何测度熵单调性泛函', '塞尔伯格大筛法渐近估计'],
      objectsEn: ['Shimura Modular Varieties', 'Einstein-Kähler Manifolds', 'Automorphic L-Function Zeros'],
      objectsZh: ['志村模代数簇', '凯勒-爱因斯坦流形', '自守 L 函数临界零点'],
    },
  ],

  math_prob: [
    {
      maxYear: 1899,
      topicsEn: [
        'Law of Large Numbers in Repeated Bernoulli Trials',
        'Inverse-Probability Posterior Causes from Observed Events',
        'Method of Least Squares in Astronomical Error Combination',
        'Central-Limit Gaussian Convergence of Measurement Sums',
      ],
      topicsZh: [
        '重复伯努利试验大数定律收敛界',
        '由观测结果逆推原因的后验概率准则',
        '天文观测误差综合的最小二乘平差法',
        '独立测量误差和的正态中心极限定律',
      ],
      methodsEn: ['Laplace Generating-Function Asymptotics', 'Legendre-Gauss Normal Equations', 'Binomial Stirling Approximation'],
      methodsZh: ['拉普拉斯母函数渐近展开', '勒让德-高斯法方程求解', '二项分布斯特林逼近'],
      objectsEn: ['Games-of-Chance Payoff Urns', 'Meridian Transit Error Tables', 'Galtonian Hereditary Stature Series'],
      objectsZh: ['博弈分赌注瓮模型', '子午仪星表观测残差', '生物性状回归统计表'],
    },
    {
      maxYear: 1954,
      topicsEn: [
        'Kolmogorov Measure-Theoretic Axioms & Strong Laws of Large Numbers',
        'Neyman-Pearson Most-Powerful Likelihood-Ratio Hypothesis Tests',
        'Noisy-Channel Entropy Capacity & Optimal Prefix Source Coding',
        'Martingale Stopping Theorems & Continuous Wiener-Process Sample Paths',
      ],
      topicsZh: [
        '测度论概率公理体系与强大数定律收敛准则',
        '奈曼-皮尔逊似然比最优显著性假设检验引理',
        '离散无噪与有噪通信信道容量极限编码定理',
        '鞅停时收敛定理与连续维纳过程轨道性质',
      ],
      methodsEn: ['Measure-Theoretic Radon-Nikodym Conditioning', 'Characteristic-Function Fourier Inversion', 'Sequential Probability Ratio Testing'],
      methodsZh: ['测度论条件期望分解', '特征函数傅里叶逆变换法', '序贯概率比抽样检验'],
      objectsEn: ['Sigma-Finite Probability Spaces', 'Stationary Ergodic Markov Chains', 'Gaussian Stationary Noise Processes'],
      objectsZh: ['可测概率测度空间', '平稳遍历马尔可夫链', '高斯平稳随机噪声过程'],
    },
    {
      maxYear: 2012,
      topicsEn: [
        'Nonparametric Bootstrap Resampling & High-Dimensional Lasso Sparsity',
        'Itô Stochastic Differential Integrals & Semimartingale Change of Measure',
        'Structural Causal Do-Calculus Identifiability Criteria',
        'Empirical-Risk VC-Dimension Uniform Generalization Bounds',
      ],
      topicsZh: [
        '非参数自举重采样与高维稀疏回归恢复准则',
        '伊藤随机微分积分与半鞅等价测度变换定理',
        '结构因果图干预算子可识别性完备准则',
        '经验风险最小化 VC 维一致泛化误差上界',
      ],
      methodsEn: ['Random-Coding Typical-Set Packing', 'Convex L1-Penalized Minimization', 'Concentration-of-Measure Martingale Bounds'],
      methodsZh: ['典型集随机编码紧致界', '凸 L1 正则稀疏优化', '测度集中鞅不等式估计'],
      objectsEn: ['Discrete Memoryless Communication Channels', 'Continuous Brownian Diffusion Paths', 'Censored Survival & Panel Samples'],
      objectsZh: ['离散无记忆通信信道', '连续布朗随机扩散轨道', '删失面板抽样序列'],
    },
  ],

  phys_quant: [
    {
      maxYear: 1965,
      topicsEn: [
        'Quantized Action Packets in Blackbody Cavity Radiation',
        'Canonical Matrix Commutators & Wave-Mechanics Eigenstates',
        'Relativistic Electron Spinors & Positron Antimatter Solutions',
        'Path-Integral Renormalization of Quantum Electrodynamics',
      ],
      topicsZh: [
        '黑体空腔辐射能量子不连续分布律',
        '正则不对易矩阵力学与波函数本征态',
        '相对论电子自旋量方程与正电子预言',
        '量子电动力学路径积分与重整化微扰展开',
      ],
      methodsEn: ['Canonical Commutation Quantization', 'Covariant Feynman Diagram Perturbation', 'WKB Semiclassical Tunneling'],
      methodsZh: ['正则对易关系量子化', '协变费曼图微扰重整化', '半经典势垒隧穿近似'],
      objectsEn: ['Hydrogen Fine-Structure Spectral Lines', 'Double-Slit Matter-Wave Beams', 'Electron Anomalous Magnetic Moments'],
      objectsZh: ['氢原子精细光谱线系', '双缝物质波相干束', '电子反常磁矩能级移动'],
    },
    {
      maxYear: 2012,
      topicsEn: [
        'Experimental Violation of Local Hidden-Variable Bell Inequalities',
        'Bose-Einstein Condensation in Laser-Cooled Alkali Vapors',
        'Fault-Tolerant Quantum Thresholds via Stabilizer Codes',
        'Density-Matrix Renormalization of 1D Quantum Spin Chains',
      ],
      topicsZh: [
        '局域隐变量贝尔不等式违背的双光子纠缠检验',
        '激光冷却稀薄碱金属原子玻色-爱因斯坦凝聚',
        '稳定子量子纠错码容错阈值定理',
        '一维量子自旋链密度矩阵重整化群基态',
      ],
      methodsEn: ['Aspect Polarization Correlation Switching', 'Magneto-Optical Evaporative Trapping', 'Matrix-Product State Truncation'],
      methodsZh: ['偏振纠缠双通道符合计数', '磁光阱蒸发冷却技术', '矩阵乘积态奇异值截断'],
      objectsEn: ['Polarization-Entangled Photon Pairs', 'Ultracold Rubidium Condensates', 'Antiferromagnetic Heisenberg Chains'],
      objectsZh: ['偏振纠缠光子对', '超冷铷原子量子简并气体', '反铁磁海森堡自旋链'],
    },
  ],

  phys_rel: [
    {
      maxYear: 1925,
      topicsEn: [
        'Null Aether-Drift Interferometry & Lorentz Time Dilation',
        'Covariant Electrodynamics of Moving Bodies & Mass-Energy Equivalence',
        'Riemannian Metric Curvature of Gravitational Field Equations',
        'Perihelion Precession & Solar Starlight Deflection Geodesics',
      ],
      topicsZh: [
        '以太漂移零结果干涉与洛伦兹时间膨胀',
        '运动媒质电动力学协变性与质能等价关系',
        '引力场方程黎曼度规曲率张量形式',
        '水星近日点进动与太阳引力光线偏折测地线',
      ],
      methodsEn: ['Lorentz Tensor Invariance', 'Equivalence-Principle Geodesic Variation', 'Michelson Interferometer Fringe Shift'],
      methodsZh: ['洛伦兹四维张量协变推导', '等效原理测地线变分法', '迈克耳孙正交光路干涉测量'],
      objectsEn: ['Inertial Reference Frames', 'Schwarzschild Spherically Symmetric Metrics', 'Total-Eclipse Limb Starlight'],
      objectsZh: ['惯性参照系光速不变时空', '史瓦西球对称引力场度规', '日全食边缘恒星偏折光线'],
    },
    {
      maxYear: 2012,
      topicsEn: [
        'Non-Abelian SU(N) Gauge Invariance & Asymptotic Quark Freedom',
        'Spontaneous Electroweak Symmetry Breaking & Boson Mass Generation',
        'Black-Hole Horizon Thermodynamics & Hawking Thermal Radiation',
        'Holographic AdS/CFT Bulk-Boundary Gauge-Gravity Duality',
      ],
      topicsZh: [
        '非阿贝尔规范场对称性与强相互作用渐近自由',
        '电弱自发对称性破缺与规范玻色子质量起源',
        '黑洞视界热力学面积定律与霍金量子辐射',
        '反德西特时空全息规范-引力对偶原理',
      ],
      methodsEn: ['Faddeev-Popov Gauge-Fixing Renormalization', 'Penrose Conformal Causal Diagrams', 'Lattice Gauge Monte-Carlo Action'],
      methodsZh: ['规范场鬼场重整化群方程', '彭罗斯共形因果时空图', '格点规范场路径抽样'],
      objectsEn: ['Quark-Gluon Color Currents', 'Kerr Rotating Event Horizons', 'Electroweak Vacuum Condensates'],
      objectsZh: ['夸克胶子色规范流', '克尔旋转黑洞视界', '电弱对称破缺真空凝聚'],
    },
  ],

  phys_astro: [
    {
      maxYear: 1450,
      topicsEn: [
        'Chord-Trigonometric Epicycles & Planetary Retrograde Tables',
        'Solstice Gnomon Shadows & Obliquity of the Ecliptic',
        'Saros Lunar-Solar Eclipse Periodicity & Precession Rates',
        'Water-Driven Armillary Celestial Globe Coordinates',
      ],
      topicsZh: [
        '弦表本轮-均轮行星顺逆留视运动推步',
        '冬夏至圭表日影与黄赤交角精密测算',
        '交食沙罗周期与岁差恒星黄经修正',
        '水运浑天仪赤道与黄道二十八宿星表',
      ],
      methodsEn: ['Epicyclic Trigonometric Tables', 'Meridian Gnomon Transit Sighting', 'Sexagesimal Ephemeris Interpolation'],
      methodsZh: ['本轮弦表三角推步术', '子午圭表与浑仪窥管测影', '招差法历表内插'],
      objectsEn: ['Naked-Eye Fixed-Star Catalogs', 'Wandering Planetary Conjunctions', 'Lunar Eclipse Shadow Arcs'],
      objectsZh: ['肉眼恒星黄道星表', '五纬行星合宿天象', '月食地影食分弧'],
    },
    {
      maxYear: 1608,
      topicsEn: [
        'Heliocentric Planetary Deferents & Annual Stellar Parallax Bounds',
        'Mural-Quadrant Naked-Eye Positions of Mars & Supernova Novae',
        'Precession of the Equinoxes & Gregorian Tropical-Year Calendar Reform',
      ],
      topicsZh: [
        '日心天球行星视运动次序与恒星周年视差上限推证',
        '巨型墙象限仪火星轨道精密测角与新星天象考',
        '春分岁差速率重测与回归年历法置闰改革',
      ],
      methodsEn: ['Mural Quadrant & Armillary Sighting', 'Prosthaphaeresis Trigonometric Reduction', 'Three-Observation Cometary Parallax'],
      methodsZh: ['墙象限仪浑仪精密测角术', '积化和差三角星表归算', '三点观测彗星视差定距法'],
      objectsEn: ['Naked-Eye Mars Opposition Arcs', 'Cis-Lunar vs. Supra-Lunar Comets', 'Cassiopeia & Ophiuchus New Stars'],
      objectsZh: ['火星冲日视运动弧段', '超月天彗星轨道', '仙后座新星与黄道恒星表'],
    },
    {
      maxYear: 1899,
      topicsEn: [
        'Heliocentric Elliptical Orbits & Equal-Area Sweep Laws',
        'Universal Inverse-Square Gravitation & Three-Body Perturbations',
        'Telescopic Galilean Moons, Sunspots & Phases of Venus',
        'Fraunhofer Dark Spectral Lines in Stellar Atmospheres',
      ],
      topicsZh: [
        '日心椭圆轨道与行星掠面速度相等三定律',
        '万有引力平方反比定律与三体摄动轨道推算',
        '望远镜木星四卫、金星盈亏与月面环形山观测',
        '恒星大气夫琅禾费暗吸收谱线元素证认',
      ],
      methodsEn: ['Newtonian Perturbation Series', 'Achromatic Refractor Micrometry', 'Prism Spectroscopic Dispersion'],
      methodsZh: ['牛顿天体力学摄动级数展开', '消色差折射望远镜测微术', '棱镜分光光谱比对法'],
      objectsEn: ['Periodic Halley & Trans-Uranian Orbits', 'Binary Star Parallax Pairs', 'Solar Chromosphere Spectra'],
      objectsZh: ['周期彗星与外行星摄动轨道', '目视双星周年视差对', '太阳色球层吸收光谱'],
    },
    {
      maxYear: 2012,
      topicsEn: [
        'Extragalactic Cepheid Redshift-Distance Expansion Law',
        'Stellar Interior Nucleosynthesis of Heavy Elements',
        '2.7K Cosmic Microwave Background Acoustic Anisotropies',
        'Type Ia Supernova Luminosity & Accelerating Cosmic Expansion',
      ],
      topicsZh: [
        '河外造父变星距离阶梯与星系红移膨胀定律',
        '恒星内部重元素热核聚变合成通道',
        '宇宙微波背景辐射黑体谱与声学各向异性峰',
        'Ia 型超新星标准烛光与宇宙加速膨胀测定',
      ],
      methodsEn: ['Radio Aperture-Synthesis Interferometry', 'Multi-Slit Redshift Spectroscopy', 'Hydrostatic Stellar-Evolution Integration'],
      methodsZh: ['射电综合孔径干涉成像', '多狭缝星系红移光谱巡天', '恒星流体静力演化数值积分'],
      objectsEn: ['Spiral Galaxy Rotation Curves', 'Millisecond Binary Pulsars', 'Primordial CMB Temperature Maps'],
      objectsZh: ['旋涡星系平坦旋转曲线', '毫秒双脉冲星轨道衰减', '早期宇宙微波温度涨落图'],
    },
  ],

  phys_cond: [
    {
      maxYear: 1450,
      topicsEn: [
        'Hydrostatic Buoyancy & Specific-Gravity Displacement Equilibrium',
        'Mechanical Advantage of Levers, Pulleys & Centers of Gravity',
        'Rectilinear Camera-Obscura Ray Optics & Lens Refraction Angles',
        'Pythagorean Monochord Harmonics & Bronze Bell Resonance',
      ],
      topicsZh: [
        '流体静力浮体排液比重与平衡公理',
        '杠杆滑轮机械利益与平面图形重心求法',
        '暗箱小孔直线光路与球面透镜折射定律',
        '琴弦整数比泛音律吕与钟磬共振声学',
      ],
      methodsEn: ['Ray-Optics Camera Obscura', 'Hydrostatic Crown Immersion Weighing', 'Geometric Lever-Arm Exhaustion'],
      methodsZh: ['暗箱小孔成像几何光路法', '静水称重比重测定术', '杠杆力矩几何平衡演绎'],
      objectsEn: ['Floating Paraboloids & Immersed Solids', 'Concave Burning Mirrors & Glass Spheres', 'Tempered Acoustic Strings'],
      objectsZh: ['浸液浮体与旋转抛物面', '凹面阳燧铜镜与水晶透镜', '三分损益律弦管谐振器'],
    },
    {
      maxYear: 1899,
      topicsEn: [
        'Refractive Prism Dispersion & Wave Interference Double-Slit Fringes',
        'Carnot Reversible Heat-Engine Efficiency & Clausius Entropy Growth',
        'Boltzmann H-Theorem & Kinetic Velocity Distributions in Gases',
        'Faraday Electromagnetic Induction & Maxwell Displacement Waves',
      ],
      topicsZh: [
        '三棱镜白光色散分解与双缝波动干涉条纹',
        '卡诺可逆热机效率极限与克劳修斯熵增原理',
        '气体分子运动论麦克斯韦速度分布与玻尔兹曼熵',
        '电磁感应磁力线切割与麦克斯韦位移电流电磁波',
      ],
      methodsEn: ['Calorimetric Adiabatic Cycle Analysis', 'Birefringent Polarimeter Interferometry', 'Ballistic Galvanometer Flux Measurement'],
      methodsZh: ['绝热循环量热效率分析', '双折射偏振干涉测微术', '冲击检流计磁通感应测量'],
      objectsEn: ['Carnot Steam & Gas Engine Cycles', 'Hertzian Spark-Gap Resonators', 'Thin-Film Newton Ring Plates'],
      objectsZh: ['卡诺热机循环工质', '赫兹火花隙偶极谐振器', '牛顿环光学干涉薄片'],
    },
    {
      maxYear: 2012,
      topicsEn: [
        'BCS Electron-Phonon Cooper Pairing in Zero-Resistance Superconductors',
        'Wilsonian Renormalization-Group Critical Exponents at Phase Transitions',
        'Quantized Hall Conductance Plateaus in Two-Dimensional Electron Gases',
        'Topological Band Insulators & Spin-Momentum Locked Edge States',
      ],
      topicsZh: [
        '超导体零电阻库珀电子对凝聚微观 BCS 理论',
        '连续相变临界指数与重整化群不动点标度律',
        '二维电子气整数量子与分数量子霍尔电导平台',
        '拓扑能带绝缘体与自旋动量锁定无耗散边缘态',
      ],
      methodsEn: ['Renormalization Group Scaling', 'Low-Temperature Helium Cryostat Magnetotransport', 'Bragg X-Ray & Neutron Reciprocal Scattering'],
      methodsZh: ['动量壳层重整化群标度变换', '极低温强磁场量子输运测量', 'X 射线与中子倒格矢衍射'],
      objectsEn: ['Gallium-Arsenide Heterojunction Wells', 'Cuprate Perovskite Superconductors', 'Ferromagnetic Ising Lattice Spins'],
      objectsZh: ['砷化镓量子阱二维电子气', '铜氧化物高温超导单晶', '铁磁伊辛格点自旋系综'],
    },
  ],

  // ================= LIFE & MEDICINE =================
  bio_mol: [
    {
      maxYear: 1943,
      topicsEn: [
        'Segregation & Independent Assortment of Dominant-Recessive Traits',
        'Chromosomal Crossover Linkage Maps in Drosophila Salivary Glands',
        'Crystalline Enzymatic Catalysis & Cell-Free Zymase Fermentation',
        'X-Ray Induced Heritable Gene Mutations & One-Gene-One-Enzyme Pathways',
      ],
      topicsZh: [
        '显隐性性状分离与自由组合杂交遗传定律',
        '果蝇唾液腺巨染色体连锁交换基因线性图谱',
        '酶蛋白结晶纯化与无细胞发酵催化机理',
        '射线诱发可遗传突变与“一个基因一种酶”代谢通路',
      ],
      methodsEn: ['Controlled Backcross Progeny Ratios', 'Polytene Chromosome Cytological Banding', 'Ultracentrifuge Sedimentation Assay'],
      methodsZh: ['受控测交后代性状统计比', '多线染色体细胞学带型定位', '超速离心沉降系数测定'],
      objectsEn: ['Mendelian Pea Alleles', 'Drosophila Linkage Chromosomes', 'Neurospora Auxotrophic Mutants'],
      objectsZh: ['豌豆七对相对性状品系', '果蝇伴性连锁染色体', '脉孢菌营养缺陷型突变株'],
    },
    {
      maxYear: 2011,
      topicsEn: [
        'Complementary Base-Paired Deoxyribose Double-Helix Replication',
        'Allosteric Operon Repression & Messenger-RNA Triplet Codon Readout',
        'Thermostable Polymerase Chain Amplification & Restriction Plasmid Cloning',
        'Whole-Genome Shotgun Contig Assembly & RNA-Interference Gene Silencing',
      ],
      topicsZh: [
        '脱氧核糖核酸碱基互补双螺旋半保留复制结构',
        '操纵子变构阻遏调控与三联体遗传密码破译',
        '耐热聚合酶链式扩增 (PCR) 与限制酶质粒重组克隆',
        '全基因组鸟枪法拼接组装与双链 RNA 干扰基因沉默',
      ],
      methodsEn: ['X-Ray Fiber Diffraction', 'Dideoxy Sanger Electrophoresis', 'Northern/Southern Hybridization Blotting'],
      methodsZh: ['X 射线纤维晶体衍射解析', '双脱氧链终止测序电泳', '核酸分子杂交印迹鉴定'],
      objectsEn: ['Bacteriophage & Bacterial Operons', 'Recombinant Plasmid Vectors', 'Eukaryotic Ribosomal Subunits'],
      objectsZh: ['噬菌体与细菌乳糖操纵子', '重组质粒克隆载体', '真核核糖体转肽亚基'],
    },
  ],

  bio_evol: [
    {
      maxYear: 1450,
      topicsEn: [
        'Comparative Viviparous & Oviparous Animal Morphology Ladder',
        'Botanical Taxonomy, Soil Ecology & Grafting Domestication Arts',
        'Crop Rotation, Fermentation & Selective Silkworm Husbandry',
        'Fossilized Marine Shells Embedded Within Inland Mountain Strata',
      ],
      topicsZh: [
        '胎生与卵生动物解剖形态阶梯博物分类',
        '草木根茎花实形态谱系与水土嫁接驯化术',
        '齐民耕作轮作保墒与蚕桑良种选育要术',
        '内陆高山岩层海螺化石成因与沧海桑田推证',
      ],
      methodsEn: ['Comparative Anatomical Dissection', 'Multi-Season Phenological Field Notes', 'Selective Seed & Grafting Trials'],
      methodsZh: ['比较解剖观察记述', '物候节气长期田野观测', '良种选留与嫁接对照'],
      objectsEn: ['Mediterranean Marine & Avian Fauna', 'Cultivated Cereal & Mulberry Varieties', 'Fossiliferous Limestone Beds'],
      objectsZh: ['海陆鸟兽鱼虫标本', '五谷桑麻驯化品系', '含贝壳化石沉积岩层'],
    },
    {
      maxYear: 1899,
      topicsEn: [
        'Binomial Systema Nomenclature of Genera, Orders & Classes',
        'Divergence of Character & Speciation by Means of Natural Selection',
        'Archipelago Biogeographic Isolation & Adaptive Beak Radiations',
        ' Biostratigraphic Faunal Succession & Extinct Megafauna Reconstruction',
      ],
      topicsZh: [
        '动植物界纲目属种双名法分类体系',
        '生存竞争下性状分歧与自然选择物种起源学说',
        '大洋群岛地理隔离与鸣禽喙形适应辐射',
        '地层古生物群演替序列与绝灭巨兽比较解剖重建',
      ],
      methodsEn: ['Galápagos Comparative Morphometrics', 'Artificial-Breeding Pedigree Comparison', 'Stratigraphic Index-Fossil Correlation'],
      methodsZh: ['远洋群岛标本形态比较测量', '家养动植物人工选育系谱对照', '标准化石地层对比法'],
      objectsEn: ['Adaptive Island Radiations', 'Homologous Vertebrate Limb Skeletons', 'Paleozoic-Mesozoic Fossil Beds'],
      objectsZh: ['群岛特有物种辐射群', '脊椎动物同源肢骨标本', '古生代与中生代化石层'],
    },
    {
      maxYear: 1958,
      topicsEn: [
        'Allele-Frequency Drift & Natural Selection in Mendelian Populations',
        'Shifting-Balance Adaptive Landscapes & Reproductive Allopatric Speciation',
        'Lotka-Volterra Predator-Prey Oscillations & Competitive Niche Exclusion',
        'Quantitative Polygenic Heritability & Fisherian Fundamental Fitness Variance',
      ],
      topicsZh: [
        '孟德尔群体等位基因频率随机漂变与自然选择综合',
        '适应性地形移动平衡学说与异域生殖隔离物种形成',
        '捕食-被捕食种群周期振荡与生态位竞争排斥原理',
        '多基因数量性状遗传力分解与自然选择基本定理',
      ],
      methodsEn: ['Hardy-Weinberg Diffusion Equations', 'Experimental Population Cage Microcosms', 'Biometric Variance-Component Partitioning'],
      methodsZh: ['群体遗传频率扩散方程推演', '实验种群笼世代选择追踪', '数量遗传方差分量剖分法'],
      objectsEn: ['Polymorphic Natural Populations', 'Allopatric Island & Continental Subspecies', 'Two-Species Competitive Microcosms'],
      objectsZh: ['多态自然杂交种群', '地理隔离亚种地理宗', '双物种竞争实验微群落'],
    },
    {
      maxYear: 2012,
      topicsEn: [
        'Inclusive Fitness & Kin-Selection Altruism Inequalities (rb > c)',
        'Punctuated Equilibria & Mass-Extinction Marine Diversity Dynamics',
        'Endosymbiotic Bacterial Origin of Mitochondria & Chloroplasts',
        'Neutral Theory of Molecular Evolution & Molecular-Clock Divergence',
      ],
      topicsZh: [
        '广义适合度与亲缘选择利他行为汉密尔顿不等式',
        '间断平衡演化节律与显生宙海洋集群绝灭动力学',
        '真核细胞线粒体与叶绿体的内共生细菌起源说',
        '分子演化中性漂变学说与蛋白质分子钟分歧速率',
      ],
      methodsEn: ['Sepkoski Compendium Rarefaction', 'Ribosomal 16S rRNA Distance Trees', 'Coalescent Genealogical Sampling'],
      methodsZh: ['古生物属种数据库抽样标准化', '核糖体 RNA 分子演化树构建', '溯祖谱系随机抽样推断'],
      objectsEn: ['Mass-Extinction Boundary Clades', 'Eusocial Hymenoptera Colonies', 'Cambrian Burgess-Shale Body Plans'],
      objectsZh: ['大绝灭界线演化支系', '真社会性膜翅目昆虫群落', '寒武纪布尔吉斯页岩动物群'],
    },
  ],

  bio_neuro: [
    {
      maxYear: 1945,
      topicsEn: [
        'Golgi Silver-Chromate Staining & Discrete Neuron Contiguity Doctrine',
        'Excitatory & Inhibitory Spinal Reflex-Arc Synaptic Integration',
        'Cholinergic Chemical Neurotransmission Across Vagus Nerve Synapses',
        'Cortical Cytoarchitectonic Brodmann Maps & Aphasia Localization',
      ],
      topicsZh: [
        '高尔基镀银染色法与独立神经元突触邻接学说',
        '脊髓反射弧兴奋与抑制突触整合作用原理',
        '迷走神经末梢乙酰胆碱化学递质跨突触传递',
        '大脑皮层细胞构筑分区图谱与失语症功能定位',
      ],
      methodsEn: ['Silver-Nitrate Histological Tracing', 'Isolated Frog-Heart Vagus Perfusion', 'Kymograph Action-Current Recording'],
      methodsZh: ['硝酸银组织切片神经追踪', '离体蛙心迷走神经灌流双腔实验', '记纹鼓神经动作电流记录'],
      objectsEn: ['Cerebellar Purkinje Dendritic Arbors', 'Neuromuscular End-Plate Junctions', 'Brodmann Cortical Columns'],
      objectsZh: ['小脑浦肯野细胞树突丛', '神经肌肉终板接头', '大脑皮层细胞构筑功能区'],
    },
    {
      maxYear: 2010,
      topicsEn: [
        'Voltage-Gated Sodium-Potassium Conductance Equations of Action Potentials',
        'Orientation-Selective Simple & Complex Receptive Fields in Striate Cortex',
        'Hippocampal Place-Cell Cognitive Maps & Hebbian Long-Term Potentiation',
        'Single-Ion-Channel Picoampere Currents via Gigaseal Patch Clamping',
      ],
      topicsZh: [
        '动作电位电压门控钠钾离子电导非线性微分方程',
        '初级视皮层方位选择性简单与复杂感受野功能柱',
        '海马位置细胞空间认知地图与突触长时程增强 (LTP)',
        '高阻封接膜片钳单离子通道皮安级电流直接记录',
      ],
      methodsEn: ['Voltage-Clamp Patch Recording', 'Extracellular Tungsten Microelectrodes', 'BOLD Functional MRI Contrast'],
      methodsZh: ['轴突电压钳与高阻膜片钳记录', '细胞外钨丝微电极单细胞记录', '血氧水平依赖功能核磁成像'],
      objectsEn: ['Squid Giant Axons', 'Visual Striate Receptive Fields', 'Hippocampal CA1 Pyramidal Synapses'],
      objectsZh: ['枪乌贼巨型神经轴突', '初级视皮层方位功能柱', '海马 CA1 锥体细胞突触'],
    },
  ],

  med_clin: [
    {
      maxYear: 1450,
      topicsEn: [
        'Head-to-Toe Cranial & Skeletal Trauma Examination & Splinting Verdicts',
        'Six-Meridian Febrile Syndrome Differentiation & Herbal Decoction Formulas',
        'Humoral Crisis Prognosis, Pulse Semiotics & Dietary Regimens',
        'Cataract Couching, Tracheotomy & Antiseptic Wine Wound Dressing',
      ],
      topicsZh: [
        '颅脑与骨骼创伤从头至足分级诊察、整复与预后判词',
        '伤寒卒病六经辨证纲领与经方君臣佐使配伍法度',
        '四体液失衡病程转归、寸口脉象辨析与食疗调摄',
        '金针拨障白内障术、骨折夹板固定与酒洗清创外治法',
      ],
      methodsEn: ['Pulse, Tongue & Symptom Case Collation', 'Decoction Dose-Response Observation', 'Anatomical Osteology & Wound Suturing'],
      methodsZh: ['四诊脉案证候归类法', '汤液方剂加减临证验案', '骨骼解剖比对与清创缝合术'],
      objectsEn: ['Epidemic Febrile Case Ledgers', 'Materia Medica Herbal Compendia', 'Battlefield Fracture & Cranial Wounds'],
      objectsZh: ['伤寒温病临证医案录', '本草道地药材图谱', '金疮骨折与颅脑外伤病例'],
    },
    {
      maxYear: 1899,
      topicsEn: [
        'Closed Pulmonary & Systemic Blood Circulation Propelled by Cardiac Valves',
        'Variola Cowpox Inoculation & Attenuated Pathogen Active Immunity',
        'Carbolic Antiseptic Surgery & Pure-Culture Germ Postulates of Infection',
        'Ether Inhalation Anesthesia, Stethoscope Auscultation & Cellular Pathology',
      ],
      topicsZh: [
        '心室瓣膜单向泵血与体肺闭合血液循环定量推证',
        '牛痘接种预防天花与减毒病原体主动免疫原理',
        '石炭酸外科无菌消毒术与特定病原菌科赫四法则',
        '乙醚吸入全身麻醉、听诊器胸部叩听诊与细胞病理学',
      ],
      methodsEn: ['Arterial Ligature & Vivisection Flow Calculation', 'Agar Pure-Culture Isolation & Staining', 'Comparative Ward Mortality Audits'],
      methodsZh: ['血管结扎活体搏出量定量推算', '固体培养基纯种分离染色法', '无菌术前后病房死亡率对照'],
      objectsEn: ['Systemic Vascular Circulation', 'Anthrax, Tubercle & Rabies Cultures', 'Surgical & Obstetrical Hospital Wards'],
      objectsZh: ['体循环与静脉瓣血管系', '炭疽与结核纯培养菌株', '外科截肢与产科临床病房'],
    },
    {
      maxYear: 2011,
      topicsEn: [
        'Antibacterial Penicillium & Streptomycin Inhibition of Septic Infections',
        'Double-Blind Randomized Controlled Survival Trials & Hazard Ratios',
        'Purified Pancreatic Insulin Reversal of Diabetic Ketoacidosis',
        'Oncogene Tyrosine-Kinase Inhibition (Imatinib) & Triple Antiretroviral Therapy',
      ],
      topicsZh: [
        '青霉菌素与链霉素抑菌圈效应及败血症特效救治',
        '双盲随机对照临床试验设计与生存风险比统计评估',
        '胰岛素提取纯化逆转重症糖尿病酮症酸中毒',
        '靶向酪氨酸激酶抑制剂 (格列卫) 与艾滋病鸡尾酒联合抗病毒疗法',
      ],
      methodsEn: ['Multi-Center Phase III RCT', 'Kaplan-Meier Hazard Stratification', 'Radioimmunoassay Hormone Titration'],
      methodsZh: ['多中心双盲随机对照临床试验', '卡普兰-迈耶生存曲线分层分析', '放射免疫微量激素测定法'],
      objectsEn: ['Bacteremic & Tuberculosis Patient Cohorts', 'Chronic Myeloid Leukemia Kinases', 'Coronary Thrombolysis Registries'],
      objectsZh: ['重症细菌感染临床队列', '慢性粒细胞白血病融合激酶', '冠心病溶栓与支架随访队列'],
    },
  ],

  pub_health: [
    {
      maxYear: 499,
      topicsEn: [
        'Airs, Waters & Marshland Siting in Seasonal Epidemic Prevention',
        'Lead-Free Terracotta Aqueducts, Public Baths & Cloaca Drainage',
        'Civic Granary Famine Relief & Wholesome Regimens Against Pestilence',
      ],
      topicsZh: [
        '水土风候、沼泽湿气规避与岁时疫病预防篇',
        '陶管引水渡槽、公共浴池与都城暗渠排污规制',
        '城邑义仓备荒赈济与井泉洁净防疫法度',
      ],
      methodsEn: ['Topographical Water-Quality Comparison', 'Seasonal Epidemic Chronicle Collation', 'Civic Mortality & Household Tallying'],
      methodsZh: ['城邑水源地势实地勘验', '四时疫疠病候节气对勘', '郡县户籍疾疫册籍核录'],
      objectsEn: ['Ancient Walled Cities & River Ports', 'Spring Aqueducts & Public Cisterns', 'Seasonal Fever Outbreak Districts'],
      objectsZh: ['古典都城与河港聚落', '引水蓄水池与排水沟渠', '夏秋时疫流行坊里'],
    },
    {
      maxYear: 1450,
      topicsEn: [
        'Forty-Day Maritime Port Quarantine & Plague Lazaretto Isolation',
        'Municipal Sanitary Statutes, Waste Removal & Hospital Ward Segregation',
        'Early Variolation Inoculation & Prefectural Famine-Epidemic Relief',
      ],
      topicsZh: [
        '海港四十日检疫隔离规制与疫区医馆分治法',
        '市镇街道清污卫生条例与惠民药局防疫规程',
        '早期痘苗接种雏形与常平义仓荒政防疫考',
      ],
      methodsEn: ['Port Bill-of-Health Cordons', 'Municipal Sanitary Inspection', 'Prefectural Epidemic Relief Ledgers'],
      methodsZh: ['港口检疫通行证封锁制', '市镇水源秽物巡检规制', '州县荒政施药册籍稽核'],
      objectsEn: ['Maritime Trading Ports & Caravans', 'Municipal Wells & Canal Conduits', 'Plague-Stricken Guild Quarters'],
      objectsZh: ['通商海港与驿道商队', '市镇官井与河渠水系', '疫病流行城厢街坊'],
    },
    {
      maxYear: 1899,
      topicsEn: [
        'Waterborne Cholera Transmission Traced to Contaminated Street Pumps',
        'Municipal Sand-Filtered Waterworks, Closed Sewers & Infant Survival',
        'Chlorinated Handwashing Antisepsis Against Puerperal Fever Mortality',
        'Bills-of-Mortality Life Tables & Industrial Artisans’ Occupational Lung Disease',
      ],
      topicsZh: [
        '霍乱水源传播铁证：宽街水泵死亡点图与供水公司自然实验',
        '城市慢砂滤净水厂、密闭排污管网与婴儿死亡率断崖下降',
        '漂白粉洗手消毒阻断产褥热院内交叉感染死亡率对照',
        '生命统计寿命表编制与矿工纺织工职业尘肺流行病学调查',
      ],
      methodsEn: ['Spatial Cholera & Wastewater Surveillance', 'Natural-Experiment Water-Company Comparison', 'Age-Standardized Parish Life Tables'],
      methodsZh: ['街道病例门牌空间点图测绘', '混居街区不同供水户自然实验对照', '年龄标化人口死亡寿命表法'],
      objectsEn: ['Metropolitan Waterworks & Sanitation Districts', 'Maternity Clinics & Tenement Wards', 'Coal-Mining & Textile Workforce Rolls'],
      objectsZh: ['大都市供水排污卫生辖区', '产科教学病房与贫民窟街区', '煤矿与纺织厂劳工名册'],
    },
    {
      maxYear: 1954,
      topicsEn: [
        'Anopheles & Aedes Mosquito Vector Control in Malaria and Yellow Fever',
        'Dietary Micronutrient Deficiency Etiology of Pellagra, Rickets & Beriberi',
        'Asymptomatic Typhoid Carrier Tracing, Milk Pasteurization & Diphtheria Toxoid',
        'Industrial Coal-Smoke Smog Episodes & Excess Respiratory Mortality',
      ],
      topicsZh: [
        '按蚊与伊蚊媒介阻断控制疟疾及黄热病传播流行病学',
        '糙皮病、佝偻病与脚气病的膳食微量营养素缺乏病因确证',
        '无症状伤寒带菌者流调溯源、牛奶巴氏消毒与白喉类毒素免疫',
        '城市燃煤浓雾烟尘事件与呼吸系统超额死亡率峰值分析',
      ],
      methodsEn: ['Vector Larvicide & Drainage Field Trials', 'Institutional Dietary Depletion-Repletion Audits', 'Contact-Tracing Bacteriological Screening'],
      methodsZh: ['蚊媒孳生地清除对照试验', '膳食营养干预前后队列核查', '接触者细菌学咽拭与水源流调'],
      objectsEn: ['Canal-Zone & Tropical Marsh Settlements', 'Urban Milk-Supply & Water Distribution', 'Coal-Basin Industrial Boroughs'],
      objectsZh: ['热带运河工程与湿地聚落', '城市乳品供应与市政水网', '燃煤工业盆地市镇居民'],
    },
    {
      maxYear: 2012,
      topicsEn: [
        'Prospective Cigarette-Smoking Dose-Response & Lung-Cancer Mortality',
        'Fine Particulate Air Pollution (PM2.5) & Cardiopulmonary Survival Across Cities',
        'Civil-Service Hierarchy Status Syndrome & Social Determinants of Longevity',
        'Ring-Vaccination Smallpox Eradication & Glucose-Electrolyte Oral Rehydration',
      ],
      topicsZh: [
        '吸烟剂量反应与肺癌冠心病超额死亡率数十年追踪队列',
        '城市细颗粒物空气污染 (PM2.5) 与心肺预期寿命折损六城研究',
        '公务员职级地位综合征与健康预期寿命的社会决定梯度',
        '天花环形接种全球根除策略与口服补液盐挽救霍乱脱水患儿',
      ],
      methodsEn: ['Multi-Decade Prospective Cohort Follow-Up', 'Case-Control Odds-Ratio Stratification', 'Cox Proportional-Hazards Adjustment'],
      methodsZh: ['数十年大规模前瞻性队列随访', '病例对照优势比分层匹配', '多变量生存风险混杂校正'],
      objectsEn: ['Civil-Servant Socioeconomic Hierarchies', 'National Universal-Coverage Registries', 'Multi-City Ambient Air Monitoring Cohorts'],
      objectsZh: ['多职级公职人员长期随访队列', '全国全民医保出生登记库', '跨城市大气颗粒物暴露人群'],
    },
  ],

  // ================= EARTH & CHEMISTRY =================
  chem_org: [
    {
      maxYear: 1660,
      topicsEn: [
        'Fractional Alembic Distillation of Mineral Acids & Essential Spirits',
        'Cupellation Assay of Precious Metals & Bronze-Tin Alloy Proportions',
        'Crystallization of Vitriols, Saltpeter, Alum & Alkali Carbonates',
        'High-Fired Celadon Reduction Glazes & Cinnabar-Vermilion Sublimation',
      ],
      topicsZh: [
        '曲颈甑分段蒸馏强酸醇露与冷凝提纯法',
        '灰吹法金银试金分金术与青铜六齐锡铅配比',
        '胆矾、硝石、明矾与纯碱重结晶提纯法',
        '高温还原青瓷釉色烧成与丹砂升华炼制考',
      ],
      methodsEn: ['Alembic Water-Bath Fractional Distillation', 'Cupel Furnace Oxidation Assay', 'Calcination & Lixiviation Crystallization'],
      methodsZh: ['水浴曲颈甑分馏术', '骨灰皿高温氧化试金法', '煅烧浸取重结晶术'],
      objectsEn: ['Mineral Ores & Metallic Alloys', 'Vitriol, Nitre & Alkali Salts', 'Porcelain Kiln Reduction Glazes'],
      objectsZh: ['五金矿石与铜锡合金', '矾硝碱盐矿物结晶', '窑变瓷釉与丹药升华物'],
    },
    {
      maxYear: 1899,
      topicsEn: [
        'Conservation of Mass & Oxygen Stoichiometry in Closed-Vessel Combustion',
        'Periodic Law of Atomic Weights & Prediction of Undiscovered Elements',
        'Tetravalent Carbon Valence, Kekulé Benzene Rings & Tetrahedral Chirality',
        'Urea & Coal-Tar Aniline Total Synthesis Bridging Organic and Inorganic Matter',
      ],
      topicsZh: [
        '密闭容器燃烧质量守恒定律与氧化学说定量推翻燃素论',
        '元素原子量周期律表编制与未知新元素性质精准预言',
        '四价碳链、凯库勒苯环共轭结构与四面体不对称旋光手性',
        '尿素与煤焦油苯胺紫人工合成打破无机与有机生命力藩篱',
      ],
      methodsEn: ['Precision Gasometer & Balance Gravimetry', 'Polarimetric Tartrate Crystal Resolution', 'Vapor-Density Molecular-Weight Titration'],
      methodsZh: ['精密天平气量计闭合称量法', '旋光仪酒石酸对映晶体拆分', '蒸气密度分子量滴定测定'],
      objectsEn: ['Periodic Element Families', 'Aromatic Coal-Tar Derivatives', 'Enantiomeric Tartrate Crystals'],
      objectsZh: ['元素周期表主族单质与氧化物', '芳香族煤焦油衍生物', '手性旋光有机酸盐晶体'],
    },
    {
      maxYear: 2012,
      topicsEn: [
        'Quantum-Mechanical Resonance Hybridization of the Chemical Bond',
        'Conservation of Orbital Symmetry in Concerted Pericyclic Reactions',
        'Palladium-Catalyzed Cross-Coupling & Asymmetric Hydrogenation Synthesis',
        'Retrosynthetic Disconnection of Complex Polycyclic Natural Products',
      ],
      topicsZh: [
        '化学键量子力学杂化轨道理论与共振稳定能解析',
        '协同周环反应前线分子轨道对称守恒伍德沃德-霍夫曼规则',
        '钯催化交叉偶联与手性配体不对称氢化精准合成',
        '复杂多环天然产物逆合成分析断键策略与全合成',
      ],
      methodsEn: ['Palladium Cross-Coupling', '2D Nuclear Magnetic Resonance & Mass Spec', 'Density Functional Theory (DFT)'],
      methodsZh: ['过渡金属催化交叉偶联', '二维核磁共振与高分辨质谱解析', '密度泛函电子结构计算'],
      objectsEn: ['Enantioselective Transition Complexes', 'Conjugated Polyene Macrocycles', 'Supramolecular Host-Guest Cages'],
      objectsZh: ['手性过渡金属催化配合物', '共轭多烯大环天然产物', '超分子主客体冠醚笼'],
    },
  ],

  mat_sci: [
    {
      maxYear: 1899,
      topicsEn: [
        'Pneumatic Decarburization of Molten Pig Iron into Structural Steel',
        'Sulfur-Crosslinked Vulcanization of Temperature-Stable Elastomers',
        'Cryolite Molten-Salt Electrolytic Smelting of Metallic Aluminum',
        'High-Vacuum Carbonized Filament Endurance & Optical Glass Dispersion',
      ],
      topicsZh: [
        '转炉无燃料吹氧自热脱碳炼制大批量结构钢工艺',
        '天然橡胶硫磺加热交联改性制备耐寒耐热弹性体',
        '冰晶石熔盐电解氧化铝规模化冶炼轻质金属铝',
        '高真空高阻碳化灯丝寿命与特种硼硅光学玻璃配方',
      ],
      methodsEn: ['Metallographic Etched Phase Microscopy', 'Tensile Stress-Strain Rupture Testing', 'Molten-Electrolyte Hall Electrolysis'],
      methodsZh: ['金相腐蚀显微组织观察', '拉伸应力-应变断裂测试', '熔融盐电解精炼法'],
      objectsEn: ['Martensitic Iron-Carbon Alloys', 'Vulcanized Latex Polymers', 'Borosilicate Achromatic Lenses'],
      objectsZh: ['铁碳马氏体相变钢材', '交联硫化高分子橡胶', '硼硅酸盐消色差光学玻璃'],
    },
    {
      maxYear: 2011,
      topicsEn: [
        'Zone-Refined Single-Crystal Silicon & Planar Oxide Photolithography',
        'Layered Lithium-Cobalt-Oxide Intercalation Cathodes for 4V Batteries',
        'MOCVD Gallium-Nitride Heterojunctions for High-Brightness Blue LEDs',
        'Mechanical Exfoliation of Monolayer Graphene & Massless Dirac Transport',
      ],
      topicsZh: [
        '区熔提纯单晶硅片与二氧化硅钝化平面光刻集成工艺',
        '层状钴酸锂可逆脱嵌正极材料与 4V 可充电锂离子电池',
        '氮化镓薄膜外延 p 型退火与高亮度蓝光半导体发光二极管',
        '单原子层石墨烯微机械剥离制备与室温无质量狄拉克输运',
      ],
      methodsEn: ['Molecular Beam Epitaxy (MBE)', 'Scanning Tunneling Atomic Imaging', 'Czochralski Crystal Pulling & Ion Implantation'],
      methodsZh: ['分子束外延单晶薄膜生长', '扫描隧道显微镜原子级成像', '直拉法单晶生长与离子注入掺杂'],
      objectsEn: ['2D Honeycomb Lattices', 'Blue GaN LED Heterojunctions', 'Low-Loss Fused-Silica Optical Fibers'],
      objectsZh: ['单层蜂窝碳晶格薄膜', '氮化镓双异质结外延片', '超低损耗掺杂石英通信光纤'],
    },
  ],

  earth_clim: [
    {
      maxYear: 1699,
      topicsEn: [
        'Magnetic Compass Declination & True-North Meridian Offset',
        'Alluvial Siltation Rates, Uplifted Marine Fossils & Deep Erosion Cycles',
        'Mineral Vein Stratigraphy, Shaft Ventilation & Ore Assaying',
        'Monsoon Wind Reversals & Lunar Spring-Neap Tidal Harmonics',
      ],
      topicsZh: [
        '磁针偏角实测与地理真北子午线差值考辨',
        '河流泥沙冲积平原成陆速率与太行山海螺化石推证',
        '金属矿脉地层走向、竖井通风排水与矿石品位试炼',
        '季风信风岁时转向与朔望大潮小潮月相谐振规律',
      ],
      methodsEn: ['Magnetic Needle Azimuth Surveying', 'Outcrop Stratum Dip-and-Strike Mapping', 'Tidal Gauge Harmonic Tabulation'],
      methodsZh: ['水浮与缕悬磁针方位实测', '岩层产状露头剖面踏勘', '验潮碑朔望潮位记录法'],
      objectsEn: ['Alluvial River Deltas & Loess Cliffs', 'Metalliferous Vein Outcrops', 'Semidiurnal Estuarine Tides'],
      objectsZh: ['冲积三角洲与黄土侵蚀剖面', '含矿石英脉岩层露头', '河口半日潮汐涌浪'],
    },
    {
      maxYear: 1899,
      topicsEn: [
        'Uniformitarian Rock-Cycle Uplift, Unconformities & Deep Geological Time',
        'Pleistocene Alpine Erratic Boulders & Continental Ice-Sheet Glaciations',
        'Infrared Carbonic-Acid Absorption & Fossil-Coal Atmospheric Warming',
        'Global Barometric Isobars, Coriolis Trade-Wind Cells & Ocean Currents',
      ],
      topicsZh: [
        '将今论古均变论岩石循环、角度不整合面与地球深时尺度',
        '冰川漂砾擦痕遗迹与更新世大陆冰盖周期性进退学说',
        '大气碳酸气体红外热辐射吸收与燃煤全球增温定量估算',
        '全球等压线天气图、科里奥利偏转信风环流与大洋暖流测绘',
      ],
      methodsEn: ['Cross-Sectional Lithostratigraphic Mapping', 'Bolometric Infrared Gas Absorption', 'Barometric Telegraph Synoptic Charting'],
      methodsZh: ['区域地层柱状剖面对比测绘', '辐射热测定仪气体红外吸收实验', '电报同步气压天气图分析'],
      objectsEn: ['Huttonian Angular Unconformities', 'Glacial Moraine Valleys', 'Tropospheric Carbonic-Acid Columns'],
      objectsZh: ['角度不整合侵蚀岩层界面', '冰碛垄与冰川擦痕谷地', '对流层水汽与二氧化碳气柱'],
    },
    {
      maxYear: 2012,
      topicsEn: [
        'Seafloor Paleomagnetic Reversal Stripes & Subducting Lithospheric Plates',
        'Deterministic Nonperiodic Chaos in Convective Atmospheric Equations',
        'Mauna Loa CO2 Secular Rise & 800-kyr Antarctic Ice-Core Glacial Cycles',
        'K-Pg Boundary Iridium Fallout & Chicxulub Bolide Impact Winter',
      ],
      topicsZh: [
        '洋底古地磁正反条带对称扩张与岩石圈板块俯冲构造综合',
        '大气热对流简化方程组确定性非周期混沌蝴蝶效应吸引子',
        '莫纳罗亚大气二氧化碳长期上升曲线与南极冰芯八十万年温室周期',
        '白垩-古近纪界线铱元素异常富集与小行星撞击全球核冬天假说',
      ],
      methodsEn: ['Isotopic Mass Spectrometry (δ18O)', 'Coupled Ocean-Atmosphere GCMs', 'Seismic Tomography Inversion'],
      methodsZh: ['冰芯与有孔虫氧同位素古温度质谱', '海气耦合大气环流数值模拟', '全球地震波走时层析反演'],
      objectsEn: ['Mid-Ocean Spreading Ridges', 'Planetary Rossby Waveguides', 'Vostok & Dome-C Polar Ice Cores'],
      objectsZh: ['大洋中脊对称磁条带基底', '行星尺度罗斯贝波导急流', '南极深钻古大气气泡冰芯'],
    },
  ],

  // ================= SOCIETY & HUMANITIES =================
  econ_game: [
    {
      maxYear: 1899,
      topicsEn: [
        'Division of Labor, Market Extent & Self-Regulating Relative Prices',
        'Comparative Advantage Gains in Two-Country Reciprocal Trade',
        'Cournot Duopoly Reaction Curves & Monopoly Marginal Revenue Pricing',
        'Diminishing Marginal Utility & Walrasian Tâtonnement Market Clearing',
      ],
      topicsZh: [
        '工场劳动分工细化、市场广度边界与相对价格自发调节机制',
        '跨国贸易比较优势分工定理与互惠要素禀赋收益分析',
        '古诺双寡头产量反应曲线均衡与自然垄断边际收益定价',
        '边际效用递减价值论与瓦尔拉斯一般均衡试探出清方程组',
      ],
      methodsEn: ['Marginal Calculus Optimization', 'Partial-Equilibrium Supply-Demand Schedules', 'Comparative Cost Accounting'],
      methodsZh: ['边际微积分极值一阶条件', '局部均衡供求弹性几何图解', '跨国相对劳动成本核算'],
      objectsEn: ['Competitive Commodity & Grain Exchanges', 'Duopolistic Spring-Water & Rail Markets', 'Bilateral Tariff Schedules'],
      objectsZh: ['自由竞争谷物与商品市场', '双寡头铁路与矿泉垄断市场', '双边关税贸易商品表'],
    },
    {
      maxYear: 2007,
      topicsEn: [
        'Non-Cooperative Mixed-Strategy Equilibrium Points in N-Person Games',
        'Impossibility of Non-Dictatorial Social Welfare Aggregation of Preferences',
        'Adverse Selection in Asymmetric-Information Markets ("The Market for Lemons")',
        'Prospect-Theory Loss Aversion, Reference Dependence & Probability Weighting',
      ],
      topicsZh: [
        'N 人非合作有限博弈混合策略纳什均衡存在性不动点证明',
        '个体偏好公理化集结为社会福利函数的阿罗不可能定理',
        '非对称信息市场逆向选择机制与次品驱逐良品的柠檬市场崩溃',
        '不确定条件下前景理论参考点依赖、损失厌恶与非线性概率权重',
      ],
      methodsEn: ['Kakutani Fixed-Point Theorem', 'Vickrey Truthful Second-Price Auctions', 'Deferred-Acceptance Stable Matching'],
      methodsZh: ['角谷不动点拓扑存在性证明', '维克里次价密封激励相容拍卖', '延迟接受稳定匹配算法'],
      objectsEn: ['Asymmetric-Information Markets', 'Two-Sided Residency & School Matching Pools', 'Sealed-Bid Spectrum Auctions'],
      objectsZh: ['信息不对称二手车与信贷保险市场', '医学生与学校双边匹配池', '密封竞价公共频谱拍卖场'],
    },
  ],

  econ_pol: [
    {
      maxYear: 499,
      topicsEn: [
        'Ever-Normal Granary Counter-Cyclical Purchasing & Famine Price Stabilization',
        'State Salt-and-Iron Fiscal Monopolies vs. Private Artisan Trade',
        'Agrarian Land-Tithe Equity, Household Registers & Coinage Weight Standards',
      ],
      topicsZh: [
        '常平平准丰年籴入荒年粜出逆周期稳价机制考',
        '盐铁官营专卖财政汲取与民间工商流通利弊辩',
        '井田什一税制、编户垦田核验与铸币轻重衡法',
      ],
      methodsEn: ['Granary & Tax-Roll Auditing', 'Coinage Weight Assay & Price Chronicles', 'Fiscal Debate Memorial Collation'],
      methodsZh: ['郡国仓谷算缗册籍稽核', '铸币轻重成色与谷价考辨', '盐铁平准食货奏议对勘'],
      objectsEn: ['Ever-Normal Granary Reserves', 'Salt, Iron & Market Toll Ledgers', 'Smallholder Peasant Tax Households'],
      objectsZh: ['郡县常平仓谷储备', '盐铁市租关市账册', '编户齐民自耕农田亩'],
    },
    {
      maxYear: 1450,
      topicsEn: [
        'Paper-Note Credit Circulation, Bullion Reserves & Debasement Inflation',
        'Commutation of Corvée Labor into Assessed Silver & Land-Cadastre Equity',
        'Maritime Merchant Guilds, Commenda Risk-Sharing & Customs Tariffs',
      ],
      topicsZh: [
        '纸币钱引信用发行、准备金兑现与滥发贬值物价考',
        '力役折纳钱银赋税改革与鱼鳞图册田亩清丈均平',
        '远洋海商合本朋充契约分险与市舶抽分税则研究',
      ],
      methodsEn: ['Cadastre Land-Survey Auditing', 'Note-Issuance & Grain-Price Collation', 'Merchant Guild Ledger Comparison'],
      methodsZh: ['州县田亩鱼鳞册籍清丈', '钞法发行额与米银比价对勘', '行会海商账册契约比对'],
      objectsEn: ['Paper-Voucher & Bullion Treasuries', 'Maritime Customs & Salt Monopoly Rolls', 'Tenant & Freeholder Agrarian Estates'],
      objectsZh: ['纸钞库银平准司库', '市舶司与盐茶专卖账册', '庄园佃户与主户田产'],
    },
    {
      maxYear: 1825,
      topicsEn: [
        'Mercantilist Bullion Balances vs. Free Grain Circulation & Natural Order',
        'Differential Land Rent, Population Pressure & Diminishing Agrarian Returns',
        'Public Debt Sinking Funds, Tax Incidence & Colonial Trade Monopolies',
      ],
      topicsZh: [
        '重商主义金银贸易差额论批判与谷物自由流通自然秩序',
        '级差地租分配、人口增长压力与土地边际报酬递减律',
        '公债偿债基金信用、赋税转嫁归宿与特许贸易公司垄断批判',
      ],
      methodsEn: ['National Produce & Rent Circulation Tables', 'Historical Grain-Price & Wage Series', 'Tax-Incidence Comparative Deduction'],
      methodsZh: ['社会总产品再生产经济表法', '长时段谷价与货币购买力序列', '赋税归宿各阶级分担推演'],
      objectsEn: ['Corn-Law Grain & Agrarian Leases', 'Chartered Maritime Trading Companies', 'Sovereign Bond & Customs Revenues'],
      objectsZh: ['谷物关税与农场租佃契约', '特许远洋贸易公司账册', '国债公债与关税岁入'],
    },
    {
      maxYear: 1899,
      topicsEn: [
        'Surplus-Value Accumulation, Industrial Reserve Armies & Working-Day Limits',
        'Conspicuous Leisure, Pecuniary Emulation & Gilded-Age Wealth Concentration',
        'Bimetallic Gold-Standard Crises & Central-Bank Lender-of-Last-Resort Rules',
      ],
      topicsZh: [
        '工业资本剩余价值积累、产业后备军波动与法定工作日界限',
        '有闲阶级炫耀性消费、金钱竞赛符号与镀金时代财富极化',
        '金本位信贷挤兑恐慌与中央银行最后贷款人贴现窗口准则',
      ],
      methodsEn: ['Parliamentary Factory-Inspector Ledger Analysis', 'Class-Share National Income Accounting', 'Clearinghouse Reserve Panic Auditing'],
      methodsZh: ['议会工厂视察员蓝皮书工时统计', '地租利润工资国民收入份额核算', '票据交换所准备金挤兑复盘'],
      objectsEn: ['Steam-Mill Industrial Labor Markets', 'Railroad & Industrial Trust Monopolies', 'Nineteenth-Century Clearinghouse Banks'],
      objectsZh: ['蒸汽纺织厂雇佣劳工群体', '铁路与重工业托拉斯财团', '十九世纪票据清算银行体系'],
    },
    {
      maxYear: 2012,
      topicsEn: [
        'Effective-Demand Liquidity Traps & Counter-Cyclical Fiscal Multipliers',
        'Famine Entitlement Failures Despite Aggregate Food Availability',
        'Colonial Extractive vs. Inclusive Institutions in Long-Run Prosperity',
        'Minimum-Wage Natural Experiments & Randomized Anti-Poverty Micro-Trials',
      ],
      topicsZh: [
        '有效需求不足流动性陷阱与经济萧条期逆周期财政乘数效应',
        '粮食总供给充足条件下的交换权利崩溃与饥荒成因机制',
        '包容性与汲取性制度历史大分流对跨国长期人均收入的因果决定',
        '最低工资跨州自然实验与全球贫困陷阱随机对照田野微观评估',
      ],
      methodsEn: ['Cross-Border County Difference-in-Differences', 'Multi-Village Randomized Controlled Field Trials', 'Instrumental-Variable Historical Mortality Identification'],
      methodsZh: ['跨州接壤县域双重差分自然实验', '多村庄随机对照发展经济学田野试验', '历史定居者死亡率工具变量因果识别'],
      objectsEn: ['Great-Depression Aggregate Macro Accounts', 'Rural Public-Goods & Microcredit Communities', 'Fast-Food & Low-Wage Service Labor Markets'],
      objectsZh: ['大萧条宏观国民账户序列', '发展中国家农村公共品与小额信贷社区', '连锁服务业低薪劳动力市场'],
    },
  ],

  phil_logic: [
    {
      maxYear: 499,
      topicsEn: [
        'Categorical & Modal Syllogistic Figures of Necessary Deduction',
        'Allegory of Intelligible Forms vs. Sensory Appearances & Epistemic Ascent',
        'Mohist Canons of Naming, Kindred Sameness & Paradoxes of Motion',
      ],
      topicsZh: [
        '定言与模态三段论推理格位完备性及必然演绎公理',
        '理念世界与感官意见分界线及认识论辩证上升阶梯',
        '墨辩“名实合参”、“故理类”三物推论与白马飞矢名理考辨',
      ],
      methodsEn: ['Socratic Counterexample Dialectic', 'Schematic Variable-Letter Syllogistics', 'Stoic Propositional Conditional Schemata'],
      methodsZh: ['苏格拉底诘问反例辩证法', '字母变元三段论形式化推演', '命题假言选言推理格推演'],
      objectsEn: ['Aristotelian Categories & Predicables', 'Ethical Virtue & Polis Justice Dialogues', 'Zeno Paradoxes of Infinity & Motion'],
      objectsZh: ['十范畴与五谓词逻辑体系', '城邦正义与德性伦理对话', '无穷分割与飞矢不动悖论'],
    },
    {
      maxYear: 1599,
      topicsEn: [
        'Realism vs. Nominalism of Universal Concepts & Parsimony of Entities',
        'Supposition Theory, Insolubilia Self-Reference & Modal Consequence Rules',
        'Harmonization of Demonstrative Natural Reason & First-Cause Metaphysics',
      ],
      topicsZh: [
        '共相实在论与唯名论之争及实体不妄增简约原则',
        '指代逻辑理论、不可解自指语义悖论与模态推论规则',
        '自然理性必然论证与第一因形而上学体系之会通',
      ],
      methodsEn: ['Disputatio Distinction & Objection Synthesis', 'Terminist Supposition Semantic Analysis', 'Modal Consequence Countermodel Testing'],
      methodsZh: ['正反命题辨析与释疑综合法', '词项指代语义层次分析法', '模态推论反例检验法'],
      objectsEn: ['Universal Genera & Individual Substances', 'Self-Referential Liar Insolubilia', 'Demonstrative Metaphysical First Principles'],
      objectsZh: ['普遍属种共相与个体实体', '说谎者自指不可解命题', '形而上学第一原理体系'],
    },
    {
      maxYear: 1899,
      topicsEn: [
        'Hyperbolic Doubt, Cogito Certainty & Mind-Body Substance Dualism',
        'Synthetic A Priori Conditions of Possible Experience & Moral Autonomy',
        'Algebraic Laws of Boolean Logic & Quantified Predicate Begriffsschrift',
        'Humean Inductive Skepticism, Constant Conjunction & Utilitarian Calculus',
      ],
      topicsZh: [
        '普遍怀疑方法论、“我思故我在”第一确定性与身心二元论',
        '先天综合判断如何可能：感性时空直观形式与道德自律定言令式',
        '布尔思维规律代数化运算与弗雷格一阶量词谓词概念文字',
        '休谟归纳因果怀疑论、恒常联结习惯与功利主义最大幸福原则',
      ],
      methodsEn: ['Transcendental Deduction of Categories', 'Boolean Truth-Algebra Reduction', 'Axiomatic Quantifier-Predicate Calculus'],
      methodsZh: ['先验范畴演绎批判法', '布尔逻辑代数化简运算', '量词谓词公理化符号演算'],
      objectsEn: ['Pure & Practical Reason Antinomies', 'Arithmetic Foundations & Concept-Scripts', 'Social-Contract General Will Norms'],
      objectsZh: ['纯粹理性二律背反命题', '算术逻辑基础概念文字', '道德自律与契约规范体系'],
    },
    {
      maxYear: 2010,
      topicsEn: [
        'Formally Undecidable Arithmetic Propositions & Incompleteness of Consistency',
        'Tarski Undefined Semantic Truth Hierarchy in Formalized Languages',
        'Kripke Rigid Designators & Possible-Worlds Modal Necessity Semantics',
        'Original-Position Veil of Ignorance & Reflective Equilibrium Principles of Justice',
      ],
      topicsZh: [
        '形式算术系统不可判定命题与无矛盾性不可自证哥德尔不完备定理',
        '形式化语言真之语义定义分层消解说谎者悖论塔斯基定理',
        '可能世界模态可达关系语义学、严格指示词与后验必然命题',
        '无知之幕原初状态契约推演、平等自由与差别原则正义二准则',
      ],
      methodsEn: ['Gödel Numbering Arithmetization', 'Kripke Possible-Worlds Semantics', 'Ordinary-Language & Thought-Experiment Analysis'],
      methodsZh: ['哥德尔配数算术化自指构造', '克里普克可能世界关系语义模型', '反事实思想实验与反思平衡论证'],
      objectsEn: ['Self-Referential Formal Axioms', 'Moral Veil-of-Ignorance Contracts', 'Phenomenological Qualia & Intentionality'],
      objectsZh: ['自指形式算术公理系统', '无知之幕公平分配契约', '意识感受质与中文屋思想实验'],
    },
  ],

  ling_hist: [
    {
      maxYear: 499,
      topicsEn: [
        'Generative Meta-Rules & Context-Sensitive Phonetic Sandhi Alternations',
        'Six Principles of Logographic-Phonetic Script Construction (Liushu)',
        'Alexandrian Critical Signs & Homeric/Classical Textual Emendation',
      ],
      topicsZh: [
        '近四千条递归生成语法规则与语音连读音变形式体系',
        '象形指事会意形声转注假借“六书”古文字造字结构条例',
        '古典写本异文校勘记号与训诂名物词义笺释体系',
      ],
      methodsEn: ['Recursive Sutra Rule Ordering', 'Radical-Phonetic Character Decomposition', 'Bilingual Lexical List Collation'],
      methodsZh: ['元符号优先级递归重写规则', '字书部首形声偏旁系联法', '双语泥板字表对译排比'],
      objectsEn: ['Sumerian-Akkadian Lexical Tablets', 'Oracle-Bone & Bronze Ritual Inscriptions', 'Classical Sanskrit & Greek Rolls'],
      objectsZh: ['两河流域楔形泥板字表', '殷墟甲骨金文与竹简字书', '古典梵语经卷与希腊纸草卷'],
    },
    {
      maxYear: 1699,
      topicsEn: [
        'Rhyme-Table Initial-Final Phonological Reconstruction & Classical Exegesis',
        'Stemmatic Textual Criticism Exposing Anachronisms in Forged Charters',
        'Trilateral Semitic Root Morphology & Comparative Lexicography',
      ],
      topicsZh: [
        '等韵图三十六字母声韵调拼切拟音与古音分部考据',
        '写本谱系校勘学与词汇时代断层辨伪考证',
        '闪语三辅音词根屈折派生形态与多语辞书编纂',
      ],
      methodsEn: ['Rhyme-Table Initial-Final Cross-Tabulation', 'Philological Manuscript Stemma Collation', 'Root-and-Pattern Morphological Parsing'],
      methodsZh: ['反切声韵等呼纵横图表法', '异文版本源流对校辨伪术', '词根词型屈折范式归纳法'],
      objectsEn: ['Medieval Rhyme Books & Stone Classics', 'Monastic & Imperial Archival Charters', 'Classical Bilingual Glossaries'],
      objectsZh: ['中古切韵韵书与石经拓本', '修道院与秘阁古写本敕令', '古典多语对译辞书'],
    },
    {
      maxYear: 1945,
      topicsEn: [
        'Phonetic-Ideographic Decipherment of Trilingual Rosetta Hieroglyphs',
        'Regular Indo-European Consonant-Shift Laws & Comparative Cognate Trees',
        'Arbitrariness of the Linguistic Sign & Synchronic Structural Oppositions',
        'Cuneiform Trilingual Behistun Inscription & Sumerian-Akkadian Bilinguals',
      ],
      topicsZh: [
        '罗塞塔三语石碑王名圈表音表意复合圣书字破译体系',
        '印欧语系辅音轮转格林定律与历史比较同源谱系树重建',
        '语言符号能指所指任意性与共时音位结构对立系统论',
        '贝希斯敦悬崖三语楔形铭文与苏美尔-阿卡德双语词表释读',
      ],
      methodsEn: ['Comparative Cognate Phonology', 'Cartouche Proper-Name Cross-Matching', 'Minimal-Pair Phonemic Commutation'],
      methodsZh: ['同源词语音对应历史比较法', '双语专名音节交叉破译法', '最小对立对音位替换分析'],
      objectsEn: ['Ptolemaic Trilingual Basalt Stelae', 'Proto-Indo-European Cognate Lexicons', 'structural Phonological Inventories'],
      objectsZh: ['罗塞塔三语玄武岩石碑拓片', '原始印欧语同源词根表', '人类语言共时音位系统'],
    },
    {
      maxYear: 2012,
      topicsEn: [
        'Cryptanalytic Grid Decipherment of Mycenaean Linear B Syllabaries',
        'Context-Free vs. Transformational Generative Syntax & Universal Grammar',
        'Urban Sociolinguistic Vowel-Shift Stratification in Everyday Speech',
        'Cross-Linguistic Typological Universals of Word Order & Color Terms',
      ],
      topicsZh: [
        '无双语对照条件下迈锡尼线形文字 B 音节网格密码学破译',
        '自主句法深层转换生成语法与普遍语法贫困刺激论证',
        '城市日常口语元音链移的社会阶层变异与语言演变实证',
        '跨语系语序类型学蕴含共性与人类基本颜色词演化序列',
      ],
      methodsEn: ['Inflectional Triplet Grid Frequency Analysis', 'Constituent Phrase-Structure Diagnostics', 'Stratified Rapid-Speech Field Interviews'],
      methodsZh: ['词尾屈折交替频率网格推演', '句法成分移位与指代诊断测试', '跨阶层自然口语社会语言学抽样'],
      objectsEn: ['Knossos & Pylos Linear B Clay Tablets', 'Universal Syntactic Trees', 'Endangered Cross-Family Language Atlases'],
      objectsZh: ['克诺索斯线形文字 B 泥板档案', '跨语种句法生成树结构', '世界濒危语言类型学图谱'],
    },
  ],

  soc_net: [
    {
      maxYear: 1995,
      topicsEn: [
        'Strength of Weak Acquaintance Ties in Job Mobility & Community Cohesion',
        'Six-Degrees Small-World Chain Lengths in Traversing Acquaintance Networks',
        'Cumulative-Advantage Matthew Effects & De Solla Price Citation Power Laws',
        'Structural Holes, Brokerage Capital & Blockmodel Role Equivalence',
      ],
      topicsZh: [
        '人际弱连带跨圈层信息桥接优势与职业流动网络实证',
        '陌生人信件传递“六度分隔”小世界平均路径长度实验',
        '科学共同体荣誉分配马太效应与文献引证幂律累积优势模型',
        '社会网络结构洞跨群中介资本与角色块模型等价分解',
      ],
      methodsEn: ['Sociometric Matrix Blockmodeling', 'Snowball & Chain-Letter Path Tracing', 'Bibliometric Co-Citation Clustering'],
      methodsZh: ['社会测量邻接矩阵块模型分解', '滚雪球抽样与信件链路径追踪', '科学文献共被引网络聚类'],
      objectsEn: ['Boston Suburban Job-Search Tie Graphs', 'Scientific Co-Authorship & Citation Webs', 'Corporate Interlocking Directorate Boards'],
      objectsZh: ['跨社区求职人际关系图', '科学合作署名与引文网络', '企业交叉董事联结网络'],
    },
    {
      maxYear: 2012,
      topicsEn: [
        'Collective Small-World Clustering via Sparse Random Shortcut Rewiring',
        'Preferential-Attachment Emergence of Scale-Free Hub Topologies',
        'Modularity Maximization & Hierarchical Community Structure Detection',
        'Submodular Influence Maximization & Epidemic Thresholds on Complex Graphs',
      ],
      topicsZh: [
        '稀疏随机捷径重连涌现高聚类短路径小世界复杂网络',
        '增长与优先连接机制催生无标度枢纽幂律度分布拓扑',
        '模块度最大化算法与大规模复杂网络多尺度社团发现',
        '无标度网络传染病零阈值传播动力学与次模影响力最大化',
      ],
      methodsEn: ['Scale-Free Percolation Modeling', 'Girvan-Newman Betweenness Modularity', 'h-Index Bibliometric Trajectory Fitting'],
      methodsZh: ['无标度逾渗重整化主方程', '边介数递减社团模块度分割', 'h 指数引文动力学轨迹拟合'],
      objectsEn: ['Global Co-Authorship Graphs', 'Power-Grid & Autonomous Router Topologies', 'Viral Cascade Trees'],
      objectsZh: ['全球学者合著与引证大图', '电网与互联网自治域拓扑', '信息与疫情级联传播树'],
    },
  ],

  soc_ideo: [
    {
      maxYear: 499,
      topicsEn: [
        'Civic Virtue, Mixed Constitutional Regimes & Cycles of Oligarchic Decay',
        'Ritual Propriety, Moral Rectification of Names & Benevolent Governance',
        'Household Oikos Economy, Civic Friendship & Deliberative Assembly Rhetoric',
      ],
      topicsZh: [
        '公民德性、混合政体均衡与寡头僭主政体蜕变循环论',
        '礼乐教化、正名伦理秩序与仁政民本治道纲领',
        '家产城邦生计、公民友爱纽带与广场议事修辞秩序',
      ],
      methodsEn: ['Comparative Polis Constitution Classification', 'Historical Annalistic Praise-and-Blame Exegesis', 'Ethical-Political Dialogue Inquiry'],
      methodsZh: ['百余城邦政体比较分类法', '春秋史笔治乱兴衰义例考辨', '伦理与政治哲学对话辨析'],
      objectsEn: ['Hellenic & Roman Civic Constitutions', 'Classical Agrarian Kingdoms & City-States', 'Deliberative Citizen Assemblies'],
      objectsZh: ['古典城邦公民议事政制', '古典农耕邦国与礼法制度', '城邦公民大会与元老院'],
    },
    {
      maxYear: 1450,
      topicsEn: [
        'Nomadic-Sedentary Group Solidarity & Multi-Generation Dynastic Cycles',
        'Urban Guild Fraternities, Sworn Communes & Chartered Municipal Autonomy',
        'Scholar-Official Meritocratic Examinations vs. Hereditary Aristocratic Lineage',
      ],
      topicsZh: [
        '游牧与定居群体凝聚纽带盛衰及王朝四代兴替周期律',
        '手工业行会互助兄弟会与中世纪自治市镇宣誓公社秩序',
        '科举选贤士大夫文官流动与门阀世袭贵族政治比较',
      ],
      methodsEn: ['Universal Historical Cycle Comparison', 'Municipal Charter & Guild Statute Exegesis', 'Biographical Prosopography of Elites'],
      methodsZh: ['文明兴衰历史周期比较法', '自治市镇宪章与行会规约考释', '历代士族与科举登科录谱系考察'],
      objectsEn: ['Agrarian Empires & Steppe Confederations', 'Medieval Guild & Monastic Orders', 'Civil-Service Examination Elites'],
      objectsZh: ['农耕王朝与边疆游牧部族', '中世纪手工业行会与自治城市', '科举士大夫与门阀世族群体'],
    },
    {
      maxYear: 1825,
      topicsEn: [
        'State of Nature, Popular Sovereignty & Legitimate Foundations of the Social Contract',
        'Civic Republicanism, Religious Toleration & Separation of Ecclesiastical and Civil Power',
        'Commercial Refinement, Moral Sentiments & Rise of the Reading Public Sphere',
      ],
      topicsZh: [
        '自然状态、公意主权不可让渡原则与社会契约合法性基石',
        '公民共和主义、宗教宽容论与世俗政权公共理性边界',
        '商业文明风俗演进、同情道德情操与近代沙龙报刊公共领域兴起',
      ],
      methodsEn: ['Social-Contract State-of-Nature Deduction', 'Comparative Manners & Spirit-of-Laws Inquiry', 'Public-Sphere Pamphlet & Salon Critique'],
      methodsZh: ['自然状态与社会契约规范推演', '跨国政体风俗与法的精神比较', '启蒙公共舆论与道德情操辨析'],
      objectsEn: ['Constitutional Commonwealths & Republics', 'Coffeehouse & Print-Pamphlet Publics', 'Estates, Parlements & Voluntary Societies'],
      objectsZh: ['立宪共和国与公民契约共同体', '咖啡馆与小册子印刷公共空间', '等级议会与启蒙学术社团'],
    },
    {
      maxYear: 1899,
      topicsEn: [
        'Tyranny of Majority Opinion vs. Individual Liberty of Thought and Expression',
        'Alienation of Industrial Wage Labor, Class Struggle & Commodity Fetishism',
        'Transition from Mechanical to Organic Solidarity & Anomic Suicide Rates',
      ],
      topicsZh: [
        '防范多数人暴政、思想言论自由市场与群己权界划定原则',
        '现代大工业雇佣劳动异化、商品拜物教与阶级历史唯物论',
        '社会分工从机械团结向有机团结演进及失范型自杀率社会事实',
      ],
      methodsEn: ['Comparative Historical Institutional Analysis', 'Cross-Provincial Moral-Statistics Tabulation', 'Political-Economy Critique of Industrial Capitalism'],
      methodsZh: ['跨国民主制度与民情实地考察', '各省婚姻宗教与自杀统计交叉表法', '工业资本主义生产关系批判分析'],
      objectsEn: ['Democratic Voluntary Civic Associations', 'Nineteenth-Century Industrial Proletariat', 'European Civil & Confessional Registries'],
      objectsZh: ['民主社会自愿结社与地方自治', '十九世纪工厂产业工人群体', '欧洲各国户籍教区社会统计档案'],
    },
    {
      maxYear: 2005,
      topicsEn: [
        'Protestant Ascetic Ethic, Rational Bookkeeping & Bureaucratic Iron Cages',
        'Private Troubles vs. Public Structural Issues in the Sociological Imagination',
        'Print Capitalism, Vernacular Press & the Rise of Imagined National Communities',
        'Cultural Capital Reproduction, Habitus & Panoptic Disciplinary Institutions',
      ],
      topicsZh: [
        '新教入世禁欲伦理、理性簿记精神与现代科层制“铁笼”合理化',
        '把个人困境置于历史制度结构坐标中审视的社会学想象力宣言',
        '印刷资本主义、方言报刊阅读仪式与现代民族“想象的共同体”起源',
        '文化资本代际再生产、习性区隔与全景敞视规训权力谱系学',
      ],
      methodsEn: ['Ideal-Type Comparative Historical Sociology', 'Genealogical Archive & Discourse Critique', 'Ethnographic & Correspondence Class-Taste Mapping'],
      methodsZh: ['理想类型历史比较社会学分析', '监狱医院档案知识考古谱系学', '社会空间阶层品味多重对应分析'],
      objectsEn: ['Modern Bureaucratic Welfare & Carceral States', 'Elite Credentialing & Educational Hierarchies', 'Vernacular Print Public Spheres'],
      objectsZh: ['现代科层国家与规训机构', '精英教育文凭筛选再生产体系', '大众印刷报刊公共舆论空间'],
    },
  ],

  psych_behav: [
    {
      maxYear: 1945,
      topicsEn: [
        'Exponential Forgetting Curves & Spacing Effects in Nonsense-Syllable Recall',
        'Conditioned Salivary Reflexes, Extinction & Operant Reinforcement Schedules',
        'Gestalt Perceptual Grouping Laws of Figure-Ground, Closure & Prägnanz',
        'Pseudo-Environment Stereotypes & Manufacturing of Mass Public Opinion',
      ],
      topicsZh: [
        '无意义音节记忆指数遗忘曲线与间隔重复巩固效应',
        '经典条件反射建立消退规律与操作性强化行为塑造时间表',
        '格式塔知觉完形组织原则：图形背景分离、闭合律与似动现象',
        '拟态环境刻板印象滤镜与现代大众舆论形成心理机制',
      ],
      methodsEn: ['Controlled Serial-Relearning Chronometry', 'Kymograph Operant Conditioning Chambers', 'Tachistoscopic Perceptual Thresholds'],
      methodsZh: ['节省法序列重学反应时精密测量', '操作性条件反射斯金纳箱记录', '速示器视知觉阈限心理物理法'],
      objectsEn: ['Human Episodic Memory Curves', 'Pavlovian & Operant Conditioning Subjects', 'Newspaper Readers’ Mental Stereotypes'],
      objectsZh: ['人类长短期记忆保持曲线', '条件反射习得与消退行为序列', '大众报刊受众认知刻板印象'],
    },
    {
      maxYear: 2005,
      topicsEn: [
        'Obedience to Institutional Authority & Group Conformity Under Unanimous Peers',
        'Cognitive Dissonance Post-Decision Rationalization & Intrinsic Self-Determination',
        'Stereotype Threat Anxiety Load & Availability/Anchoring Judgment Heuristics',
        'Mass-Media Agenda-Setting, Five-Filter Propaganda Framing & Spiral of Silence',
      ],
      topicsZh: [
        '权威情境下普通人服从伤害实验与一致多数群体从众压力效应',
        '认知失调决策后自我合理化机制与自主胜任内在动机决定论',
        '考场刻板印象威胁工作记忆损耗与可得性锚定直觉判断偏差',
        '大众传媒议程设置功能、新闻五重滤网宣传模型与沉默的螺旋',
      ],
      methodsEn: ['Confederate Social-Pressure Lab Experiments', 'Randomized Framing & Vignette Choice Tasks', 'Media Agenda & Frame Content Analysis'],
      methodsZh: ['同谋者情境压力社会心理实验', '随机框架操纵与风险决策测验', '大众媒介议程与报道框架内容分析'],
      objectsEn: ['Ordinary Citizens Under Authority Hierarchies', 'Intrinsic vs. Extrinsic Reward Classrooms', 'National Broadcast & Print News Coverage'],
      objectsZh: ['权威科层情境下的普通受试者', '外部奖惩与内在好奇心教学课堂', '全国广播电视与主流报刊议题'],
    },
  ],

  law_rights: [
    {
      maxYear: 499,
      topicsEn: [
        'Publicly Inscribed Statutory Codes, Evidentiary Witnesses & Proportional Restitution',
        'Classical Civil Jurisprudence of Ownership, Usufruct, Delict & Bona Fide Contracts',
        'Graduated Mens Rea Intent vs. Negligent Harm Tariffs in Early Written Codes',
      ],
      topicsZh: [
        '成文法典公开铭刻颁行、人证物证核验与损害比例赔偿律条',
        '古典民法物权用益、善意契约债法与过失私犯责任法理体系',
        '早期成文刑律故意与过失主观恶性区分及赎刑赔偿准绳',
      ],
      methodsEn: ['Statutory Code Inscription & Glossing', 'Praetorian Edict & Juristic Formula Synthesis', 'Magisterial Evidentiary Witness Procedure'],
      methodsZh: ['成文法条义理笺释法', '裁判官告示与法学家答问汇纂', '堂审物证人证程序核验规制'],
      objectsEn: ['Basalt Stele & Bronze Law Codes', 'Twelve Tables & Classical Civil Formulas', 'Civic Property & Maritime Bottomry Disputes'],
      objectsZh: ['玄武岩法典石碑与铸鼎刑书', '《十二铜表法》与竹简秦汉律令', '田宅契约与海商借贷讼案'],
    },
    {
      maxYear: 1450,
      topicsEn: [
        'Due-Process Charter Liberties Against Arbitrary Royal Detention & Expropriation',
        'Codified Imperial Commentaries on Graduated Criminal Intent & Kin Exemptions',
        'Glossator Harmonization of Corpus Juris Civilis & Customary Merchant Law (Lex Mercatoria)',
      ],
      topicsZh: [
        '限制王权恣意拘禁征敛的正当法律程序与自由人权利宪章',
        '中古律疏故意过失分级、连坐豁免与类推断罪准则',
        '罗马法大全注释学派体系化会通与跨国商事习惯法演进',
      ],
      methodsEn: ['Scholastic Glossator Concordance', 'Codified Commentary & Sub-Statute Analogy', 'Charter Liberty & Jury Writ Procedure'],
      methodsZh: ['注释法学派异文会通辩难法', '律令疏议比附类推解释术', '特许状令状与陪审程序核验'],
      objectsEn: ['Justinian Digest & Medieval Imperial Codes', 'Magna Carta & Municipal Liberty Charters', 'Fair Courts & Maritime Lex Mercatoria Rolls'],
      objectsZh: ['《学说汇纂》与中古律疏法典', '大宪章与自治城市特许状', '商事集市法庭与海事判例卷'],
    },
    {
      maxYear: 1899,
      topicsEn: [
        'Proportionality of Punishment, Deterrence Certainty & Abolition of Judicial Torture',
        'Separation of Legislative, Executive & Judicial Powers Checking Factional Tyranny',
        'Predictive Legal Realism ("The Life of the Law Has Not Been Logic, But Experience")',
        'The Inviolate Right to Personal Privacy Against Instantaneous Photography & Gossip Press',
      ],
      topicsZh: [
        '罪刑法定与罪刑相称原则、刑罚确定性威慑及废除酷刑逼供论',
        '立法行政司法三权分立制衡派系多数暴政与违宪司法审查权确立',
        '法律现实主义纲领：“法律的生命从来不是书斋形式逻辑而是社会经验”',
        '抵御瞬时摄影与商业小报窥探的独立“隐私权（独处权）”侵权法创设',
      ],
      methodsEn: ['Constitutional & Common-Law Doctrinal Synthesis', 'Penological Deterrence & Reform Critique', 'Appellate Precedent Evolution Analysis'],
      methodsZh: ['宪制分权法理与普通法判例综合', '刑罚威慑效用与人道法哲学批判', '上诉法院判例演进路径剖析'],
      objectsEn: ['Constitutional Rights Charters & Appellate Courts', 'Enlightenment Criminal & Civil Codes', 'Common-Law Tort & Contract Precedents'],
      objectsZh: ['成文宪法权利法案与最高法院', '启蒙运动近代刑法与民法典', '普通法侵权与契约先例体系'],
    },
    {
      maxYear: 2005,
      topicsEn: [
        'Union of Primary Obligation Rules & Secondary Rules of Legal Recognition',
        'Equal-Protection Abolition of Segregated Schooling & Disparate-Impact Doctrine',
        'Zero-Transaction-Cost Coasean Bargaining & Liability Assignment for Social Cost',
        'Intersectional Antidiscrimination Frameworks & Legal Standing for Natural Ecosystems',
      ],
      topicsZh: [
        '第一性义务规则与第二性承认规则结合的现代实证法概念体系',
        '废除公立教育种族隔离违宪判决与反歧视法“差别性后果”审查标准',
        '零交易成本科斯产权谈判不变性与外部性社会成本责任界定',
        '交叉性反歧视法理盲区批判及河流森林自然生态系统的独立诉讼主体资格',
      ],
      methodsEn: ['Analytical Jurisprudence Rule-System Critique', 'Law-and-Economics Transaction-Cost Modeling', 'Constitutional Equal-Protection Scrutiny'],
      methodsZh: ['分析实证法学规则语义结构剖析', '法经济学交易成本与产权配置比较', '宪法平等保护严格审查法理推演'],
      objectsEn: ['Appellate Desegregation & Civil-Rights Cases', 'Externality Nuisance & Property Disputes', 'Environmental Guardian Standing Petitions'],
      objectsZh: ['公民权与反隔离宪诉里程碑判例', '相邻污染侵害与外部性产权纠纷', '自然生态监护人公益诉讼案'],
    },
  ],

  anthro_ecol: [
    {
      maxYear: 1450,
      topicsEn: [
        'Comparative Customs, Kinship Taboos & Geographic Environments Across Known Peoples',
        'Hydraulic Terrace Commons, Mountain Forest Bans & Seasonal Fishing Moratoria',
        'Nomadic Steppe Pastoralism vs. Irrigated River-Valley Civilization Ecology',
        'Sacred Gift Exchange, Ancestral Lineage Halls & Ceremonial Redistribution',
      ],
      topicsZh: [
        '异域殊方风俗礼仪、亲属禁忌与水土气候地理生境博物志',
        '梯田水利共有水规、山林川泽“春三月禁伐禁渔”永续生态律令',
        '游牧草原迁徙生计与大河灌溉农耕定居文明生态边界互动',
        '宗族祠堂祭祀互助、礼俗馈赠互惠与岁时节庆再分配秩序',
      ],
      methodsEn: ['Cross-Cultural Travelogue & Envoy Ethnography', 'Local Gazetteer & Water-Compact Archiving', 'Seasonal Ecological Calendar Observation'],
      methodsZh: ['出使行纪异域风俗实地采风录', '地方志与乡规民约水利碑刻辑考', '四时物候渔猎农林节律考察'],
      objectsEn: ['Frontier Agrarian-Pastoral Borderlands', 'Communal Irrigation Canals & Sacred Groves', 'Clan Genealogy & Ritual Exchange Networks'],
      objectsZh: ['农牧交错带边疆族群社会', '村社共有水渠与封山育林公地', '宗族谱牒与礼俗互惠网络'],
    },
    {
      maxYear: 1945,
      topicsEn: [
        'Altitudinal Plant-Climate Zones & Interconnected Web of Planetary Nature (Kosmos)',
        'Triple Obligation to Give, Receive & Reciprocate in Kula & Potlatch Gift Economies',
        'Cultural Plasticity of Adolescent Socialization & Kinship Marriage Alliances',
        'Market Disembedding of Land and Labor & Society’s Protective Double Movement',
      ],
      topicsZh: [
        '高山植被气候垂直带谱与地球自然界万物有机联结整体观',
        '库拉圈与夸富宴“给予、接受、回馈”三重义务礼物经济总体社会事实',
        '跨文化青春期社会化可塑性与亲属联姻交换分类体系民族志',
        '土地与劳动力虚假商品化“脱嵌”危机及现代社会自我保护双向运动',
      ],
      methodsEn: ['Long-Term Immersive Village Ethnography', 'Isothermal & Biogeographic Transect Surveying', 'Comparative Kinship & Gift Exchange Mapping'],
      methodsZh: ['驻村参与观察长时段田野民族志', '等温线与跨纬度生物地理样带测绘', '跨部落亲属称谓与礼物环流谱系图'],
      objectsEn: ['Melanesian Kula & Pacific Island Villages', 'Andean & Alpine Altitudinal Ecosystems', 'Enclosed Agrarian Commons & Market Towns'],
      objectsZh: ['太平洋岛屿库拉交换村落', '高山垂直气候植被带谱', '乡土市镇集市与差序亲属网络'],
    },
    {
      maxYear: 2010,
      topicsEn: [
        'Interpretive Thick Description of Symbolic Rituals & Pollution Boundary Taboos',
        'Polycentric Self-Governance of Shared Irrigation, Fishery & Forest Commons',
        'Street-Level Mixed-Use Urban Sidewalk Vitality vs. High-Modernist Planning',
        'East-West Continental Axes, Crop Domestication & Coupled Limits to Biosphere Growth',
      ],
      topicsZh: [
        '文化意义之网阐释人类学“深描”方法与洁净禁忌分类边界语法',
        '无需私有化或集权管制的共有水林渔场多中心自主治理八项制度原则',
        '混杂短街区“街道眼”邻里城市有机活力对推土机高架现代主义规划的批判',
        '大陆轴线驯化生物地理禀赋与资源污染耦合下的地球增长极限动态模型',
      ],
      methodsEn: ['Interpretive Symbolic & Ritual Ethnography', 'Comparative Commons Institutional Case Coding', 'System-Dynamics Biosphere-Economy Coupling'],
      methodsZh: ['文化符号语境阐释民族志深描', '全球千例公共池塘资源自主治理制度编码', '人口资源环境系统动力学耦合仿真'],
      objectsEn: ['Gift, Commons & Kinship Exchange Networks', 'Living Urban Neighborhoods & Agrarian Villages', 'Self-Governed Alpine Pastures & Fisheries'],
      objectsZh: ['共有牧场、灌区与近海渔业共同体', '高密度混合街区与乡土村落', '跨大陆驯化作物与生态承载阈值'],
    },
  ],
};

export function selectEraVocabulary(
  disc: DisciplineDef,
  year: number,
  rng: () => number
): {
  topicEn: string;
  topicZh: string;
  methodEn: string;
  methodZh: string;
  objEn: string;
  objZh: string;
} {
  const strata = ERA_LEXICON_BY_DISC[disc.id] ?? EXPANDED_ERA_LEXICON[disc.id];
  const matched = strata?.find(pool => year <= pool.maxYear);

  const topicsEn = matched ? matched.topicsEn : disc.topicsEn;
  const topicsZh = matched ? matched.topicsZh : disc.topicsZh;
  const methodsEn = matched ? matched.methodsEn : disc.methodsEn;
  const methodsZh = matched ? matched.methodsZh : disc.methodsZh;
  const objectsEn = matched ? matched.objectsEn : disc.objectsEn;
  const objectsZh = matched ? matched.objectsZh : disc.objectsZh;

  const tIdx = Math.floor(rng() * topicsEn.length);
  const mIdx = Math.floor(rng() * methodsEn.length);
  const oIdx = Math.floor(rng() * objectsEn.length);

  return {
    topicEn: topicsEn[tIdx],
    topicZh: topicsZh[tIdx] ?? topicsEn[tIdx],
    methodEn: methodsEn[mIdx],
    methodZh: methodsZh[mIdx] ?? methodsEn[mIdx],
    objEn: objectsEn[oIdx],
    objZh: objectsZh[oIdx] ?? objectsEn[oIdx],
  };
}

const STRICT_ANCIENT_SCHOLARS = [
  'Ahmes of Thebes',
  'Nabu-rimanni of Babylon',
  'Archytas of Tarentum',
  'Eudoxus of Cnidus',
  'Theophrastus of Eresos',
  'Zhang Heng (张衡)',
  'Liu Hui (刘徽)',
  'Hypatia of Alexandria',
  'Aryabhata of Kusumapura',
] as const;

const STRICT_MEDIEVAL_SCHOLARS = [
  'Al-Khwarizmi of Baghdad',
  'Ibn al-Haytham (Alhazen)',
  'Ibn Sina (Avicenna)',
  'Shen Kuo (沈括)',
  'Qin Jiushao (秦九韶)',
  'Nasir al-Din al-Tusi',
  'Nicole Oresme',
  'Madhava of Sangamagrama',
] as const;

const ANCIENT_VENUES_BY_DISC: Readonly<Record<string, string>> = {
  math_pure: 'Alexandria Mouseion Papyrus / Counting-Rod Bamboo Scroll',
  phys_astro: 'Babylonian Ephemeris Clay Tablet / Armillary Star Scroll',
  phys_cond: 'Syracuse Hydrostatic & Catoptric Papyrus Roll',
  bio_evol: 'Lyceum Natural-History Papyrus / Husbandry Silk Scroll',
  med_clin: 'Thebes Medical Papyrus / Classical Decoction Bamboo Slips',
  pub_health: 'Classical Airs-Waters-Places Scroll / Civic Aqueduct Ordinance',
  chem_org: 'Alexandrian Alembic & Bronze-Assay Papyrus',
  earth_clim: 'Classical Geography & Compass-Meridian Bamboo Scroll',
  phil_logic: 'Academy & Lyceum Dialectic Scroll / Mohist Canons Slips',
  ling_hist: 'Nineveh Royal Library Tablet / Classical Lexicon Scroll',
  econ_pol: 'Salt-and-Iron Fiscal Memorial / Classical Oikonomia Scroll',
  soc_ideo: 'Polis Constitutional Scroll / Classical Statecraft Bamboo Slips',
  law_rights: 'Inscribed Basalt Law Stele / Classical Civil Digest Scroll',
  anthro_ecol: 'Classical Ethnographic Histories & Seasonal Rites Scroll',
};

const MEDIEVAL_VENUES_BY_DISC: Readonly<Record<string, string>> = {
  math_pure: 'House of Wisdom Algebra Codex / Song Woodblock Mathematical Treatise',
  phys_astro: 'Maragheh & Samarkand Zij Star Tables / Kaifeng Astronomical Clock Folio',
  phys_cond: 'Kitab al-Manazir Optics Codex / Merton Kinematics Parchment',
  bio_evol: 'Song Imperial Materia & Agronomy Woodblock Compendium',
  med_clin: 'Canon of Medicine Vellum Codex / Imperial Medical Bureau Woodblock',
  pub_health: 'Ragusa Maritime Quarantine Ordinance / Municipal Sanitary Statute',
  chem_org: 'Jabirian Alembic Distillation Codex / Porcelain Kiln Treatise',
  earth_clim: 'Dream Pool Essays Woodblock / Medieval Magnetic Chart Folio',
  phil_logic: 'Baghdad & Paris Scholastic Disputatio Vellum Codex',
  ling_hist: 'Song Rhyme-Table Woodblock / Monastic Scriptorium Glossarium',
  econ_pol: 'Ever-Normal Granary Fiscal Codex / Guild Merchant Ledger',
  soc_ideo: 'Muqaddimah Historical Codex / Civic Commune Charter Folio',
  law_rights: 'Tang Statutory Commentary Woodblock / Bologna Glossators Digest',
  anthro_ecol: 'Trans-Eurasian Envoy Travelogue Codex / Commons Water Compact',
};

const RENAISSANCE_VENUES_BY_DISC: Readonly<Record<string, string>> = {
  math_pure: 'Ars Magna / Geometria Quarto & Royal Society Memoir',
  math_prob: 'Pascal-Fermat Correspondence / Ars Conjectandi Tract',
  phys_astro: 'De Revolutionibus / Sidereus Nuncius & Principia Folio',
  phys_cond: 'Two New Sciences / Micrographia & Traité de la Lumière',
  bio_evol: 'Historia Naturalis / Ray Botanical Historia Folio',
  med_clin: 'De Humani Corporis Fabrica / De Motu Cordis Quarto',
  pub_health: 'Natural and Political Observations upon the Bills of Mortality',
  chem_org: 'De Re Metallica / The Sceptical Chymist Octavo',
  earth_clim: 'De Re Metallica / Steno Prodromus Strata Dissertation',
  phil_logic: 'Novum Organum / Meditationes de Prima Philosophia',
  ling_hist: 'De Falso Credita Donatione / Polyglot Lexicon Folio',
  econ_pol: 'Treatise of Taxes and Contributions / Political Arithmetick',
  soc_ideo: 'Utopia / Leviathan & Two Treatises Political Quarto',
  law_rights: 'De Jure Belli ac Pacis / Institutes of the Laws of England',
  anthro_ecol: 'Natural and Moral History of the Indies / Travel Relations Folio',
};

const MID20C_VENUES_BY_DISC: Readonly<Record<string, string>> = {
  cs_theory: 'Proc. London Math. Soc. / J. Symbolic Logic / J. ACM',
  cs_nlp: 'Bell System Technical Journal / Information and Control / Mechanical Translation',
  cs_cv: 'Proc. IRE / MIT AI Lab Memo / Pattern Recognition',
  cs_rl: 'IBM J. Research & Development / J. Math. Analysis & Applications',
  cs_sys: 'Communications of the ACM / Bell System Technical Journal',
  cs_robo: 'Trans. ASME / Cybernetics Monograph / IEEE Trans. Automatic Control',
  bio_evol: 'Genetics / The American Naturalist / Evolution',
};

export function resolveEraArchivalVenue(disc: DisciplineDef, year: number, grade: number): string {
  if (year < 500) {
    return (
      ANCIENT_VENUES_BY_DISC[disc.id] ??
      EXPANDED_ANCIENT_VENUES[disc.id] ??
      disc.venuesByEra.ancient ??
      'Alexandria Papyrus Roll / Bamboo Scroll'
    );
  }
  if (year < 1450) {
    return (
      MEDIEVAL_VENUES_BY_DISC[disc.id] ??
      EXPANDED_MEDIEVAL_VENUES[disc.id] ??
      disc.venuesByEra.ancient ??
      'House of Wisdom Codex / Woodblock Compendium'
    );
  }
  if (year < 1700) {
    return (
      RENAISSANCE_VENUES_BY_DISC[disc.id] ??
      EXPANDED_RENAISSANCE_VENUES[disc.id] ??
      disc.venuesByEra.earlyModern ??
      'Philosophical Transactions / Paduan & Leiden Quarto'
    );
  }
  if (year < 1910 && disc.venuesByEra.earlyModern) {
    return disc.venuesByEra.earlyModern;
  }
  if (year < 1910) {
    return 'Philosophical Transactions / Annalen & Royal Academy Memoir';
  }
  const mid20 = MID20C_VENUES_BY_DISC[disc.id] ?? EXPANDED_MID20C_VENUES[disc.id];
  if (year < 1972 && mid20) {
    return mid20;
  }
  if (grade >= 3) return disc.venuesByEra.topOral;
  return disc.venuesByEra.modern;
}

export function pickStrictPreModernScholar(year: number, rng: () => number): string {
  const pool = year < 500 ? STRICT_ANCIENT_SCHOLARS : STRICT_MEDIEVAL_SCHOLARS;
  return pool[Math.floor(rng() * pool.length)];
}

export function buildProceduralTitleForEra(params: {
  procKind: WorkKind;
  year: number;
  disc: DisciplineDef;
  topicEn: string;
  topicZh: string;
  methodEn: string;
  methodZh: string;
  objEn: string;
  objZh: string;
  rng: () => number;
}): { titleEn: string; titleZh: string } {
  const { procKind, year, disc, topicEn, topicZh, methodEn, methodZh, objEn, objZh, rng } = params;

  if (procKind === 'patent') {
    if (year < 1920) {
      return {
        titleEn: `Improved Apparatus and Process for ${topicEn} in ${objEn}`,
        titleZh: `一种用于${objZh}之${topicZh}改良装置与工艺`,
      };
    }
    return {
      titleEn: `Apparatus and Method for ${topicEn} via ${methodEn}`,
      titleZh: `一种基于${methodZh}实现${topicZh}的装置与方法`,
    };
  }

  if (procKind === 'book') {
    if (year < 1700) {
      return {
        titleEn: `Compendium on ${topicEn} Across ${objEn}`,
        titleZh: `《${objZh}·${topicZh}考略》`,
      };
    }
    return {
      titleEn: `Treatise on ${topicEn} and ${objEn}`,
      titleZh: `《${objZh}与${topicZh}通论》`,
    };
  }

  const isAi = disc.category === 'AI & Computing';
  const isQualSocial =
    disc.category === 'Humanities, History & Arts' ||
    ['soc_ideo', 'law_rights', 'anthro_ecol', 'pol_gov', 'int_rel', 'edu_ped', 'comm_jour', 'arch_urb', 'ind_des'].includes(
      disc.id
    );

  const candidates: { en: string; zh: string }[] = [
    { en: `On ${topicEn} in ${objEn}`, zh: `论${objZh}中的${topicZh}` },
    { en: `Foundations of ${topicEn} via ${methodEn}`, zh: `基于${methodZh}的${topicZh}原理` },
  ];

  if (year < 1850) {
    candidates.push(
      {
        en: `Disquisition on ${topicEn} Across ${objEn} by ${methodEn}`,
        zh: `${objZh}中${topicZh}之${methodZh}考辨`,
      },
      {
        en: `Principles of ${topicEn} in ${objEn}`,
        zh: `${objZh}之${topicZh}通则`,
      }
    );
  } else if (isQualSocial) {
    candidates.push(
      {
        en: `Critical Inquiry into ${topicEn} Across ${objEn}`,
        zh: `${objZh}中的${topicZh}：基于${methodZh}的考察`,
      },
      {
        en: `${topicEn} and Institutional Order in ${objEn}`,
        zh: `${topicZh}与${objZh}秩序研究`,
      }
    );
  } else {
    candidates.push({
      en: `A Quantitative Investigation of ${topicEn} Across ${objEn} Using ${methodEn}`,
      zh: `运用${methodZh}对${objZh}${topicZh}的定量研究`,
    });
    if (year >= 1900) {
      candidates.push({
        en: `Exact Bounds for ${topicEn} Under ${methodEn}`,
        zh: `${methodZh}条件下${topicZh}的精确理论界`,
      });
    }
    if (year >= 1995) {
      candidates.push({
        en: `Scaling ${topicEn} to ${objEn} with ${methodEn}`,
        zh: `以${methodZh}将${topicZh}扩展至${objZh}`,
      });
    }
    if (isAi && year >= 2014) {
      candidates.push(
        {
          en: `${topicEn} Is All You Need`,
          zh: `${topicZh}即是所需：极简架构新范式`,
        },
        {
          en: `Towards Zero-Shot ${topicEn}: ${methodEn} on ${objEn}`,
          zh: `迈向零样本${topicZh}：${objZh}上的${methodZh}`,
        },
        {
          en: `Beyond Conventional Baselines: ${topicEn} via ${methodEn}`,
          zh: `超越传统基线：基于${methodZh}的${topicZh}`,
        }
      );
    }
  }

  const chosen = candidates[Math.floor(rng() * candidates.length)];
  return { titleEn: chosen.en, titleZh: chosen.zh };
}

export function buildProceduralAbstractForEra(params: {
  procKind: WorkKind;
  year: number;
  disc: DisciplineDef;
  topicEn: string;
  topicZh: string;
  methodEn: string;
  methodZh: string;
  objEn: string;
  objZh: string;
  pctGain: string;
}): { abstractEn: string; abstractZh: string } {
  const { procKind, year, disc, topicEn, topicZh, methodEn, methodZh, objEn, objZh, pctGain } =
    params;

  if (procKind === 'patent') {
    return {
      abstractEn: `Discloses a reproducible apparatus and operating specification for ${topicEn.toLowerCase()} across ${objEn.toLowerCase()} utilizing ${methodEn.toLowerCase()}, improving durability and operational yield.`,
      abstractZh: `公开一种利用${methodZh}在${objZh}中实现${topicZh}的装置结构与工艺规程，显著提升运行可靠度与实用效能。`,
    };
  }

  if (year < 1700) {
    return {
      abstractEn: `Systematically examines ${topicEn.toLowerCase()} across ${objEn.toLowerCase()} by means of ${methodEn.toLowerCase()}, establishing verifiable canons and invariant proportions.`,
      abstractZh: `运用${methodZh}系统考辨${objZh}中的${topicZh}，推演出可复验的常法、分率与义理纲领。`,
    };
  }

  if (['math_pure', 'math_comb', 'math_opt', 'math_dyn', 'phil_logic', 'cs_theory', 'cs_se'].includes(disc.id)) {
    return {
      abstractEn: `Establishes necessary and sufficient criteria for ${topicEn.toLowerCase()} over ${objEn.toLowerCase()} via ${methodEn.toLowerCase()}, resolving structural conjectures from first principles.`,
      abstractZh: `借由${methodZh}严格证明${objZh}上${topicZh}的充要准则，从第一性原理贯通关键结构命题。`,
    };
  }

  if (disc.category === 'Humanities, History & Arts') {
    return {
      abstractEn: `Examines ${topicEn.toLowerCase()} across ${objEn.toLowerCase()} through ${methodEn.toLowerCase()}, illuminating enduring formal canons and historical transformations.`,
      abstractZh: `借由${methodZh}深入考辨${objZh}中的${topicZh}，揭示跨越时代的形式法则与精神源流。`,
    };
  }

  if (
    disc.category === 'Society, Law & Governance' &&
    !(['soc_net', 'dem_geo', 'crim_pen'].includes(disc.id) && year >= 1960)
  ) {
    return {
      abstractEn: `Investigates ${topicEn.toLowerCase()} within ${objEn.toLowerCase()} through ${methodEn.toLowerCase()}, tracing how institutional rules and cultural frameworks shape collective outcomes.`,
      abstractZh: `通过${methodZh}深入考察${objZh}中的${topicZh}，阐明制度变迁与社会文化结构塑造群体处境的内在机制。`,
    };
  }

  if (disc.category === 'Engineering, Architecture & Design') {
    return {
      abstractEn: `Synthesizes and validates ${topicEn.toLowerCase()} across ${objEn.toLowerCase()} via ${methodEn.toLowerCase()}, achieving superior structural efficiency and operational reliability.`,
      abstractZh: `结合${methodZh}在${objZh}中构建并实测验证${topicZh}，显著提升系统结构效能与工程可靠度。`,
    };
  }

  if (year < 1990) {
    return {
      abstractEn: `Formulates and verifies quantitative principles governing ${topicEn.toLowerCase()} across ${objEn.toLowerCase()} using ${methodEn.toLowerCase()}, corroborated across independent observations.`,
      abstractZh: `结合${methodZh}系统测定并阐明${objZh}中${topicZh}的定量规律，经多组独立受控观测交互印证。`,
    };
  }

  if (disc.category === 'AI & Computing') {
    return {
      abstractEn: `Introduces a unified architecture for ${topicEn.toLowerCase()} over ${objEn.toLowerCase()} via ${methodEn.toLowerCase()}, improving evaluation benchmark performance by +${pctGain}%.`,
      abstractZh: `针对${objZh}提出基于${methodZh}的${topicZh}统一架构，在标准评测基准上提升 +${pctGain}%。`,
    };
  }

  return {
    abstractEn: `Quantifies ${topicEn.toLowerCase()} across ${objEn.toLowerCase()} via ${methodEn.toLowerCase()}, demonstrating robust empirical effects (+${pctGain}% explanatory power across replicated cohorts).`,
    abstractZh: `运用${methodZh}定量刻画${objZh}中的${topicZh}，在多组独立样本中验证了稳健显著效应（解释力提升 +${pctGain}%）。`,
  };
}
