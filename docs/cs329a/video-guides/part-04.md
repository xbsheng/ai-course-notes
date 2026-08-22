# Part 4 — 用工具 / 代码做反馈学习（Learning from Feedback with Tools/Code）导读

> 课程：Stanford CS329A — Self-Improving AI Agents
> 讲师：Aakanksha Chowdhery & Azalia Mirhoseini
> 视频：[https://youtu.be/Lxh9RF5S-K0](https://www.youtube.com/watch?v=Lxh9RF5S-K0) ｜ 时长：1:11:08

## 一句话定位

这一集回答一个朴素但关键的问题：**LLM 在生成过程中能不能调用工具、执行代码、且用工具反馈来改自己？** 三个递进的范例：① **ReAct** 把推理与动作交织，让 LLM 像人类一样"做完一步就停一下想想"；② **RLEF**（Reinforcement Learning from Execution Feedback）让代码 agent 用"代码是否能跑通"作为奖励；③ **Constitutional AI** 用 AI 自己（而非人类）做偏好反馈。三者构成了"feedback loop"的三种来源。

## 章节时间戳

| 时间 | 章节标题 |
| --- | --- |
| 0:05 – 5:25 | 为什么需要 feedback loop |
| 5:27 – 10:30 | ReAct 起源：思考-行动-观察的循环 |
| 10:32 – 15:32 | ReAct 实操案例：购买 Front Row 软件 |
| 15:33 – 20:56 | ReAct vs CoT vs Act 的定量对比（HotpotQA / FEVER） |
| 20:58 – 26:25 | ReAct 局限：obs 多→context 爆炸 / 多步迷航 |
| 26:28 – 31:51 | RLEF：用代码执行反馈替代人类评分 |
| 31:53 – 37:36 | RLEF 训练机制：PPO + token-level 与 turn-level 选择 |
| 37:38 – 43:02 | RLEF 的消融：公开测试 vs 私有测试 |
| 43:03 – 48:44 | 代码搜索 Code Monks：从单步 → 多文件 agent |
| 48:46 – 53:54 | Constitutional AI 思想：用 AI feedback 替代 RLHF |
| 53:56 – 59:05 | 衡量 Pareto 边界：helpfulness vs harmlessness |
| 59:09 – 59:59 | 后续工作与本课结尾（转录略不全） |

> 注：最后一段 (59:09–59:59) 转录有截断，部分学生问答未完。

## 章节详细内容

### 0:05 – 5:25　为什么需要 feedback loop
Azalia 一开始就把定位说清楚：前两讲学的是"让模型内部自己想（CoT、PRM）"，本课学的是"**让模型与外部世界互动**"——搜索、API、Python 解释器、人工反馈。她以"学生决定选不选一门课"为例，描述人类决策的典型循环：**think → act → observe → re-think**。LLM 不会自动做这一步，需要被显式 prompt 成 ReAct 风格的字符串。三篇工作各有侧重：ReAct 是工具调用循环，RLEF 是代码执行反馈，Constitutional AI 是 AI 自我反馈。

### 5:27 – 10:30　ReAct 起源
Aakanksha 解释 ReAct 的两个核心 insight：① 把 action 空间显式列出来（search[entity]、lookup[string]、finish[answer]），模型才能在 prompt 中真正"调用"；② 让 thought、action、observation 三段交织在 prompt 里。ReAct 的关键是 thought 不是 chain-of-thought 的纯语言，而是**对"下一步应该做什么动作"的解释**——这种 thought 给人读起来一目了然，等于天然做了解释。

### 10:32 – 15:32　ReAct 实操
讲师用一道"我 80 多岁的奶奶刚搬到某城市，想给她买一个能看 Front Row 软件的设备"的例子演示 ReAct。LLM 内部 trace 历经几个回合：① 想到要先去搜 Front Row 是什么（act: search[Front Row]）；② 知道这是 Apple TV 的功能；③ 搜 Apple TV 推出时间；④ 搜 Apple TV 退市时间；⑤ 综合信息回答。整个过程里 LLM 显式地"想了→搜了→想了→再搜→才回答"。这种 trace 让 debug 变得很容易，也成为后续 student Q&A 的讨论热点。

### 15:33 – 20:56　ReAct vs CoT vs Act
讲师展示一组定量结果。在 HotpotQA / FEVER 这种多跳推理 / 事实核查任务上：① 纯 Act（无 CoT）基线最差；② 纯 CoT（无 act）中等；③ ReAct + self-consistency 最好。一个反直觉的发现：单看 HotpotQA 时 ReAct 偶尔不如 CoT——这是因为某些题目 CoT 内部已经隐含了知识检索；只有**两种信号结合**才稳定。学生追问"模型怎么知道什么时候该去搜"，Azalia 回到校准（calibration）问题——坦诚"这是该领域的一个研究开放问题"。

### 20:58 – 26:25　ReAct 局限
ReAct 强是强，但 action 多起来时 context 会爆，且每步都可能"走偏"。Azalia 提出三个补救方向：① **backtracking**（发现自己走错了，回退一步重试）；② **外部 verifier 或 critic** 来打分；③ **置信度监控**（LLM 自己估计每一步的可信度）。这些补救措施连接到了 Part 5 的规划主题。她还提到一个工程师视角的观察：**ReAct 在只有一两个 tool 的场景下特别有效；tool 多了之后调度的层级会指数级复杂**——这正是 Part 5 要谈的"orchestrator-worker"问题。

### 26:28 – 31:51　RLEF：代码执行反馈
第二篇主线论文是 **RLEF（Reinforcement Learning from Execution Feedback）**。核心动机：**代码这种领域里，"代码能不能跑"是天然的低成本 verifier**——你不需要 LLM-as-a-Judge，也不需要人类，只要执行 Python 就能拿到二元信号。讲师承认"班里大部分学生都用过 Copilot、Cursor"，意味着这个方向在 2024–2025 是高度工程化的。本节给出 RL 训练的整体框架：每个 prompt 生成代码，运行公开测试 → 通过就 reward +1，不通过就把 stderr 给模型让它再试一轮。

### 31:53 – 37:36　RLEF 训练机制
详细拆解 PPO 在代码 agent 上的两个设计选择：① 把 reward 信号是按 token 给还是按 turn 给？——RLEF 使用**整段回答一个 advantage**，因为 RL 阶段的"成功/失败"二元信号只有到整个 submission 后才能拿到。② 公开测试 vs 私有测试的区别：训练用 public test（防止模型针对 private test 过拟合），并预留一部分 private test 作为 RL 信号的一个来源。这与 Part 2 SWE-bench 提到的 verifier 存在污染可能性是一致的——讲师明确这是该领域的"已知但难以完全避免的坑"。

### 37:38 – 43:02　RLEF 消融与代码搜索
RLEF 的图表显示：模型在竞争性编程基准上**显著优于纯 SFT**——但仍有未解决的边界情形（具体题目类型，模型"修一行代码让它通过测试"的情况仍会失败）。讲师接着引入 **Code Monks** 这条线：从"让我修一个文件"扩展到"让我在一个 repo 里找到该改哪个文件"。这是 SWE-bench 这类任务的雏形。她用"现有代码搜索技术"做引子：先 grep 大致定位，再调用 agent 修复。

### 43:03 – 48:44　代码搜索 Code Monks
本节讨论一个非常具体的问题：在一个 codebase 里**怎么自动找到该改的位置**。常见做法是：① 给模型一长串 git log、function names；② 让它生成"分析下一段代码"的 trace；③ 用 ReAct 风格的循环让模型主动 grep / 搜索。学生回答环节里有人提出"可以做 representation-based 代码搜索作为前置过滤"，这是工业界实际做法。

### 48:46 – 53:54　Constitutional AI 的诞生
第三篇主线论文是 Anthropic 的 **Constitutional AI**。动机：RLHF 的人类标注太贵，且不同标注员之间的一致性也难保障，能不能**让 AI 自己来挑更好的回答**？方法：① 准备一组原则（"不要有害、避免偏见、保留事实"）；② 让 LLM 对同一 prompt 生成两个回答；③ 让 LLM 用"原则集"判别哪个更好；④ 用这些 AI-generated preferences 训练一个 reward model——这就是 **RLAIF**（RL from AI Feedback）的起源。

### 53:56 – 59:05　Pareto 边界与 Elo 评分
实验显示 RLAIF 在 Claude 系列模型上的两个关键观察：① 完全用 AI feedback 替代人类 feedback，仍然可以让模型在 helpfulness 上逼近人类水平（用 Elo 评分）；② 在 harmlessness 上要小心——**helpfulness 和 harmlessness 不是单调正相关的**，可能存在一个 Pareto 边界。讲师借学生提问澄清一个经常被混淆的点：CoT 在 CAI 里出现的位置是 **fine-tune 阶段的 self-critique 样本**，而不是 RL 阶段的 reward 计算。

### 59:09 – 59:59　本课结尾与遗留问题
转录最后一段稍稍截断。核心遗留问题：① 对一个多目标系统，怎么选择 weights；② RLAIF 与 RLHF 哪个更优；③ Self-Refine（让模型自我迭代修改）这条线。本课整体上把"feedback loop" 三种来源（人类 / 代码 / AI）一次性讲清，是 Part 7（self-improvement）的前置。

## 金句摘录

- **"The loop of think → act → observe → re-think… a similar loop can be very useful for what language models generate."** —— 0:05–5:25 段，定义 ReAct 的思想根源。

- **"What ReAct does is interleave reasoning and have some form of action space defined explicitly."** —— 5:27 段，ReAct 的工程本质。

- **"Execution feedback is just binary… we use that as a signal to refine decisions."** —— 26:28–31:51 段，RLEF 的核心。

- **"We replaced human feedback with… just using constitutional principles and chain of thought."** —— 53:56 段，CAI 的关键抽象。

- **"Helpfulness and harmlessness are not monotonically correlated. There's a Pareto frontier."** —— 53:56 段，工业界很重要但容易被忽视的一课。

## 阅读建议

- **什么时候来读**：
  1. **学 ReAct** 时强烈建议把这集与 Part 5（搜索/规划）配合读——ReAct 是"小步循环"，Part 5 是"大步规划"。
  2. **学 RLEF** 时建议结合 Part 6（GRPO/DAPO）一起读，因为 RLEF 的 RL 训练在 part 6 才完整展开。
  3. **学 Constitutional AI** 时建议作为单独一章精读——这是"AI feedback 是否能替代人类反馈"这个开放问题的最重要实证。

- **怎么看**：
  - 第 1–5 章（ReAct 段）是必读，你会发现它们其实就是 Claude Code / Cursor / Manus 这类工具的"理论草图"。
  - 第 6–9 章（RLEF 段）适合工程背景读者——但抽象一层，本质就是"以代码执行 pass/fail 作 reward 的 RL"。
  - 第 10–11 章（Constitutional AI）则是哲学 + 伦理的混合讨论，对评估 LLM 安全的研究者尤为重要。

- **跳过时机**：
  - 如果你对工具调用基础设施已经熟悉，第 1–5 章可压缩到 5 分钟扫读。
  - 如果你只关心 agentic 评估，跳过第 10–11 章（Constitutional AI）。

---

⚠️ *本集转录最后一段（59:09–59:59）有轻微截断，最后一两个学生的提问未完整呈现。*
