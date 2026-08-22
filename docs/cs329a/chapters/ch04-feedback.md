# 第 4 章 · 外部反馈：工具、代码与 AI（Learning from Feedback）

> 对应视频：Part 4（Learning from Feedback with Tools/Code）
>
> 定位：循环的第 ③ 环节。前两章让模型"内部多想"（CoT、PRM），本章让模型"与外部世界互动"，用外部信号当老师。

## 4.1 反馈循环的人类原型

人类决策的典型循环：**think → act → observe → re-think**（思考 → 行动 → 观察 → 重新思考）。例：学生纠结选不选一门课——先想、查资料、看反馈、再想。

LLM 不会自动这样循环，需要显式 prompt 成这种结构。本章三篇主线工作 = 三种反馈来源：

| 工作 | 反馈来源 | 一句话 |
|---|---|---|
| ReAct | 环境（工具/搜索） | 推理与动作交织，做完一步停一下想想 |
| RLEF | 代码执行 | "代码能不能跑"就是奖励信号 |
| Constitutional AI | AI 自己 | 用 AI 偏好替代人工偏好（RLAIF） |

## 4.2 ReAct：工具调用循环

**两个核心 insight**：
1. **显式动作空间**：`search[entity]`、`lookup[string]`、`finish[answer]` 直接写进 prompt，模型才能真正"调用"
2. **thought 的性质**：不是纯 CoT 的语言推理，而是**对"下一步应该做什么动作"的解释**——人读了能看懂，天然可 debug

### 实操案例（课程演示："奶奶想买能看 Front Row 的电视"）
模型 trace 历经多回合：搜 Front Row 是什么 → 发现是 Apple TV 功能 → 搜 Apple TV 上市时间 → 搜退市时间 → 综合回答。整个过程显式"想了→搜了→想了→再搜→才回答"。

### 定量对比（HotpotQA / FEVER）
- 纯 Act（无 CoT）：最差
- 纯 CoT（无 act）：中等
- **ReAct + self-consistency：最好**
- 反直觉点：某些题上 ReAct 单独反而略输 CoT——因为 CoT 内部隐含了知识检索；**只有两种信号结合才稳定**

### ⚠️ 三个局限
1. **context 爆炸**：observation 多了，prompt 撑不住
2. **多步迷航**：每一步都可能走偏，越走越远
3. **校准问题**：模型怎么知道"什么时候该去搜"？——讲师坦诚这是开放问题

补救方向（衔接第 5 章）：
- **backtracking**：发现自己走错，回退一步重试
- **外部 critic**：给动作质量打分
- **置信度监控**：LLM 自己估计每步可信度

### 工程观察
> ReAct 在**一两个工具**的场景下特别有效；工具多了之后，调度层级指数级复杂——这正是第 5 章 orchestrator-worker 问题的源头。

## 4.3 RLEF：代码执行反馈（RL with Execution Feedback）

**核心洞察**：代码领域里"能不能跑通"是天然的低成本 verifier——执行即可得 pass/fail 二元信号，不需要 LLM-as-a-Judge，不需要人类标注。

### 训练机制（细节）
- 每个 prompt 生成代码 → 运行**公开测试** → 通过 +1；失败把 stderr 给模型再试一轮
- **reward 信号按 turn 给，不按 token**：整段回答一个 advantage——因为成功/失败只能在整个 submission 之后才知道
- **公开测试 vs 私有测试**：训练只用 public test（防模型对 private test 过拟合），预留部分 private test 参与 RL 信号

> 与第 2 章呼应：SWE-bench 提到 verifier 污染可能偏高 ~8%，RLEF 的 private/public 区分也是这个问题的应对——"已知但难以完全避免的坑"。

### 效果与延伸
- 竞争性编程基准上显著优于纯 SFT
- 边界情形仍失败：例如"修一行让它通过测试"的局部修改
- 方向：CodeMonks——从"修一个文件"到"在 repo 里找该改哪个文件"（SWE-bench 雏形）
- 代码检索实操：git log + function names 喂模型 → 生成"分析下一段"的 trace → ReAct 式主动 grep 定位（工业界还会用 representation-based 检索预过滤）

> 时代背景：班里大部分学生用过 Copilot / Cursor——这条线 2024–2025 高度工程化。抽象一层，本质就是"**以代码执行 pass/fail 作 reward 的 RL**"。

## 4.4 Constitutional AI / RLAIF：AI 自我反馈

**动机**：RLHF 的人类标注贵，且标注员之间一致性差——能不能让 AI 自己挑更好的回答？

**四步方法**：
1. 准备一组**原则**（constitution：不要有害、避免偏见、保留事实）
2. 对同一 prompt 让 LLM 生成两个回答
3. LLM 用原则集判别哪个更好
4. 用这些 AI-generated preferences 训练 reward model → **RLAIF（RL from AI Feedback）**

### 实验结果（Claude 系列，Elo 评分）
- 完全 AI feedback 替代人类 feedback，**helpfulness 仍可逼近人类水平**
- ⚠️ **harmlessness 要小心**：**helpfulness 与 harmlessness 不是单调正相关，存在 Pareto 边界**——单方向强化会损害另一边

### 易混淆点（学生问答澄清）
CoT 在 CAI 里出现的位置是 **fine-tune 阶段的 self-critique 样本**（教会模型用原则自我批评），**不是 RL 阶段的 reward 计算**。

### 遗留问题
- 多目标系统怎么选权重（weights）
- RLAIF 与 RLHF 哪个更优（尚无定论）
- Self-Refine（模型自我迭代修改）这条线

## 4.5 本章知识链：反馈三来源全景

```
        反馈来自哪里？
        ├─ 人类（RLHF）  ← 贵、一致性问题 → CAI 想替代它
        ├─ 代码（RLEF）  ← 最便宜、最自动  → 单步执行即信号
        └─ AI（RLAIF）   ← 原则 + 自对比   → helpfulness OK，harmlessness 要盯 Pareto
              ↓
    第 7 章的深研 agent：外部检索反馈 + 主动搜索
    第 9 章的持续学习：把失败回合写进 memory
```

## 本章速记

- ReAct = 显式动作空间 + 交织循环（工具少时最强）
- RLEF = 执行 pass/fail 当 reward（私有/公开测试隔离）
- CAI = 原则集 + AI 自对比偏好（RLAIF）
- 一提醒：helpfulness/harmlessness 存在 Pareto 边界
- 一句话："The loop of think → act → observe → re-think… a similar loop can be very useful for what language models generate."

> 必读论文：ReAct（Yao 2022）、Constitutional AI（Bai 2022）、RLEF（2025）。
