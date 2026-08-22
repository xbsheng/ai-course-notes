# 第 8 章 · Agentic 评估与长时程任务（Evaluations & Long-Horizon Tasks）

> 对应视频：Part 8（Agentic Evaluations & Long-Horizon Tasks）
>
> 定位：循环的第 ⑤ 环节（仪表盘）。前面七章讲"怎么造 agent"，本章讲"怎么知道 agent 能干什么、能干多久"。原则：**measure what matters**。

## 8.1 为什么评估成了瓶颈

课堂开场互动："你们有没有实际跑过 agent eval？"——没人举手。

- 传统 benchmark（MMLU、GSM8K）正在饱和，刷不动了
- **真正能区分模型能力的是"长时程任务"与"经济价值任务"**
- 三个评估轴（本章三篇工作）：

| 轴 | 工作 | 衡量的东西 |
|---|---|---|
| 时间长度 | METR | 模型能完成多长的任务 |
| 经济价值 | GDPVal | 模型能做哪些真实职业任务 |
| 研究质量 | DeepScholar-Bench | deep research agent 的检索、合成与可验证性 |

## 8.2 METR：时间视野（最震撼的一章）

### 三类任务
- **SWAA**：~66 个 SWE-bench 风格短任务（秒级–分钟级）
- **HCAST**：30 个不同领域任务（可达 1 小时）
- **RE-Bench**：研究风格任务（小时–天级）

工作流两步：人类专家先完成记录耗时 → 用同样 success criteria 评测模型 → 画"50% reliability 时间曲线"。

### 核心数据：时间视野每 7 个月翻倍
模型能完成多长任务（50% 成功率下）：
- 2019 年 GPT-2：~8 分钟
- GPT-3 / 3.5：分钟级
- GPT-4：接近 1 小时
- Claude 3.7 / o1：1–2 小时

> 金句："Every 7 months, the time horizon is doubling."——模型能力的"心跳"。

⚠️ 但要读懂定义：**这只是 50% 成功率下的时长**。长任务耗时不是"模型思考慢"，而是"任务本身需要那么多步"。

### 可靠性真相：50% → 80% 时上限缩到 1/10
- x 轴任务时长（对数），y 轴 reliability
- 想 80% 完成 → 时间上限比 50% 时**退到 1/10**
- 有些场景 80% vs 50% 是断崖式下降
→ **"reliability at fixed success threshold" 才是更有意义的指标**

实际场景锚点：写 literature review = 数小时级；software refactoring = 30 分钟到几小时。

### 失败模式分类（可枚举 = 可预植入测试）
1. **poor task decomposition**：不知道该分几步
2. **poor tool choice**：工具选错
3. **abandonment / loop**：环境没变化，agent 却重复执行同一动作
4. **hallucinated context**：虚构出 environment 给的反馈

> 工程意义：失败模式可以枚举 → 可以在 eval pipeline 里**预先埋 adversarial trap**，专门测模型会不会撞循环、会不会虚构反馈。

## 8.3 GDPVal：真实经济任务（OpenAI 2025）

### 任务集
覆盖行业很广：制造业、金融、房产、医疗、影视、客服、礼宾、审计等。具体例子：
- 制造业工程师设计 cable reel
- 注册护士处理病人影像报告
- 房地产经纪人写客户邮件

每个任务由领域专家拟定 success criteria，模型回答由专家评判。

### 关键数字
- **89% 任务被认定为 well-specified**（定义清楚，无外部语境暗知识）
- 平均任务时长 ~1.5 小时，平均价值 &#36;300+
- 任务价值 &#36;50 到 &#36;1000+ 不等

### 人机对比结论（最有信息量的一段）
- Claude Opus 4.1 在大多数任务上与 10+ 年行业专家**平手或微胜**
- **但只在 well-specified 任务上**——需要解释语境、需要主观判断的任务，模型显著落后

> 核心限制："Well-specified tasks are where models compete with experts… ill-specified tasks reveal real gaps."模型擅长"定义清楚、输出可判"的活；"需要暗知识/主观判断"的活还差得远。

### 评估哲学（agent 产品经理必读）
这不是"确定哪一天 AI 替代某个职业"，而是**把"AI 协助人类"的地图画清楚**——部署 agent 的方向不是替代，而是找到 AI 最 chunk-savvy（最擅长切块）的环节 + 建立 human-in-the-loop 协作。

## 8.4 DeepScholar-Bench：研究质量评估（Stanford）

### 任务
给定 research question，让 agent 生成 **related work section**。

### 三个评估轴
1. **knowledge synthesis**：组织是否清晰、覆盖是否相关
2. **retrieval quality**：找到的论文是否相关、引用是否合适
3. **verifiability（可验证性）**：结论与引用是否能被可靠核验

> 基准从近期、高质量 arXiv 论文中抽取问题与人工撰写示例；论文用它评测开源系统、搜索 agent、OpenAI DeepResearch，并提供 DeepScholar-ref 作为开源基线。

### 局限（诚实承认）
- 自动指标相关性仍有限，必须辅以人类评估
- retrieval 准 ≠ 模型提取到关键结论（surface essential facts 不足）
- **synthesis quality 是所有 deep research 系统的共同弱项**——非常 active 的方向

### 本章最重要启示
> agentic evaluation 不能只看 accuracy / win rate，还要看 **citation quality、process reliability、failure mode** 这类"中间信号"——这是把第 2/3 章 verifier 的思路应用到评估本身（评估也要"过程验证"，不只是"结果对不对"）。

## 8.5 学生问答精选

- "长任务耗时长，是模型思考慢吗？"——不是，是任务本身步数多
- "GDPVal 的评判有主观性怎么办？"——这正是它的核心张力：经济价值 vs 主观评价
- "deep research 引用错了怎么办？"——可验证性维度专门检查结论与引用是否匹配

## 本章速记

- METR：时间视野 7 个月翻倍；50%→80% 成功率 = 上限 ÷10
- 四类失败模式：分解差 / 工具错 / 撞循环 / 虚构反馈
- GDPVal：89% well-specified；模型只在 well-specified 上匹敌专家
- DeepScholar：synthesis / retrieval / verifiability 三轴
- 一句话："It's not just about whether the answer is correct, but whether it's real-world relevant."

> 必读论文：METR 长任务报告（2025）、GDPVal（2025）、DeepScholar-Bench（2025）。
