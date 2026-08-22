# Part 7 — 自我改进与深度研究 Agent（Self-Improvement & Deep Research Agents）导读

> 课程：Stanford CS329A — Self-Improving AI Agents
> 讲师：Aakanksha Chowdhery & Azalia Mirhoseini
> 视频：[https://youtu.be/Uni9dqyuuDM](https://www.youtube.com/watch?v=Uni9dqyuuDM) ｜ 时长：1:12:21

## 一句话定位

这一集是"**当 LLM 自己既是问题的提出者，也是解答者**"的全景。前半段聚焦**AlphaCode 与 AlphaCode 2**——通过大规模 sampling + clustering + scoring model 把代码能力推到 Codeforces 前列；后半段聚焦**Agentic RAG 与 Deep Research 类 agent**——给出"模型在多步任务里如何主动调用搜索 / 浏览工具"的标准范式。本集是"Agent 怎么从被动回答走到主动研究"的转折。

## 章节时间戳

| 时间 | 章节标题 |
| --- | --- |
| 0:05 – 6:11 | 动机：从 Copilot 到 Agentic Code |
| 6:13 – 12:43 | AlphaCode：在 1M 候选里挑出那个对的 |
| 12:48 – 19:02 | pass@k、clustering 与 10@1k 的实操 |
| 19:04 – 24:43 | AlphaCode 的天花板与下一步 |
| 24:45 – 30:29 | AlphaCode 2：用更强 LLM + learned scorer 升级 |
| 30:33 – 36:29 | AlphaCode 2 实验：同样算力下 2x solve rate |
| 36:33 – 42:24 | 解码过程能否把 reasoning 烧进模型 |
| 42:27 – 48:32 | 学生讨论：难度自适应 + 解题 trace 数据 |
| 48:35 – 54:17 | 深度研究型 agent 的标准结构 |
| 54:19 – 59:59 | Agentic RAG + 文档级分析 |

## 章节详细内容

### 0:05 – 6:11　从 Copilot 到 Agentic Code
Azalia 开场非常直接：搜索引擎选 LLM 主要看 **test-time scaling**——答的次数越多，分越高。两大类场景：**① code generation**——AlphaCode / AlphaCode 2 一线；**② research-style search**——本章后半段重点讲。她强调这节课与 Homework 2 强相关——学生必须自己做一个 code generation agent。她先给一个历史定位：AlphaCode 2022 年推出时**在 Codeforces 排名前 54%**，这是当时 code generation 的里程碑。

### 6:13 – 12:43　AlphaCode：在 1M 候选里挑出那个对的
第一篇主线论文。AlphaCode 的核心做法：**对每道题生成 1,000,000 候选代码**（500k Python + 500k C++），用 4 层 filter 收敛。① pre-filter：根据程序结构的合法性先砍掉一半。② clustering：用 embedding 把语义相同的解分到一组。③ test generation：用一个独立模型**预测测试输入**——很 hacky 但显著提高 cluster 纯度。④ scoring：Codeforces 只允许提交 10 个解，所以最后做一道"10 选 1"。**整个方案的关键不是模型本身，而是"如何在工业级 submission budget 下挑出最好的 10 个"**。

### 12:48 – 19:02　pass@k、clustering 与 10@1k 的实操
她用 pass@k 指标过一遍：① 如果允许提交 K 个解，整体 pass@k 随 K 指数级上升；② 如果只允许 1 个，需要看 pass@1；③ 实际 Codeforces 比赛条件是 10 次提交——10@1k。这个 metric 反映"**给定有限 budget 能拿多高**"，是比 pass@K 更现实的评估。她接着展示 41B + clustering vs 9B + clustering 的对比：模型大 5×，但是加了 clustering 把 1M 解里被砍掉的 noise 滤掉，**最终 solve rate 仍然显著上升**。一个关键观察：**改进 scoring model 比单纯堆 GPU 更划算**。

### 19:04 – 24:43　AlphaCode 的天花板
学生提问"再多算力能解决一切吗？"，Azalia 答"log-linear 趋势总会被 boundary 打断"——也就是说**纯堆算力有上限**。她展示了两个不同尺寸模型在 samples 数量上的曲线都出现 plateau。她还提到一个学生提的关键问题："如果 base model 本身不行，sampling 也救不了"——这就是后面 AlphaCode 2 的动机：**用更好的基础模型 + 更聪明的 scorer 替代单纯堆算力**。

### 24:45 – 30:29　AlphaCode 2：升级版
第二篇主线。AlphaCode 2 的三大改进：① **基于更强 LLM**——用 Gemini-Pro 之类作为起点；② **fine-tune 一系列针对不同难度的模型**；③ **learned scoring model**——直接训练一个 correctness predictor，替代 AlphaCode 里基于 clustering 的 heuristic。**关键技术：把"按 pass@k 看"改成"按 10@N 看"——把样本预算标准化**。数据集是 CodeContests V2——比 V1 难也更干净。

### 30:33 – 36:29　AlphaCode 2 实验
AlphaCode 2 在 Codeforces 数据上的核心数字：**用 1× submit budget 能到 43%，比 AlphaCode 同等条件 25% 高 70%**。这一倍以上的提升归因于基础模型 + scoring model 双升级。她提到一个非常工业化的痛点："**95% 的算力花在了被浪费的 sample 上**"——这把"model-based reranker"的研究前景凸显出来。学生还问到一个非常务实的问题："如果可以反复 refine 答案，是不是能复现？"——这个问题把 AlphaCode 与 Part 4 RLEF 联系起来。

### 36:33 – 42:24　如何把 decoding 的智慧烧进模型
学生继续追问"我们能不能让单次 generation 就解决"？讲师承认这很难，但**有两种思路**：① 用 AlphaCode 2 这种大规模采样生成 (problem, solution) 对，再用 SFT / RL 蒸馏到一个更小的 model；② 训练时让模型**输出多 plan、合并答案**——这是 Part 5 SPRINT 的思路。她特地做了一次排序对比：先看 win rate vs human、然后看 duration，再看经济价值。**这是 Part 8 GDPVal 的过渡铺垫**。

### 42:27 – 48:32　学生讨论：题目难度自适应与 reasoning trace
学生提问环节里讨论了多个想法：① **按题目难度自适应采样**——给每道题一个"简单/难"标签，简单题少 sample，难题多 sample；② **把 decode 时的 trace 当训练数据**——用 AlphaCode 输出的 trace 作为 SFT 语料；③ **hints + decompositional**——STaR 风格地把难题目拆解，hint + sub-problem。讲师把第二点作为强调："这正是 STaR 的精髓"——把 AlphaCode 的 decode 结果 trace 当成训练数据，规模化和质量都很可观。

### 48:35 – 54:17　深度研究型 agent：标准结构
后半段切换到 deep research agent。Azalia 给出一个非常具体的例子——**化学题"求碳氢化合物 C-H 的输出"**：模型看到题目，先 query 一个 KB 拿到化合物结构；**把结果带回 context，让模型基于此继续推理**。这里的核心设计是**"知识检索 + 多步推理"的双层循环**：每生成一段 reasoning，遇到不确定的概念就触发一次 retrieval；retrieved doc 再 back 到 reasoning chain。这种 pattern 是 Deep Research 类产品的标准范式（OpenAI Deep Research、Perplexity Pro、Claude Research 都遵循这个模板）。

### 54:19 – 59:59　Agentic RAG 与文档级分析
她在本节澄清两个流派：① 朴素 RAG：每次 query 取一篇文章塞给模型；② **Agentic RAG**：模型在多步 reasoning 过程中**主动触发多次 retrieval，每次 query 一个对应子问题的具体 chunk**。两种流派都有噪声问题，所以她引入**文档级分析**——拿到 doc 后让模型先抽取相关段落，再插入 prompt，避免"丢大量 token 给模型它读不进去"。她最后讲到 memory 与 context 的差别：**memory 是跨 query 的，context 是单 query 的**——这是与 Part 8 long-horizon evaluation 的连接点。

## 金句摘录

- **"AlphaCode ranked top 54% among humans on 10 contests… showing model can do more than just autocomplete."** —— 0:05–6:11 段，AlphaCode 1 的历史定位。

- **"1 million is a large number, but that's the only way to get true diversity for a competitive coding problem."** —— 6:13–12:43 段，工业级 sampling 的规模感。

- **"95% of sampling is wasted on buggy outputs… so a learned scorer is going to be more cost-efficient than scaling compute."** —— 30:33 段，scoring model 的工业价值。

- **"The chatbox form of LLMs is not accomplishing a task for you… but agentic workflow does."** —— Part 1/Part 7 都重复，本集是"agentic"真正开始落地的地方。

- **"In agentic RAG, every time you're hitting a query, you're going to trigger a search. The retrieval returns those documents back into the reasoning chain."** —— 54:19–59:59 段，agentic RAG 的执行模板。

## 阅读建议

- **什么时候来读**：
  1. **如果你在做 code generation agent**，必读第 1–6 章（AlphaCode 系列）。
  2. **如果你在做 deep research / search agent**，必读第 8–10 章（Agentic RAG 部分）。
  3. **如果对自我改进的工程化路径感兴趣**，第 7 章（蒸馏）与 Part 6 STaR 衔接读。

- **怎么看**：
  - 第 1–6 章（AlphaCode）是经典"test-time scaling for code"的代表作，建议做笔记时把 pass@k、clustering、scoring model 三件事画在同一个数据结构上。
  - 第 8–10 章（Deep Research）是"agent 由被动走向主动"的核心，建议把"reasoning → retrieval → reasoning" 这条循环圈画清楚。
  - 全课反复出现的"**95% 算力被浪费**"是把 scoring model / verifier 的工业价值点透的金句，工程读者一定记住。

- **跳过时机**：
  - 不做 code generation 可跳过第 1–6 章；
  - 不做 deep research 可跳过第 8–10 章；
  - 第 7 章（解码蒸馏）作为过渡章节，简单扫读即可。

---

*未发现转录不完整段落。*
