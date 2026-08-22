# 第 5 章 · 规划与多步推理（Planning and Multi-Step Reasoning）

> 对应视频：Part 5（Planning and Multi-Step Reasoning）
>
> 定位：第 ① 环节的"控制层"。前三章给了采样、验证、反馈三块积木，本章讲把它们串起来的控制结构：搜索、并行、多步 RL。

## 5.1 任务动机：为什么光有 CoT 不够

类比：人做旅行计划，不会边走边想"下个城市去哪"，而是**先有总览计划，再执行**。复杂任务（trip planning、长链数学）同理——需要 **planning + execution** 两层结构，纯 CoT 只在内部隐式推理，无法保证方向。

本章三篇按时间线递进：
- **SiC（Search-in-the-Chain）**：2024 年初早期工作，把动作选择变成树搜索
- **SPRINT**（NeurIPS 2025）：让模型并行思考
- **SWiRL**（COLM 2025）：多步工具调用 + RL 工业化

## 5.2 SiC：把"选动作"也当作搜索问题

**核心思想**：不仅答案要搜索，**每一步的动作选择也是搜索问题**。

### 动手拆解（课程例子：黑屋子，2 扇门选 1 扇）
1. 采样 50 次，发现动作 A 被采中频率最高
2. 用频率作为 value，给状态 s_A 一个分数
3. 选中 s_A 后继续向下展开，直到 final state
4. final reward（成功/失败）**反向回传**，更新所有访问过的状态

→ 完整闭环："树搜索 + LLM 采样"。

### UCT 算法（状态选择标准件）
每个节点维护两个统计量：
- **N**：被访问次数
- **V**：累计回报

UCB 公式在 explore（没看过的子节点）与 exploit（回报高的子节点）之间平衡。每次扩展后做 **backpropagation**，把回报传给父节点。

### SiC 的特色：强制自我反思
每次轨迹结束，强制模型反思："我刚才走错了/走对了，是因为 X。"这个 self-reflection **append 到 context**，影响下一次决策。在 HotpotQA / FEVER 上提升可观。

> "There's this loop of append this reflection about the trajectory… it apparently is helpful."

## 5.3 SPRINT：让模型"并行思考"

**观察**：当前推理模型（o1、DeepSeek-R1、Gemini 2.5 Pro）会"long thinking"，但内部 trace 大多**串行**——下一个 token 依赖上一个，本质是单线 chain。**可很多推理步骤其实是独立的**（"step 4 和 step 2 都依赖 step 1"），串行纯属浪费。

### 训练流程（两步）
1. 用 6k 道题（带 oracle answer）让 DeepSeek-R1 生成详细推理 trace
2. 用轻量级 **LRM（LLM-based Relation Model）** 判断哪些步骤独立 → 构造 **DAG**（有向无环图）
3. 用 DAG 形式的 trace 重新 fine-tune DeepSeek-R1，**教它输出 `<plan>…</plan>` 执行标记**，声明哪些步骤可以并发

> 这是全课首次演示"如何让模型不仅思考，还显式声明哪些步骤可以并发"——非常工程化的协议创新。

### 实验结果（关键数字）
- **sequential token reduction**：MATH 上平均顺序 token 从 N 降到 ~N/2
- **准确率不降反升**：并行思考减少了"走偏又掉头"的浪费
- **泛化**：在 MATH 之外没训练过的题上也有效
- **任务依赖**：并行度与任务拓扑强相关——数学归纳这类"必须先证 P 才能证 Q"的题，并行度天然 ≈1

### 矛盾分支怎么合并？（学生问答）
"两个并行分支给出矛盾答案怎么办？"→ 最后合成一步加 **reconciliation step**（与第 7 章 self-consistency 一脉相承）。

### 边界与副作用
- 最大并行度（width）上限尚无定量研究
- 受限于"模型自我识别依赖结构"的能力（可能认不准）
- 意外收获：训练 parallel trace 后模型的**平均置信度也提高了**——把思路结构化 = 隐式正则化（"By forcing the model to think in parallel, as a side effect, we save on that."）

## 5.4 SWiRL：多步工具调用的 step-level RL

**背景痛点**：第 4 章 RLEF 是"最后一次性给奖励"——但**多步推理经常第 3 步就用错工具，到结尾才知道错了**，学习信号太稀疏。

**SWiRL（Step-Wise RL）方案**：
1. **合成数据自动构造 step-level reward**——给每步一个标签："这一步让我们更接近答案了吗？"
2. 用 step-level reward 训练 agent
3. agent 学会"何时继续搜、何时停止用工具"

### 数据合成怎么造
1. prompt 模型"做这个任务"，每步生成 thought + action
2. LLM-as-a-Judge 给该步打分（"这个动作是不是好的决策点？"）
3. 收集 (action, score) 对作为 step-level 数据

**课程原例**（"比较 Glenn 和 Ross Lynch 谁年纪大"）：
- 先 search Glenn → judge 0.7（步 1 部分相关）
- 再 search Ross Lynch → judge 0.9
- 最后综合答案

这个 trace 既训练 step-level policy，又训练 final-answer policy。

## 5.5 本章三篇的层次关系（必记）

```
SiC（搜索控制）     ：每一步"选什么动作"由树搜索决定 + self-reflection
SPRINT（并行控制）  ：识别独立步骤，DAG 并行执行，token 减半
SWiRL（学习控制）   ：把"好步骤"标准炼成训练信号，让 agent 自己学会规划
                      ↑
         这条线的终点：第 6 章的 RL 训练栈（信号从哪来、怎么练）
```

## 本章速记

- UCT = 访问次数 N + 回报 V 的 explore/exploit 平衡
- SPRINT 两个数字：token 减半、准确率反升
- SWiRL 一个动作：step-level 合成标签 → 多步工具 RL
- 一个概念：DAG（把 trace 变成可并行的依赖图）
- 一句话："We had this idea of bringing tree search into language model world."

> 必读论文：LATS（Zhou 2023）、SPRINT（NeurIPS 2025）、SWiRL（COLM 2025）。
