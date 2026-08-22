# Part 5 — 规划与多步推理（Planning and Multi-Step Reasoning）导读

> 课程：Stanford CS329A — Self-Improving AI Agents
> 讲师：Aakanksha Chowdhery & Azalia Mirhoseini
> 视频：[https://youtu.be/Ml_fp9XkB8Y](https://www.youtube.com/watch?v=Ml_fp9XkB8Y) ｜ 时长：1:14:50

## 一句话定位

如果说 Part 2 讲了"采样"、Part 3 讲了"验证"、Part 4 讲了"反馈循环"，那么本集讲的是把这些串起来的那层**控制结构**——规划。两个最前沿的代表：**"Search-in-the-Chain"（SiC）** 把每步动作也用蒙特卡洛树搜索做主动选择；**SPRINT** 把推理过程并行化，让模型**多 plan 同时执行**；最后由 **SWiRL** 把多步推理 + RL 训练 + 工具调用统一成一个端到端的 self-improving loop。

## 章节时间戳

| 时间 | 章节标题 |
| --- | --- |
| 0:05 – 8:08 | 任务动机：多步规划与"explore + exploit"的张力 |
| 8:12 – 15:16 | SiC 论文实操：dimly-lit room 例 |
| 15:23 – 22:11 | UCT 反向传播与 self-reflection |
| 22:15 – 29:15 | SPRINT：让模型"并行思考" |
| 29:21 – 36:09 | Parallel Trace 如何被监督 fine-tune |
| 36:13 – 43:12 | SPRINT 实验：sequential token reduction 与准确率 |
| 43:13 – 50:20 | DAG 化与并行度上限 |
| 50:22 – 57:56 | SWiRL：多步工具调用的 RL 框架 |
| 58:00 – 59:59 | SWiRL 数据合成与 step-level reward |

## 章节详细内容

### 0:05 – 8:08　任务动机
Azalia 把"任务为何需要规划"用一段旅行计划类比讲清：**人不是边走边想下个城市去哪，而是先有一个总览计划**。LLM 的推理过程也类似——你想让它去 trip planning 这种复杂任务，光用 CoT 不够，得有 **planning + execution** 的两层结构。本课三篇论文按时间线展开：① SiC 是 2024 年初的早期工作；② SPRINT（NeurIPS 2025）给"并行规划"打基础；③ SWiRL（COLM 2025）把整套东西工业化。

### 8:12 – 15:16　SiC 论文实操
**Search-in-the-Chain** 的核心思想是**把"动作选择"也视为搜索问题**。讲师用一个"dimly lit room，2 扇门选 1 扇"的具体例子：① 假设你采样 50 次，发现动作 A 被采中的频率最高；② 你可以用频率作为 value，给状态 s_A 一个分数；③ 选中 s_A 之后继续向下展开，直到 final state；④ final reward（成功 / 失败）反向回传，更新所有访问过的状态。这就是一个"**树搜索 + LLM 采样**"的完整闭环。

### 15:23 – 22:11　UCT 反向传播与 self-reflection
她继续介绍**UCT**（Upper Confidence Bound applied to Trees）作为状态选择的标准算法——对每个节点维护两个统计量：访问次数 N 和累计回报 V，UCB 公式在两者间做 explore-exploit 平衡。每次扩展后做"backpropagation"把回报传给父节点。SiC 的特别之处是在结尾**强制让模型自我反思**："我刚才走错了/走对了，是因为 X"。这个 self-reflection 被 append 到 context，下次决策会用到。讲师提到这种 self-reflection 在 HotpotQA / FEVER 上的提升幅度可观。

### 22:15 – 29:15　SPRINT：并行思考
第二篇主线论文是 NeurIPS 2025 的 **SPRINT**。Azalia 解释道：当前推理模型（o1、DeepSeek-R1、Gemini 2.5 Pro）虽然会"long thinking"，但内部 trace 大多**串行**——下一个 token 依赖上一个 token，本质是单线 chain。SPRINT 的观察是：**很多推理步骤其实是独立的**，可以并行展开（"step 4 和 step 2 都依赖 step 1"）。她打了个比方：plan 1 与 plan 2 可以同时跑，然后合并结果，从而把顺序生成长度砍掉一大截。

### 29:21 – 36:09　Parallel Trace 的监督训练
SPRINT 的训练分两步：① 用 6k 道题（带 oracle answer）让 DeepSeek-R1 生成详细的推理 trace；② 用一个轻量级 LRM（LLM-based Relation Model）**判断 trace 中哪些步骤是独立的**，构造一个 DAG；③ 用 DAG 形式的 trace 重新 fine-tune DeepSeek-R1，让它学会**在中间标出 `<plan>…</plan>` 这样的执行标记**。这是课程第一次演示"如何让模型不仅思考，还会显式声明哪些步骤可以并发"，是一个工程上很具体的协议。

### 36:13 – 43:12　SPRINT 的实验结果
实验部分最值得记忆的几条：① **sequential token reduction**：在 MATH 上从平均 N tokens 降到约 N/2 tokens；② **准确率不降反升**：并行思考减少了模型"走偏又掉头"的浪费；③ **泛化**：在 MATH 之外、没有专门训练过的题目上同样有效；④ **任务依赖**：可并行度与任务的拓扑结构强相关——例如某些逻辑题"必须先证 P 才能证 Q"，并行度天然受限。一个学生问"两个并行分支给出矛盾答案怎么办？"，讲师答"在最后合成那一步加一个 reconciliation step"，与后面 Part 7 里的 self-consistency 一脉相承。

### 43:13 – 50:20　DAG 化与并行度上限
深入讨论 SPRINT 的限制。讲师承认：① 目前最大的并行度上限（width）尚无定量研究；② 对某些必须顺序的任务（如数学归纳），并行度几乎为 1；③ 整体思路仍然受限于"模型自我识别依赖结构"的能力——它可能识别不准。她提到一个有意思的副作用：**训练 parallel trace 让模型的"平均置信度"也提高了**——一种"强迫它把思路结构化"的隐式正则化效果。

### 50:22 – 57:56　SWiRL：多步工具 RL
第三篇主线论文是 SWiRL（**S**tep-**W**ise RL）。背景：现有 RL with execution feedback 的范式都是"最后一次性给奖励"，但**多步推理经常在第 3 步就用错了工具，但到结尾才知道错了**——这样学习信号太稀疏。SWiRL 的关键：① 用合成数据**自动构造 step-level reward**——给每步一个 "Did this step lead us closer to the answer?" 的标签；② 用这个 step-level reward 训练 agent；③ agent 学习"什么时候该继续搜、什么时候该停止用工具"。这是 Part 4 里 RLEF 的"多步升级版"。

### 58:00 – 59:59　SWiRL 的数据合成
SWiRL 的合成数据是这样造的：① prompt 模型"做这个任务"，每步生成一个 thought + 一个 action；② 让 LLM-as-a-Judge 给该步打分（"这个动作是不是好的决策点？"）；③ 收集 (action, score) 对作为 step-level 数据。她举了一个非常简单但有代表性的例子——"比较 Glenn 和 Ross Lynch 谁年纪大"：模型先 search Glenn，judge 给 0.7（步 1 部分相关）；再 search Ross Lynch，judge 给 0.9；最后综合给答案。这个 trace 既训练 step-level policy，又训练 final-answer policy。

## 金句摘录

- **"We had this idea of bringing tree search into language model world."** —— 22:15 段，SiC 的动机。

- **"There's this loop of append this reflection about the trajectory… it apparently is helpful."** —— 15:23–22:11 段，self-reflection 的工程价值。

- **"We are teaching the model to output these `<plan>...</plan>` tags… then those plans can be executed in parallel."** —— 29:21–36:09 段，SPRINT 的关键工程创新。

- **"By forcing the model to think in parallel, as a side effect, we save on that."** —— 36:13 段，一个无心插柳柳成荫的有趣效应。

- **"Models trained on parallel thinking actually generalize… that's intriguing."** —— 43:13 段，SPRINT 的泛化能力让学生眼前一亮。

## 阅读建议

- **什么时候来读**：
  1. **如果在做 agent 工程**，本集是必读——它给出了从"树搜索（SiC）"到"并行推理（SPRINT）"到"多步 RL（SWiRL）"三个层次的工具集。
  2. **如果在做推理模型研究**，第 4–6 章（SPRINT）应当作为"如何让模型并行思考"的参考实现。
  3. **如果在做 RL + 工具调用**，第 7–9 章（SWiRL）是当前最前沿的方案之一，建议对照原论文读。

- **怎么看**：
  - **第 1–3 章**（SiC）是经典算法导论，凡是学过 MCTS 都会熟悉——可以快速扫读。
  - **第 4–7 章**（SPRINT）是本课"主菜"，建议细读，特别注意 4:22 段关于"并行度如何被自动构造"那部分。
  - **第 8–9 章**（SWiRL）的 step-level reward 思路是连接本课和 Part 6（GRPO/DAPO）的桥梁，建议紧接 Part 6 一起读。

- **跳过时机**：
  - 不关心搜索算法的可跳过第 1–3 章；
  - 只关心"为什么 SPRINT 有效"的，第 5–6 章足够；
  - SWiRL 部分如果你对 RL 已有相当理解，可只看 step-level 标注合成的细节。

---

*未发现转录不完整段落。*
