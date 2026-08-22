# 第 2 章 · 测试时缩放（Test-Time Compute Scaling）

> 对应视频：Part 2（Test-Time Compute Scaling）
>
> 定位：循环的第 ①② 环节。回答三个问题：为什么要采样？采样多少？怎么挑最好的？

## 2.1 从无限猴子到 N 次采样

**思想实验**：猴子随机敲键盘，时间够久就能打出莎士比亚。落到 LLM 上——**让模型对同一道题生成 N 次，再用验证器从 N 个答案里挑最好的**。模型隐式扮演"猴子"，verifier 扮演"人类编辑"。

- 实验锚点（SWE-bench）：N 从 1 拉到 1000，能解出的题目数量呈对数线性增长——而这些题，同款模型单次回答本来解不出
- 工业锚点：DeepSeek R1 采样 10 次就开始超过单次生成的 GPT-4o
- 讲师原文："You can make models like Llama 3 8B or 70B compete with single-attempt bigger ones, just by sampling many times and selecting the correct one."

## 2.2 概率基础：为什么重复采样有效（必须掌握）

单次答对概率为 p，则 N 次独立采样中至少一次答对：

$$P(\text{at least one correct}) = 1 - (1-p)^N$$

其中 **P = N 次采样中至少一次答对**的概率。

- p 越大，收益越早显现；p 越小，需要 N 指数级增长
- 这也说明：**如果 p=0（模型完全不会），采样再多也没用**——采样放大的是已有的能力，不是创造能力

### 反直觉发现：长尾分布

经验上不同题目的 p 差别极大，呈**长尾分布**：

- 简单题：p ≈ 1 → 重复采样零收益（浪费）
- 中等题：p 中等 → 少数几次采样就有大收益
- 难题：p 极低 → 必须堆大量样本才有戏

**推论**：统一给所有题加同样的采样数是浪费的，应当**按难度自适应采样**（哪些题难、分多少采样预算——这是课程反复出现的开放问题，Part 1 学生也问了）。

> 关键术语：正是因为长尾存在，才需要画"准确率 × 采样数"的曲线来 justify scaling——"Empirically, we saw that this long tail exists… we need this curve to justify scaling."

## 2.3 验证器三形态：从投票到过程打分

| 形态                  | 机制                         | 强度                 | 局限                                 |
| --------------------- | ---------------------------- | -------------------- | ------------------------------------ |
| **Majority Voting**   | N 个答案取出现最多的         | 易题好使             | 难题正确答案出现频率低，投票近乎失效 |
| **ORM**（Outcome RM） | 训练打分器给每个完整答案打分 | 比投票鲁棒           | 只看结果不看过程，仍有精度上限       |
| **PRM**（Process RM） | 给生成过程的中间步骤打分     | 难题关键，OOD 迁移好 | 数据贵（常需人工标注），详见第 3 章  |

实验排序（难题上）：Majority 与 Oracle（上帝视角完美选择）差距巨大 → ORM 仍不够 → **PRM 才是关键**。

## 2.4 并行 vs 顺序：两种测试时缩放

**并行缩放（parallel）**：独立生成 N 个完整答案再挑（Best-of-N）。
**顺序缩放（sequential）**：边生成边挑选——思维链的每一步用 PRM 给候选步骤打分，只保留 top-k，再继续展开。这就是一种 **轻量级 MCTS（蒙特卡洛树搜索）**，把 Best-of-N 从"句子级"推进到"分步级"。

课堂澄清：PRM **按 step 打分，不是按 token**；step 的边界是人类标注时约定的（→ 第 3 章详细展开）。

## 2.5 算力分配经济学：compute-optimal frontier（全课最值得引用的图）

- 横轴：总推理算力；纵轴：准确率；多条曲线 = 不同的预算分配策略
- **核心结论：对易题应把预算留给训练（基本功练好）；对难题应把预算留给测试时（针对性突破）**
- 也就是第 1 章法则二的形式化：预训练算力摊薄到所有用户，测试时算力每次 query 重付

> 讲师原话："Pre-training compute is spent once and amortized across all users… test-time compute is repeated for every query, so it's harder to make feasible at scale."——解释了为什么 2024 年不是所有玩家都上这条路（成本结构不同）。

## 2.6 工程边界：采样收益会饱和

- N 超过 ~1,200 后收益开始饱和 → 现实部署不会无限堆 N
- 有学生问"10000 次不是天文成本吗" → 答案是**测试时算力取代的是部分训练时算力**，是权衡不是免费午餐；对没有好 verifier 的领域（创意写作、主观审美），这条路仍然难走

## 2.7 iTec / Archon：把推理也做成"可堆叠的层"

一个元层级框架——**inference-time architecture**：

- **两层结构**：底层并行采样多个 LLM 的答案；上层用一个评审模型（critic）排序并融合
- **类比深度学习**："just like deep learning adds layers… these stacked layers become more and more accurate"——推理阶段也可以层层堆叠，每多一层准确率稳步上升，是"agent of agents"
- **工程细节**：用 Bayesian optimization 自动搜索每层用什么模型、采多少样本；消融显示仅 10 个模型的融合层就逼近或超过 oracle
- **结论**：把 inference-time 多层堆叠，效果可接近 test-time scaling 极限，但成本远低于"扩大基础模型"

## 2.8 课堂开放题（Part 2 现场提问）

1. 难度自适应采样怎么实现？（长尾分布的直接推论）
2. 没有 verifier 时怎么办？——投射：把"验证"拆成 verifier 自己能打分的子任务
3. 多个 verifier 能否互相纠错？（→ 第 3 章 Weaver）
4. "SWE-bench Verified 的数字靠谱吗？"——讲师坦诚手动抽查过，**可能偏高约 8 个百分点**。基准污染的常态怀疑，工业界要记住

## 本章速记

- 公式：1 − (1−p)^N
- 三形态：投票 < ORM < PRM（难题序列）
- 一分配：易题训练预算，难题采样预算
- 两模式：并行 Best-of-N / 顺序 step-level 搜索
- 一数字：采样 ~1200 后饱和

> 前置知识：MCTS/UCT（第 5 章会用到）；PRM 细节（→ 第 3 章）。
