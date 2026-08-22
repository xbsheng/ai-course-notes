# Part 9 — 未来研究方向（Future Research Areas）导读

> 课程：Stanford CS329A — Self-Improving AI Agents
> 讲师：Aakanksha Chowdhery & Azalia Mirhoseini
> 视频：[https://youtu.be/AyO6wyu4DEg](https://www.youtube.com/watch?v=AyO6wyu4DEg) ｜ 时长：1:07:37

## 一句话定位

这是系列收官——Azalia 与 Aakanksha 退一步看：把整个 quarter 的全部内容收束成一个清单，给出 **2025–2026 自我改进 agent 研究的六个未解方向**。具体包括：① 多智能体合成数据（multi-agent synthetic data）；② meta-verification 与 verifier 自我审视；③ proposer-solver 自举任务生成；④ 硬件效率与 device-side 部署；⑤ 持续学习与失败回合的学习；⑥ 长时程 agent 的可靠性。

## 章节时间戳

| 时间 | 章节标题 |
| --- | --- |
| 0:05 – 6:04 | 全课回顾：从 scaling 到 agentic loop |
| 6:07 – 11:55 | 方向一：multi-agent 合成数据 |
| 11:56 – 17:46 | 实验结果：单 agent vs multi-agent 的准确性差异 |
| 17:47 – 23:58 | 方向二：meta-verification |
| 24:00 – 30:16 | 方向三：proposer-solver 自举任务 |
| 30:18 – 36:41 | 自举任务的实验与可推广性 |
| 36:44 – 43:47 | 方向四：Elo-based reward 与 chip-design 类比 |
| 43:50 – 51:09 | 方向五：Device-side local model 与 hardware efficiency |
| 51:15 – 58:29 | 方向六：从反馈中持续学习与 infra 设计 |
| 58:33 – 59:55 | 收官与遗留问题（转录略不全） |

> 注：最后一段 (58:33–59:55) 在原转录里被截断，最后一个 Q&A 不完整。

## 章节详细内容

### 0:05 – 6:04　全课回顾
两位讲师先把整个 quarter 的主线连成一条 timeline：① 预训练 → post-training → test-time scaling → verifier → 强化学习（GRPO、DAPO）→ 搜索算法（AlphaCode、SPRINT）→ agentic workflow。本课作为收官不再讲具体论文，而是**给出"领域还在哪里尚未解决"的清单**。Azalia 用一句话定义课程核心：**"Self-improving AI agents can direct their own processes toward a goal."**——这是整个 quarter 的"灵魂定义"。

### 6:07 – 11:55　方向一：多智能体合成数据
第一篇关注 **multi-agent synthetic data**。动机：单模型在 self-improvement loop 里**多样性塌缩**——你让它生成 10 个回答、保留正确的、再 fine-tune 它自己，下一轮生成的回答会**越来越像第一轮**。这是一个**mode collapse** 问题。本工作的解决方案：**用多个专门化模型（specialized generation agents），每个擅长一种风格**，它们相互辩论（critic 各打各的分），最后输出一个高度多样化的 trace 集合。关键点是：**生成 agent 与 critic agent 交替更新**，使整个系统保持迭代新鲜度。

### 11:56 – 17:46　multi-agent 实验结果
给出关键实验对比：① **单模型迭代 6 轮后 generation 越来越同质**（embedding dissimilarity 持续下降），accuracy 在多步 RL 后反而塌方；② **多模型架构 12 轮后仍能保持高多样性**，并**在数学题上持续提升 3 个百分点以上**。这是该工作最直接的工业价值：**让 self-improvement 不陷入"自我复读"的死循环**。她还提到一个反直觉发现：**多 agent 学出来的能力可以泛化到 Out-of-Distribution 任务**——这与 Part 6 STaR 中的 rationalization 现象是一脉相承的。

### 17:47 – 23:58　方向二：meta-verification
第二方向 **meta-verification**。前面 Part 3 提到 PRM 会有 reward hacking（模型学会"绕过正确步骤"），那么 verifier 自身怎么审视？这就是 meta-verification：① 用 **LLM as a Judge** 检查 verifier 给出的评分解释；② 引入"meta-reviewer"判断 verifier 的分析是否"完整体现了问题"；③ 把 meta-review 当成 part of training signal。她们用 DeepSeek-V3 系列模型在 IMO 2024 shortlist 等高难度数学题上做实验——**单 verifier 准确率仅 50%，加上 meta-verification 接近 90%**。这是当前 IMO-level benchmark 的 state-of-the-art 路线之一。

### 24:00 – 30:16　方向三：proposer-solver 自举任务
第三方向是**自举任务生成**。Motivation：合成 reasoning data 受限于"人 / 强大模型必须先有题目"——但随着最强模型接近人类专家能力，**专家级题目的 stock 越来越少**。解决方案：**让模型自己出题、自己答**—— proposer agent 出一道"自己算法能解"的任务，solver agent 尝试解题，accuracy reward 又反过来更新 proposer。**本质是把 verification 本身放进学习过程**。她特地说明这种"自己出题自己答"的工作在 abstract reasoning (ARC 类)、code (Codeforces 风格)、math (DeepMind) 上都有变体。

### 30:18 – 36:41　自举任务的实验
关键的 curriculum 学习思想：① proposer 估计任务难度（"如果 solver 答对了 0%，这题太难；100% 则太简单；20–80% 是最 sweet spot"）；② 只用 sweet-spot 难度的题训练；③ proposer 与 solver 联合训练。这一招在 coding abstract reasoning 上**显著超过 baseline**。重要的是一个学生指出的"风险"：**随着 proposer / solver 变强，它们可能一起学到这种"meta skill"——但仍然只能学到 searching 已知的数学模式，而不是真正像数学家一样发明**。这与 Part 1 提到的"AI Scientist"愿景遥相呼应，但当前距离真正的 creativity 仍有鸿沟。

### 36:44 – 43:47　方向四：Elo-based reward 与真实世界类比
这一段过渡到"现实世界的 reward"——把 chip-design 类比到 self-improvement：硬件验证（verification）在芯片设计中是核心瓶颈之一。Azalia 提到一个广义的思路：① 既然真实硬件不可能每次都"等到造出来"，人们训练 **reward model 预测模拟结果**；② self-improvement 也类似——用 reward model 替代"真实执行"作为训练信号；③ 关键风险是 reward model 不准会产生 reward hacking。她们承认**这一类问题在 chip design 这种 cost 高、ground truth 难的场景上还没有完全解决**——这是该领域一个开放问题。

### 43:50 – 51:09　方向五：Device-side local model
接下来是 Aakanksha 主讲的 device-side 模型方向。核心观察：① 当前的 LLM traffic 大部分流向云（GPU、TPU）——这意味着集中度高、成本上升、latency 不可控；② MacBook 上已经有**100GB 内存可用**——足够跑一个 local agent；③ 手机 / edge device 上能跑的模型越来越强；④ 大量 user queries **本身就是 device-side 任务**（calender、邮件、提醒、code review），local inference 是天然选择。她给出一个简洁指标："**average task accuracy per joule**"——单位能耗能解决多少任务。这是 self-improving agent 在硬件效率维度上的关键 metric。

### 51:15 – 58:29　方向六：持续学习与 infra
收官段把整个研究方向归纳成三个 action item：① 持续学习——agent 在遇到失败时把 failure 写进 memory，下次规避。**这是从 RLHF 时代就梦想但没做到的"长期 memory + RL"**。② Negligible infra cost——目前每次 query 都要反复跑 verification、tree search、reasoning 等步骤，infra 上要做大量 inference optimization。第三条是 Meta-tool 设计：让 agent 选择合适工具的 meta-decision。但她说第三个方向的研究还很早期——目前最热的两点是 **test-time scaling infrastructure** 与 **synthetic data flywheel**。这两点正是 OpenAI、Anthropic、DeepMind 在 2025 下半年最积极的领域。

### 58:33 – 59:55　收官（截断）
最后一段转录完整度有限。Azalia 在最后仍然强调"**self-improving 离人类水平还有一道鸿沟**"——这道鸿沟不是计算量，而是"是否能像人一样在每次任务后立即获得技能提升（continual learning）"。Aakanksha 接了一句关于 long-context agent 的研究方向——具体的引用转录截断了。

## 金句摘录

- **"The negative log likelihood and the embedding dissimilarity show that single-agent collapses… multi-agent continues."** —— 11:56 段，multi-agent 路线最直接的一句话证据。

- **"Meta-verification: just by adding a meta-reviewer we are able to double-check the proof chain."** —— 17:47 段，方向二的精华。

- **"A single model can play both sides: we should not really need humans to climb on."** —— 24:00 段，方向三的哲学核心。

- **"We defined capability as the average task accuracy draw to solve this per joule."** —— 43:50 段，device-side 的核心 metric。

- **"There is a clear flywheel kind of phenomenon… the question is, what does it suggest about the brain and learning?"** —— 51:15 段，收官时的开放发问。

## 阅读建议

- **什么时候来读**：
  1. **想做学术方向选择 / 创业选题**：本课是必读。六个方向都是 2026 开题的好选题。
  2. **做工程实现**：本课与前面多课配套读，建议在读完 Part 6 + Part 7 之后再看本课，会更清楚"我做的下一步是什么"。
  3. **写学期论文 / 项目 proposal**：把第六课的每个方向都当成一个研究分支，反复读两遍会很有帮助。

- **怎么看**：
  - 第 1–2 章（multi-agent 路线）是当前最热的合成数据方向，建议做笔记时画出"生成 agent + critic agent"的双 loop 草图。
  - 第 3–4 章（meta-verification + proposer-solver）针对的是"verifier 该相信多少"这一根本哲学问题，值得反复推敲。
  - 第 5–6 章（device-side + infra）属于工程落地，对找工业方向的读者最重要。
  - 第 7 章（chip-design 类比）虽然略抽象，但是理解 synthetic reward 设计局限的好例子。

- **跳过时机**：
  - 如果你已经选了研究方向，可以只读自己关心的那个方向；
  - 第 5 章（device-side）对学术研究者可跳；
  - 第 7 章（chip-design 类比）是 bonus，不关心 reward 设计的可跳。

---

⚠️ *本集转录最后一段（58:33–59:55）有轻微截断，最后的对话未完整呈现。*
