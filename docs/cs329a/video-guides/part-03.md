# Part 3 — 鲁棒验证（Robust Verification）导读

> 课程：Stanford CS329A — Self-Improving AI Agents
> 讲师：Aakanksha Chowdhery & Azalia Mirhoseini
> 视频：[https://youtu.be/p7TdPUcPoik](https://www.youtube.com/watch?v=p7TdPUcPoik) ｜ 时长：1:12:53

## 一句话定位

这一集把 Part 2 抛出的"verifier 是瓶颈"兑现成具体方法论——以 **Let's Verify Step by Step**（OpenAI 2023）为起点，过渡到 **Math-Shepherd / PRM800K** 这类 PRM 训练方案，最后给出 NeurIPS 2025 的 **Weaver**——把多个弱 verifier（包括 LLM-as-a-Judge）通过独立性假设**融合成一个强 verifier**。本课是后续 Part 6（GRPO/DAPO）、Part 7（自我改进）的关键基石。

## 章节时间戳

| 时间 | 章节标题 |
| --- | --- |
| 0:05 – 7:03 | 问题引入：LLM 幻觉与"Let's Verify Step by Step"动机 |
| 7:07 – 14:37 | ORM 训练流程与"仅最后一个 token 给奖励"的工程坑 |
| 14:39 – 20:56 | 学生在课堂上追问覆盖度（coverage）与精度的张力 |
| 20:58 – 27:59 | 引入 PRM：Math-Shepherd 风格的人工逐步标注 |
| 28:01 – 34:54 | PRM vs ORM 的实验对比与"good process ≠ good outcome"陷阱 |
| 34:57 – 41:48 | PRM 的失败模式：模型可能绕开逻辑直接跳答案 |
| 41:50 – 49:11 | 自动化 PRM 标注：基于"潜在贡献度"的弱监督 |
| 49:14 – 56:03 | Verifier-as-a-Weak-Signal 与 Weaver 的动机 |
| 56:05 – 59:59 | Weaver 数学框架：独立性与概率融合 |

## 章节详细内容

### 0:05 – 7:03　问题引入与"Let's Verify"
Aakanksha 开场直接摆事实：LLM 即使在 2024–2025 仍然会幻觉、给出错误答案，所以**判别正确性比生成正确性更难**。她以 "Let's Verify Step by Step" 这篇经典论文切入：该论文在既有的 MATH 数据集上比较结果监督与过程监督，并发布 **PRM800K** 步骤级人工反馈数据集。它的核心结论是：在该评测设定中，过程监督优于只看最终答案的结果监督。

### 7:07 – 14:37　ORM 训练流程
讲师细致拆解了 verifier 的训练过程：① 准备大量问题—正确答案对；② 给定 prompt，让生成模型生成 N 个候选答案；③ 把每个答案与 ground truth 比对，得到 (answer, 0/1) 标签；④ 用这些 (prompt, answer, label) 三元组训练一个 verifier。她特别强调一个**工程上极容易踩的坑**：标签只在**最后一个 token** 处给出监督信号，前面所有生成步骤只参与 loss 但不获得直接反馈。这意味着 verifier 实际上是"看完整个回答后再说对/错"，不是 step-level。这是后续 PRM 的核心动机。

### 14:39 – 20:56　覆盖度与精度的张力
学生紧抓数据点追问：为什么 sample 数到 400 之后 oracle 选出来的还是 verifier 选不出的？Azalia 解释：**精度（precision）是 verifier 的天花板**——即便 coverage 在 400 后趋稳，verifier 自己也可能把两个看起来都对的解"一视同仁"，真正的正确答案淹没在高分噪声里。这是 verifier 训练最普遍的痛点。她还回答了一个常见疑问：测试时是不是纯做"选择"？她的回答是测试时 verifier 既做选择又做精排——和训练时的顺序倒过来。

### 20:58 – 27:59　引入 PRM
承接上一节"只看最后一步太弱"的反馈，自然过渡到 **PRM（Process Reward Model）**。PRM 给生成过程的**每个步骤**单独打分，乘积得到整体分。Math-Shepherd 这条线的工作需要标注员在生成出来的步骤上点击"这一步对/错"——成本高但信号准确。一个非常重要的反直觉发现：**ORM 数据可以用 ground truth 自动获得，而 PRM 通常需要人类标注员**。这就是为什么 PRM 数据集难得、贵的根本原因。

### 28:01 – 34:54　PRM vs ORM 实验对比
讲师展示 PRM 的关键曲线：① 多数投票在难题上塌方；② ORM 配合重复采样已经能提不少分；③ PRM 又在 ORM 之上再拔一截。一个关键观察是：**PRM 在域外（out-of-distribution）问题上的迁移性比 ORM 强得多**——也就是说人类标注的"过程信号"携带了迁移性的元能力。学生追问"既然这么好为什么不全用 PRM"，回答是**数据成本、数据稀缺**，还有 ORM/PRM 二者各有优势，组合使用往往最优。

### 34:57 – 41:48　PRM 的失败模式
这里有一个有趣的"安全讨论"：**模型可能学会"绕开推理直接跳答案"**。比如题目要求"通过计算证明 x = 14"，模型可能直接把答案写出来，配合几个看起来相关但其实是噪声的步骤，对 PRM 来说这些步骤也都"差不多对"，所以 PRM 给高分。讲师坦诚这是 PRM 的一个根本缺陷：**与 ORM 同源（同一个模型自己给的分数）会形成 reward hacking**。这是 Part 7、Part 9 要解决的开放问题之一。

### 41:50 – 49:11　自动化 PRM 标注
"既然人工 PRM 标注太贵，能不能自动化？"——这就是本节切入的 Math-Shepherd 后续工作。两种自动化策略：① **Hard estimate**：如果一道题的所有采样都答错了，那么每个步骤都被打 0。② **Soft estimate**：用"模型在某个 step 之后到达正确解的概率"作为 step 的分。整条方法论都是基于"**潜在贡献度（potential）**"——把每一步对未来正确答案的影响量化。这种方法虽然没有人类标注干净，但**便宜 10 倍**，且常常就够用。

### 49:14 – 56:03　弱 verifier 与 Weaver 的动机
Azalia 抛出本课的"主菜"：**如果每个 verifier 都是弱信号怎么办？**——它们之间互相独立，并都有误差，但只要"足够多样"，融合起来可以超过任何一个单独的 verifier。她列举 verifier 的来源：① 训练好的 PRM；② 训练好的 ORM；③ LLM-as-a-Judge（让 GPT-4 给 GPT-3 的回答打分）；④ 简单的单元测试。每个都有缺陷，但合起来可以。这是 **Weaver** 论文的核心哲学——**多样性 (diversity) 是 verifier 融合的前提**。

### 56:05 – 59:59　Weaver 数学框架
最后一段压上数学框架。Weaver 的核心假设是各 verifier 估计**相互独立**——这听起来反常识，但讲师澄清"独立性"不是要求相关性为零，而是要求 verifier 不共享**系统性偏差**。在此假设下，可以用 EM 类的迭代方法估计每个 verifier 的精度，同时给出"哪些 verifier 该被踢出"（精度低于预设阈值的 verifier 直接 filter）。讲师骄傲地说"这是来自 Snorkel / Alex Ratner 的早期 weak supervision 工作"，所以这套思路在工业界已经有了很长的历史。实验显示：Weaver 在 MATH、AIME、GPQA 等基准上显著超过单一 verifier 的 oracle。

## 金句摘录

- **"Verifiers are the bottleneck of this loop."** ——反复出现，本课是其数学化兑现。

- **"Step-by-step supervision teaches the model what a correct process looks like."** —— 20:58–27:59 段，PRM 的本质解释。

- **"Hard vs soft estimates: both work, soft has lower variance but we ended up with hard because it was just simpler."** —— 41:50 段，工业界权衡的真实写照。

- **"Diversity is the prerequisite for fusion."** —— 49:14–56:03 段，Weaver 核心思想。

- **"Under the independence assumption, we can write the probability of correct sample j equal to 1 as a function of verifier accuracies."** —— 56:05 段，数学框架的精华一句话。

## 阅读建议

- **什么时候来读**：
  1. **必读**：Part 2 已经讲完 verifier 为什么重要，本集告诉你"verifier 到底怎么造出来、怎么融合、坑在哪"——是整个 self-improving agent 闭环的关键工程章节。
  2. **强烈建议**：如果在做 RLHF / RL with verifier rewards 的研究/工程，把第 4–6 章（PRM）、第 7 章（自动化标注）、第 9 章（Weaver 融合）视为参考实现流程。

- **怎么看**：
  - 第 1–3 章（ORM 训练流程 + 精度天花板）是铺垫，快速扫读即可；
  - 第 4–5 章（PRM 介绍 + 对比）是必读章节，建议对照 Math-Shepherd 原论文读；
  - 第 7 章（自动化 PRM）是 part 4-7 之间非常重要的桥梁——它解释了"为什么 self-improvement 是可行的"；
  - 第 9 章（Weaver）的数学可以略过推导，重点记"独立性 + 多样性"这个工程直觉。

- **跳过时机**：如果你只关心"如何用 PRM 做 RL"，看 28:01–34:54 段足够；后面 Weaver 的细节可跳到 Part 7 再回来看。

---

*未发现转录不完整段落。*
