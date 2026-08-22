# Part 8 — Agentic 评估与长时程任务（Agentic Evaluations & Long-Horizon Tasks）导读

> 课程：Stanford CS329A — Self-Improving AI Agents
> 讲师：Aakanksha Chowdhery & Azalia Mirhoseini
> 视频：[https://youtu.be/8JAqLnTaZu4](https://www.youtube.com/watch?v=8JAqLnTaZu4) ｜ 时长：1:15:12

## 一句话定位

这一集是整个课程的**"自我评估"段**——既然你造了 agent，它到底能干什么、能干多久？三个代表工作：① **METR** 衡量"模型能完成的任务有多长"（按时间）；② **GDPVal** 衡量"模型能完成哪些真实经济任务"；③ **DeepScholar-Bench** 衡量 deep research 类 agent 的检索、合成与可验证性。

## 章节时间戳

| 时间 | 章节标题 |
| --- | --- |
| 0:05 – 5:50 | 为什么评估是 agentic 时代的瓶颈 |
| 5:51 – 11:46 | METR 的工作流与人类基线 |
| 11:48 – 17:08 | 时间视野的指数级增长与可靠性曲线 |
| 17:14 – 22:48 | Reliability：80% 成功率下的时间上限 |
| 22:50 – 28:32 | 失败模式分类：tool choice / loop / format |
| 28:34 – 34:25 | GDPVal：真实职业任务集 |
| 34:28 – 40:03 | 按行业的"模型能干的事"分布 |
| 40:07 – 45:45 | 加权后的真实人机对比 |
| 45:49 – 51:23 | 评估的本质：这是个 cat-and-mouse 游戏 |
| 51:25 – 57:09 | DeepScholar-Bench：knowledge synthesis |
| 57:12 – 59:55 | DeepScholar-Bench 的局限与启示 |

## 章节详细内容

### 0:05 – 5:50　为什么评估是 agentic 时代的瓶颈
Azalia 开场提问："你们有没有实际跑过 agent eval？"——没有一个人举手。她明确指出：传统 benchmark（MMLU、GSM8K）正在 saturate，**真正能区分模型能力的是"长时程任务"和"经济价值任务"**。她把本课三篇工作对应到三个评估轴：① **时间长度**（METR）；② **经济价值**（GDPVal）；③ **深度研究质量**（DeepScholar-Bench）。课程一开始就强调一句判断 AI 进步的标准：**measure what matters**。

### 5:51 – 11:46　METR 的工作流与人类基线
METR（Model Evaluation and Threat Research）发布的"任务时间视野"评估，包含三类任务：① **SWAA**：约 66 个 SWE-bench 风格的短任务（秒级到分钟级）；② **HCAST**：30 个不同领域的任务（最多 1 小时级）；③ **RE-Bench**：研究风格的更长任务（小时到天级）。工作流分两步：① 人类专家先完成，记录耗时；② 然后用同样的 success criteria 评测模型，做"50% reliability 时间曲线"。她在学生提问环节澄清一个常见误解：**长任务的耗时不是"模型思考慢"，而是"任务本身需要那么多步"**。

### 11:48 – 17:08　时间视野的指数级增长
最具震撼力的一段。她展示**METR 发布的"模型能完成多长任务"曲线**：2019 年 GPT-2 大约 8 分钟 → GPT-3 / 3.5 还能是分钟级 → GPT-4 接近 1 小时 → Claude 3.7 / o1 已能到 1–2 小时。**每隔 7 个月时间视野约翻倍**——这是一个非常重要的"模型能力心跳"。但是她补一刀："**这只是 50% 成功率下的时间**"——也就是说模型对 50% 的短任务能给你一个对的，对 50% 的中任务能给你一个对的。**可靠性比单次成功率差很多**。

### 17:14 – 22:48　Reliability：80% 成功率下的上限
学生紧抓"50% 不够"追问"80% 成功率下能到多久"。Azalia 展示一张关键 chart：**x 轴是任务时长（对数），y 轴是 reliability**。结论：① 想 80% 完成，比 50% 完成**时间上限退到 1/10**；② 一些场景下 80% 比 50% 的时间断崖式下降——所以评估时**"reliability at fixed success threshold"是更有意义的指标**。学生举例"写一篇 literature review"——这需要数小时。"Software refactoring"在 30 分钟到几小时之间。

### 22:50 – 28:32　失败模式分类
她把 agentic failure 模式分四类：① **poor task decomposition**（不知道该分几步）；② **poor tool choice**（工具选错）；③ **abandonment（撞循环）**——环境没变化但 agent 继续重复同样的 step；④ **hallucinated context**（虚构出 environment 给的反馈）。这一段最重要的工程洞察是：**这些 failure mode 是可以枚举的**——这意味着你可以在 eval pipeline 里**预先植入 adversarial trap**，专门测试模型会不会重复执行同一个 action。

### 28:34 – 34:25　GDPVal：真实职业任务
第二篇主线 **GDPVal**（OpenAI 2025）——直接评测模型能不能做真实职业任务。GDPVal 覆盖行业**很广**：manufacturing、financial、real estate、healthcare、film、customer service、concierge、audit 等。她列了几个具象例子：① 制造业工程师设计 cable reel；② 注册护士处理病人影像报告；③ 房地产经纪人写客户邮件。每个任务由领域专家拟定 success criteria，模型回答由专家评判。学生立即指出："**这些任务的评判本来就有主观性**"——这正是 GDPVal 的核心挑战：**经济价值 vs 主观评价**之间的张力。

### 34:28 – 40:03　按行业的"模型能干的事"分布
GDPVal 把任务按行业、按任务时长、按经济价值三个维度展开：① 任务时长从 7 小时到数周不等；② 经济价值 &#36;50 到 &#36;1000+；③ 任务复杂度从简单 email 回复到复杂的 CAD 设计。**平均任务时长约 1.5 小时，平均价值 &#36;300+**。她给出一组关键数字："**89% 任务被认定为 well-specified**"——也就是说任务定义清楚，没有依赖外部语境的"暗知识"。这意味着**评测对象非常具体**，但也意味着排除掉了"需要 domain context 才知道怎么做好"的那部分工作。

### 40:07 – 45:45　加权后的真实人机对比
她比较了几个 model（从早期 GPT-4 → 最新 Claude Opus 4.1）的表现。pairwise 对比：模型 vs 行业专家（10+ 年经验）。**结果分布很有意思**：① Claude Opus 4.1 在大多任务上 vs 专家平手或微胜；② 但这只在 GDPVal 这种 well-specified 任务上。**关键洞察：模型在 well-specified 的、output 有明确 success criteria 的任务上最能干；当需要解释语境、需要主观判断的任务上显著落后**。这是评估"AI 何时能进真实经济"必须接受的限制。

### 45:49 – 51:23　评估的本质是 cat-and-mouse
学生互动环节里讲师明确说"这不是确定哪一天 AI 替代某个职业，而是把**AI 协助人类**的那张地图画清楚"。她强调这与 Part 6 的"蒸馏"哲学一致：**模型不能解决的需求非常多样，与其猜哪一类优先，不如把 agent + human-in-the-loop 的协作模式建立起来**。这一段对"agent 产品经理"非常关键——不是"AI 替代谁"，而是"AI 在哪个环节最 chunk-savvy"。

### 51:25 – 57:09　DeepScholar-Bench：knowledge synthesis
第三篇主线来自 Stanford 的 **DeepScholar-Bench**——评测 deep research agent。task 设计：**给定一道 research question，让 agent 生成 related work section**。三个 evaluation axis：① **knowledge synthesis**——答案组织得是否清晰、是否覆盖相关；② **retrieval quality**——找到的论文是否足够相关；③ **verifiability（可验证性）**——结论与引用是否能被可靠核验。基准从近期、高质量 arXiv 论文中抽取问题与人工撰写示例；论文用它评测开源系统、搜索 agent、OpenAI DeepResearch，并提供 DeepScholar-ref 作为开源基线。

### 57:12 – 59:55　DeepScholar-Bench 的局限
最后一段讲师承认 DeepScholar-Bench 的局限：① benchmark 在**自动 metric 上的相关性**仍有限，必须辅以人类评估；② **surface essential facts** —— 即使 retrieval 准，模型也未必提取到关键结论；③ **synthesis quality** —— 当前所有 deep research 系统都偏弱。**所以这是非常 active 的研究方向**。最后的启发：**agentic evaluation 不能只看 accuracy 或 win rate，还必须看 citation quality、process reliability、failure mode 这类"中间信号"**——这是把 Part 2/Part 3 的 verifier 思路应用到评估本身。

## 金句摘录

- **"Every 7 months, the time horizon is doubling."** —— 11:48 段，METR 最具影响力的金句。

- **"If you want 80% success, time horizon shrinks by 10x relative to 50%."** —— 17:14 段，reliability 的工程真相。

- **"Failure modes can be enumerated: poor task decomposition, poor tool choice, abandonment in loops, hallucinated context."** —— 22:50 段，failure taxonomy。

- **"Well-specified tasks are where models compete with experts… ill-specified tasks reveal real gaps."** —— 40:07–45:45 段，GDPVal 的核心限制。

- **"It's not just about whether the answer is correct, but whether it's real-world relevant."** —— 51:25–59:55 段，DeepScholar 的哲学立意。

## 阅读建议

- **什么时候来读**：
  1. **本课是 Part 1–7 所有内容的"试金石"**——尤其在做产品决策时（"我们的 agent 部署能给客户什么价值？什么时候不可行？"）推荐精读。
  2. **特别推荐**：① 做 AI 产品评估或对 ROI 建模的人——读 GDPVal 章节；② 做 deep research 系统——读 DeepScholar；③ 做 AI safety / long-horizon risk——读 METR。

- **怎么看**：
  - 第 1–3 章（METR）：评估 agent 时间能力必看；
  - 第 4–5 章（failure mode）：工程团队构建 self-improving loop 时必看的"反例清单"；
  - 第 6–9 章（GDPVal）：产品定位、商业化、人机协作的核心参考；
  - 第 10–11 章（DeepScholar）：研究者评估 deep research 系统的标准。

- **跳过时机**：
  - 不做评估只做模型的跳第 1–9 章；
  - 不关心经济维度的可以略读 GDPVal；
  - METR 章节的曲线（11:48–17:08）是金句密集区，**强烈建议不跳**。

---

*未发现转录不完整段落。*
