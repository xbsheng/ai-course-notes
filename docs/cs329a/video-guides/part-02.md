# Part 2 — 测试时缩放（Test-Time Compute Scaling）导读

> 课程：Stanford CS329A — Self-Improving AI Agents
> 讲师：Aakanksha Chowdhery & Azalia Mirhoseini
> 视频：[https://youtu.be/-Ggc37xLj_Y](https://www.youtube.com/watch?v=-Ggc37xLj_Y) ｜ 时长：1:03:15

## 一句话定位

这是一节**对"测试时缩放"理论的完整展开**——在 Part 1 抛出的"Infinite Monkeys"思想实验基础上，本集讲清三件事：① 重复采样为什么有效（数学上）；② 验证器怎么挑选答案（majority voting、reward model、process reward model）；③ 怎么把"并行采样"和"串行思考"在一道推理预算下做最优分配，并以 Azalia 的 **Archon / iTec** 论文收尾。

## 章节时间戳

| 时间 | 章节标题 |
| --- | --- |
| 0:05 – 7:29 | 思想实验落定：单次答 → N 次采样 + 验证 |
| 7:33 – 15:28 | 概率论证与"长尾难题" |
| 15:34 – 22:29 | 验证器的三种形式：投票、ORM、PRM |
| 22:33 – 28:47 | 小练习：设计采样策略 |
| 28:50 – 35:43 | 顺序缩放：Best-of-N 与树搜索 |
| 35:48 – 42:45 | 串行+并行混合：compute-optimal frontier |
| 42:50 – 49:44 | Archon / iTec 架构 |
| 49:46 – 59:57 | 多模型融合、排序与贝叶斯调优 |

## 章节详细内容

### 0:05 – 7:29　思想实验落定
Azalia 强调 LLM 生命周期的三阶段——预训练（月级）、后训练（天到周级）、推理（秒级）。本课聚焦**如何用推理阶段的算力把模型能力再拔一截**。她用"Infinite Monkeys"原型的具体形式：**对一个问题采样 N 次（实验中可到 1000），用验证器从 N 个答案里挑出最好的**。她在 SWE-bench 上展示了曲线：DeepSeek R1 用 10 次采样就开始超过未采样的 GPT-4o。这个论点是 2024 年推理模型火起来的工程基础。

### 7:33 – 15:28　概率论证与长尾
Aakanksha 给出**为什么重复采样有效**的概率推导：如果单次答对的概率是 p，则 N 次中至少一次对的概率是 1−(1−p)^N。这是经典的"独立重复试验"。但她紧接着给出本课最反直觉的发现：**经验上不同题目的 p 差别极大，呈现"长尾分布"**——简单题 p 已经接近 1，重复采样无收益；难题 p 极低，必须堆大量样本。这条长尾曲线意味着"统一加采样"的策略是浪费的，应当按难度自适应。她还提到这条洞察直接促成了**compute-optimal** 的研究方向。

### 15:34 – 22:29　验证器三形态
本节系统对比三种 verification 方式。① **Majority voting（多数投票）**：拿 N 个答案里出现最多的那一个——在易题上很有效，但题目越难、正确答案出现频率越低，投票几乎失效。② **Outcome Reward Model（ORM）**：训练一个打分器对每个答案直接打分——更鲁棒但仍有上限。③ **Process Reward Model（PRM）**：对答案生成的中间步骤打分，是 Part 3 的铺垫。她用图展示：在难题上，Majority 与 Oracle 的差距巨大，引入 ORM 仍不够，PRM 才是关键。这一段是她不断强化"verifier is the bottleneck"的过程。

### 22:33 – 28:47　课堂练习
Azalia 抛出几道"开放题"让学生讨论：① 难度自适应采样怎么实现？② 没有 verifier 时怎么办（投射到 verifier 自己的子任务）？③ 多 verifier 是否能互相纠错？这段她反复强调"verifier 数据集是这个领域的关键瓶颈"，并预告下节课（Part 3）会专门展开。学生还问到一个非常工程化的细节："SWE-bench Verified 的数字到底有多靠谱？"——她坦诚"我手动抽查过，可能偏高 8 个百分点"，这是工业界对基准的常态化怀疑。

### 28:50 – 35:43　顺序缩放：Best-of-N 与树搜索
本节区分**并行采样**（独立生成 N 个完整答案）与**顺序缩放**（边生成边挑选）。她展示一个树搜索例子：在思维链的每一步，**用 PRM 给候选 step 打分，只保留 top-k**，再继续往下展开。这就把 Best-of-N 推到了"分步级"，变成一种轻量级 MCTS（蒙特卡洛树搜索）。学生追问"PRM 是按 token 打分还是按 step 打分"，讲师澄清"按 step，并且 step 的边界是人类注释时约定的"。

### 35:48 – 42:45　串行+并行的混合前沿
这里出现了本课最具引用价值的一张图：**compute-optimal frontier**——横轴是总推理算力，纵轴是准确率，颜色区分"5 种不同预算分配策略"。结论是：**对易题应大量预算预训练，对难题应大量预算测试时**。换句话说，预训练参数换"基本功"，测试时算力换"难题突破"。这个结论在 2024 年 o1 发布后被反复引用，是当时推理模型路线图的核心理论支柱。

### 42:50 – 49:44　Archon / iTec 架构
Azalia 介绍她和团队做的**iTec（inference time architecture）**框架。她把推理阶段建模成一个**搜索 + 融合**的两层结构：底层并行采样多个 LLM，上层用一个评审模型（critic）排序并融合答案。这是一个元层级的"agent of agents"，允许不同模型贡献各自的强项。她解释了"layers"这个概念的来源——**与深度学习的"层层堆叠"类似，inference-time 也可以堆叠**，每多一层准确率都在稳步上升。

### 49:46 – 59:57　融合、排序与贝叶斯调优
最后一节展示 iTec 的实验数据。她们的消融实验显示：仅 10 个模型的"融合层"就已经能在多个任务上**逼近或超过 oracle**。右图是横轴模型数的对比：模型从 1 拉到 10 时，准确率单调上升。方法用的是 Bayesian optimization 自动搜索每一层用什么模型、调多少样本。她们最后给出一个工程结论：**把 inference time 多层堆起来，效果可以接近 test-time scaling 的极限，但成本远低于"扩大基础模型"**。

## 金句摘录

- **"You can make models like Llama 3 8B or 70B compete with single-attempt bigger ones… just by sampling many times and selecting the correct one."** —— 0:05 段，整节课方法论的"导火索"。

- **"Empirically, we saw that this long tail exists… we need this curve to justify scaling."** —— 7:33 段，长尾分布是测试时缩放存在的前提。

- **"Verifiers are the bottleneck of this loop."** —— 0:05 / 15:34 段，全课反复出现的工程哲学。

- **"Pre-training compute is spent once and amortized across all users… test-time compute is repeated for every query, so it's harder to make feasible at scale."** —— 35:48 段，讲清"为什么 2024 年不是所有玩家都上这条路"的现实考量。

- **"Inference time architecture, just like deep learning adds layers… these stacked layers become more and more accurate."** —— 49:46–59:57 段，把 inference 类比为深度网络"层层堆叠"。

## 阅读建议

- **什么时候来读**：
  1. 先读这一篇再去看后续 Part 3（PRM 深入）/ Part 5（搜索/规划）/ Part 6（RL 训练）——本集是后者的公共前置。
  2. 如果你打算做**推理模型相关的实验**或工程，强烈建议至少读两遍：第一遍抓 compute-optimal frontier 那段，第二遍研究 Archon/iTec 融合细节。

- **怎么看**：
  - **第 2 章 7:33 段** 的概率 + 长尾论证是后续每一集都要回到的"基础物理"，一定要慢读。
  - **第 7 章 Archon/iTec** 部分实际上是把 Part 5 搜索主题的"开胃菜"，可与 Part 5 配套读。
  - 课堂上学生提问的细节往往比讲师讲解更鲜活（如"SWE-bench Verified 抽查约偏高 8%"），建议把 student Q&A 一并当主线读。

- **跳过时机**：若你只想知道"测试时缩放这件事到底成不成立"，看 0:05–15:28（思想实验 + 长尾证明）即可；35:48 之后的工程/论文细节可作为延伸阅读。

---

*未发现转录不完整段落。*
