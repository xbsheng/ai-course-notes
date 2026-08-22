# Part 6 — 训练时缩放 / 规模化 RL（Train Time Scaling / Scaling RL）导读

> 课程：Stanford CS329A — Self-Improving AI Agents
> 讲师：Aakanksha Chowdhery & Azalia Mirhoseini
> 视频：[https://youtu.be/yVnmHSAy3ck](https://www.youtube.com/watch?v=yVnmHSAy3ck) ｜ 时长：1:12:34

## 一句话定位

这一集是"**如何在训练阶段就用 RL 把推理能力烧进模型权重**"。三篇主线论文：① **STaR**——让模型从"自己的正确答案 + 别人提示"反向构造 reasoning trace；② **DeepSeekMath / GRPO**——把 PPO 中的 critic 砍掉，只用 group-baseline 估计 advantage；③ **DAPO**——专门解决 RL reasoning 的 entropy collapse 与 sample imbalance。三篇加起来构成了 2024–2025 所有推理模型开源训练栈的**事实标准**。

## 章节时间戳

| 时间 | 章节标题 |
| --- | --- |
| 0:05 – 6:02 | 动机：AIME 基准与小模型 + 训练时缩放 |
| 6:04 – 11:16 | 测试时 vs 训练时缩放的算力结构 |
| 11:18 – 16:37 | 学生提问：何时该用哪种缩放 |
| 16:40 – 21:39 | STaR 主线：用成功回答反向构造 trace |
| 21:42 – 27:20 | STaR 的 rationalization 扩展 |
| 27:24 – 32:57 | STaR 的实验与"难题目死循环"问题 |
| 33:00 – 38:38 | STaR 的局限与 Q&A |
| 38:40 – 44:03 | DeepSeekMath：从数据 / 训练视角 |
| 44:06 – 49:15 | GRPO：去掉 critic，用 group baseline |
| 49:17 – 54:30 | GRPO 与 PPO 的对比与稳定性 |
| 54:32 – 59:58 | DAPO：双 clip + token-level loss + 动态采样 |

## 章节详细内容

### 0:05 – 6:02　动机：AIME 基准
Azalia 引入 AIME 这个**高中数学奥赛题**基准：它对长链推理有刚性要求，是 2024 年最难的公开数学 benchmark 之一。GPT-3.5 这种 175B 模型在上面只能拿 ~5–10%，但 Qwen-32B 用 **STaR + GRPO + DAPO** 这套训练栈能达到 ~50–60%。这说明"**只要训练时缩放做到位，小模型也不输给大模型**"——这是本课的核心反直觉。她引出本课的三个核心 idea：① 用"模型自己解出来的"做合成数据；② 训练时的算力增量可以替代部分推理时的算力；③ 在 SFT 基础上加 RL 可以显著拉开差距。

### 6:04 – 11:16　测试时 vs 训练时缩放
她对比 o1 的 scaling 曲线（log-log plot）：横轴是 train compute，纵轴是 test pass@1。结果显示**同时增加 train 和 test compute 都能拉高 pass@1，但增长曲线斜率不同**。这里复用了 Part 2 的核心结论——**预训练算力被分摊到所有用户，test-time 算力每次 query 都要重跑**，所以工业部署时 train-time scaling 更经济。她再次强调：本课要解决的是"如果你没那么大的算力，能用 RL + smart data 复现大型推理模型"。

### 11:18 – 16:37　学生提问：何时该用哪种
学生提了一个关键问题：哪一个更好——**train-time 还是 test-time？**讲师用一个简单比较回答：① test-time 当 verifier 好用就行；② train-time 当你**想把这个能力永久烧进模型**时。两个方向完全可以叠加。她还给出一个**重要 caveats**：test-time 需要 verifier；很多真实任务（创意写作、主观审美）没有 verifier，训练时 RL 就成了唯一可行路径。

### 16:40 – 21:39　STaR：用成功回答反向构造 trace
第一篇主线论文 **STaR（Self-Taught Reasoner）**。Azalia 用一个非常直觉的流程展开：① 给模型一道题，让它生成 10 个完整回答；② 把这 10 个回答里**与 ground truth 一致的留下**；③ 用这些 (question, rational, answer) 三元组直接 fine-tune 模型。这一步的关键洞察：**模型的"正确答案"已经包含了 reasoning，只是没说出来——把它说出来的过程就是 fine-tuning 的目标**。她强调 STaR 是"very bare bones"，本质就是一个 rejection sampling + SFT 的循环。

### 21:42 – 27:20　STaR 的 rationalization 扩展
紧接着的关键问题：那些**生成失败**的题目怎么办？讲师提出 STaR 的关键扩展——**rationalization**：把正确答案作为 hint 给模型，让它"看了答案之后，请解释出 reasoning"。这种做法的副作用是模型"作弊"——它看到了答案，rational 的真实性受影响。但讲师解释说这些"事后解释"在多数应用中已经足够，而且是**让模型接触到更难题目**的唯一经济方式。学生提问说"这会不会学错？"，回答是"会，所以必须做质量过滤"。

### 27:24 – 32:57　STaR 的实验与难题目死循环
STaR 在 GSM8K、CommonsenseQA、arithmetic 等基准上的结论：① 比纯 SFT baseline 高 70% → 87%；② 不需要太多人标注；③ rationalization 能让模型"够到"原本解不出的更难题。学生提问"会不会卡在某个难度无法再上去？"，讲师承认"会，到 plateau 后需要 RL 接棒"——这是 Part 6 后半段（GRPO/DAPO）的伏笔。她还做了一个非常工业化的细节：让人类评估 STaR 生成的 rationale 是否合理——结果发现模型生成的解释"质量令人满意"，但远不如教师手写的。

### 33:00 – 38:38　STaR 的局限与 Q&A
学生继续追问：① 这套方法在不同 model size 上表现如何？——讲师答"小模型天花板低，大模型天花板高"；② 与 SFT 在数据量上的对比？——理性数据极大压缩了标注成本；③ 是否能做 curriculum？——理论上可以但 STaR 原论文没做。她提到了一个学生提出的好建议："distill 出来一份高质量数据，不要用 STaR 的迭代"——这正是 DeepSeekMath 的思路。

### 38:40 – 44:03　DeepSeekMath：数据 + 训练
第二篇主线论文是 **DeepSeekMath**。它分两部分：① 数据：从 Common Crawl 出发，**用一个 1.5B 模型对网页打分，留下"数学含量高"的部分**——得到 OpenWebMath 数据集；② 训练：继续 pretraining 得到 DeepSeekMath-Base。**这张曲线图的关键洞察：训练从 7B 模型突然拉到 50%+ accuracy 的跃升点是靠"训练数据换 RFT"**。她强调这条线是"为推理 RL 做准备"——基础模型够强，后续 RL 才不会一上来就撞上限。

### 44:06 – 49:15　GRPO：去掉 critic，用 group baseline
第三篇主线论文是 **GRPO（Group Relative Policy Optimization）**。它的关键贡献是**把 PPO 里的 critic 模型砍掉**——用一个 group of completions 的 reward 均值作为 baseline。具体来说：① 对每个 prompt 采样 N 个回答；② 用 reward model 给每个回答打分；③ 用 `advantage = (reward - mean(group)) / std(group)` 估计每条回答的相对优势。这样省了一个 critic 模型，**显存占用减半**，且和 reward model 训练目标（比较）天然契合。

### 49:17 – 54:30　GRPO 与 PPO 的对比
Azalia 解释 GRPO 与 PPO 的本质区别——PPO 的 critic 是一个独立模型，需要同步训练；GRPO 用 group 估计省掉 critic，**但保留了 reward 信号**。她强调 GRPO 之所以有效是因为 reward model 本身就是在比较上训练的（"reward models are trained on comparisons anyway, so providing the group baseline is natural"）。这是 DeepSeekMath + DeepSeek-R1 整套训练栈的核心 trick。学生追问"那对 long-context 任务 GRPO 还适用吗？"——回答是"适用，但目前经验还在推理任务上"。

### 54:32 – 59:58　DAPO：解决 entropy collapse
最后一篇主线 **DAPO（Decoupled Clip and Dynamic sampling Policy Optimization）**。Azalia 强调这是她本人最 favorite 的一篇，因为它解决了"在长 reasoning chain 上，RL entropy 容易崩"的工程问题。三个关键 trick：① **Clip-Higher**：标准的 PPO clip 是对称的，但推理任务需要**更激进地往上 clip**——鼓励模型探索；② **Dynamic Sampling**：剔除所有回答都正确或都错误的 group，因为 advantage 全部相同没有学习信号；③ **Token-level loss vs sample-level loss**：把整条 sequence 的损失归一化到 token 级，避免长回答被对数化得过于弱化；④ **Reward shaping**：把"结尾带上 'Answer:'" 等格式规范加进奖励。**DAPO 是 2025 年推理模型 RL 训练的事实最佳实践**。

## 金句摘录

- **"If you allow the model to train on its own correct outputs by filtering cleverly, you can boost performance."** —— 0:05–6:02 段，STaR 的核心。

- **"You give the model the answer and you ask it to produce the reasoning… it almost feels like cheating, but it actually helps."** —— 16:40–21:39 段，rationalization 的坦白解释。

- **"GRPO uses group relative baseline instead of a learned critic."** —— 44:06 段，DeepSeek 系列的核心 trick。

- **"Reward models are trained on comparisons anyway, so providing the group baseline is natural."** —— 44:06–49:15 段，为什么 GRPO 数学上自洽。

- **"Clipping needs to be asymmetric for reasoning tasks."** —— 54:32 段，DAPO 的核心工程洞察。

## 阅读建议

- **什么时候来读**：
  1. **如果你要做 RL 微调**，本集是必读——它把 2024–2025 的训练栈（STaR → DeepSeekMath → GRPO → DAPO）一次性给你拼齐了。
  2. **如果你只想了解推理模型怎么练出来的**，本集比 Part 7（自我改进）更基础——建议读这篇，再读 Part 7。

- **怎么看**：
  - **第 1–4 章**（动机 + STaR）：理解"为什么自我合成 reasoning data 是可行的"。
  - **第 5–7 章**（STaR 实验）：理解"难题目死循环"是怎么把 RL 接进来的。
  - **第 8–9 章**（DeepSeekMath + GRPO）：理解"工业级数据 + 算法"的两条腿。
  - **第 10–11 章**（DAPO）：理解"为什么 RL 在长 reasoning 上会崩"和怎么修。

- **跳过时机**：
  - 不做 RL 训练的可只看第 1 章 + 第 10–11 章；
  - 只想理解"GRPO 是什么"的，看第 9 章即可；
  - 想做真正的复现实验，三篇论文都要读——导读是导览，原论文才是 reference。

---

*未发现转录不完整段落。*
