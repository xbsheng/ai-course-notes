# 第 9 章 · 未来研究方向（Future Research Areas）

> 对应视频：Part 9（Future Research Areas）
>
> 定位：收官章。把全课内容收束成 2025–2026 自改进 agent 研究的六个开放方向——选课题 / 创业选题的清单。

## 9.1 全课回顾：一条时间线

预训练 → post-training → **test-time scaling → verifier → RL（GRPO、DAPO）→ 搜索算法（AlphaCode、SPRINT）→ agentic workflow**。

整个 quarter 的灵魂定义再次出现："Self-improving AI agents can direct their own processes toward a goal."收官不再讲论文，而是问：**领域还卡在哪？**

## 9.2 方向一：Multi-Agent 合成数据（治"自我复读"）

### 问题：单模型自改进的多样性塌缩
单模型在 self-improvement loop 里生成 10 个回答 → 保留正确的 → fine-tune 自己 → 下一轮生成**越来越像第一轮**。这是 **mode collapse**：
- 迭代 6 轮后 generation 越来越同质（embedding dissimilarity 持续下降）
- accuracy 在多步 RL 后反而塌方

### 方案
- 用**多个专门化生成 agent**（各擅长一种风格）互相辩论
- critic 各打各的分，输出高度多样化的 trace 集合
- **生成 agent 与 critic agent 交替更新**，保持系统迭代新鲜度

### 结果
- 多模型架构 12 轮后仍保持高多样性
- 数学题持续提升 3 个百分点以上
- 反直觉：多 agent 学到的能力**泛化到 OOD 任务**（与第 6 章 rationalization 现象一脉相承）

> 证据一句话："The negative log likelihood and the embedding dissimilarity show that single-agent collapses… multi-agent continues."

## 9.3 方向二：Meta-Verification（验证器怎么被验证）

### 问题
第 3 章 PRM 有 reward hacking（模型学会绕过正确步骤得分）。那么 verifier 自己怎么审视？

### 方案
1. LLM-as-a-Judge 检查 verifier 给出的**评分解释**
2. **meta-reviewer** 判断 verifier 的分析是否"完整体现了问题"
3. 把 meta-review 当**训练信号的一部分**

### 结果（IMO 级别）
DeepSeek-V3 系列 + IMO 2024 shortlist 等高难数学题：
- 单 verifier 准确率仅 **~50%**
- 加 meta-verification 接近 **~90%**

> 这是当前 IMO-level benchmark 的 state-of-the-art 路线之一。"Meta-verification: just by adding a meta-reviewer we are able to double-check the proof chain."

## 9.4 方向三：Proposer-Solver 自举任务生成

### 问题
合成 reasoning 数据受限于"人/强模型先得有题目"，但**最强模型接近人类专家时，专家级题目的"库存"越来越少**。

### 方案
**让模型自己出题、自己答**：
- **proposer agent** 出一道"自己算法能解"的任务
- **solver agent** 尝试解题
- accuracy reward 反过来更新 proposer
- 本质：**把 verification 放进学习过程**（"A single model can play both sides: we should not really need humans to climb on."）

**难度 curriculum（关键机制）**：
- solver 答对 0% → 太难；100% → 太简单
- **20–80% 是 sweet spot**，只用这个区间的题训练
- proposer 与 solver 联合训练（co-training）

### 边界（学生的风险提醒）
proposer/solver 一起变强后，学到的仍是**对已知数学模式的搜索**，不是真正像数学家一样"发明"——与 Part 1 的 AI Scientist 愿景呼应，但离真正的 creativity 还有鸿沟。

变体：abstract reasoning（ARC 类）、code（Codeforces 风格）、math（DeepMind）都有。

## 9.5 方向四：Elo-Based Reward 与高成本域（chip-design 类比）

- 现实世界的 reward：**芯片设计**中硬件验证是核心瓶颈——真实硬件不可能每次"等造出来"
- 广义思路：训练 **reward model 预测模拟结果**替代真实执行
- self-improvement 同理：rewd model 替代真实执行当训练信号
- ⚠️ 风险：reward model 不准 → reward hacking
- 现状：chip design 这类 cost 高、ground truth 难的场景**还没完全解决**——开放问题

## 9.6 方向五：Device-Side 本地模型（硬件效率）

**背景观察**：
- 当前 LLM traffic 大部分流向云（GPU/TPU）→ 集中度高、成本上升、延迟不可控
- MacBook 已有 100GB 内存可用——**足够跑一个 local agent**
- 手机/edge 设备能跑的模型越来越强
- **大量 user queries 本就是设备侧任务**：日历、邮件、提醒、code review

**关键指标**：
> "average task accuracy per joule"——单位能耗能解决多少任务。这是 self-improving agent 在硬件效率维度的核心 metric。

## 9.7 方向六：持续学习与基础设施

三个 action item：
1. **持续学习**：agent 遇到失败 → 把 failure 写进 memory → 下次规避。**这是从 RLHF 时代就梦想但没做到的"长期 memory + RL"**（呼应第 7 章 memory vs context）
2. **基础设施优化**：每次 query 要反复跑 verification、tree search、reasoning → 大量 inference optimization 需求
3. **Meta-tool 设计**：让 agent 自己选择合适工具的 meta-decision——研究还很早期

**2025 下半年最热的两点**：**test-time scaling infrastructure** 与 **synthetic data flywheel**（数据飞轮）——OpenAI、Anthropic、DeepMind 投入最积极的领域。

## 9.8 收官之问

> 自改进离人类水平的鸿沟**不是算力，而是"能否像人一样在每次任务后立即获得技能提升"（continual learning）**。

"There is a clear flywheel kind of phenomenon… the question is, what does it suggest about the brain and learning?"

## 本章速查表（六个方向一句话）

| 方向 | 一句话 | 对应痛点 |
|---|---|---|
| Multi-Agent 合成数据 | 多生成者保多样性，防自我复读 | diversity collapse |
| Meta-Verification | meta-reviewer 审视 verifier（50%→90%） | reward hacking |
| Proposer-Solver | 自己出题自己答，20–80% 难度区间训练 | 专家题库存枯竭 |
| Elo Reward/芯片 | reward model 预测模拟结果 | 高成本域无 ground truth |
| Device-Side | accuracy per joule | 云集中、延迟、成本 |
| 持续学习+Infra | failure 写 memory；test-time infra 优化 | 长期 memory + RL |

> 选题建议：六个方向都是 2026 开题的好候选；工程读者重点看方向五、六；学术读者重点看方向一、二、三。
