# 第 3 章 · 鲁棒验证（Robust Verification）

> 对应视频：Part 3（Robust Verification）
>
> 定位：循环的第 ② 环节。verifier 是瓶颈——本章回答：verifier 怎么造、怎么训练、怎么融合、坑在哪。

## 3.1 为什么"判别正确比生成正确更难"

开场事实：LLM 到 2024–2025 仍然会幻觉、给错误答案。**判别正确性（verdict）比生成正确性（generation）更难**——写答案可以蒙，判答案得真懂。这正是 verifier 训练的核心困难。

起点论文：**Let's Verify Step by Step**（OpenAI, 2023）。它在既有的 **MATH** 数据集上系统比较结果监督与过程监督，而非设计 MATH 数据集；论文发布了 **PRM800K**，其中包含约 80 万个由人工标注的步骤级反馈标签。

- **结果监督（ORM）**：只对最终答案给反馈
- **过程监督（PRM）**：对中间推理步骤给反馈；在该论文的 MATH 评测中表现更好

## 3.2 ORM 训练流程（含工程坑）

**五步流程**：
1. 准备大量问题—正确答案对
2. 给定 prompt，让生成模型生成 N 个候选答案
3. 每个答案与 ground truth 比对 → (answer, 0/1) 标签
4. 用 (prompt, answer, label) 三元组训练 verifier
5. 推理时：verifier 对 N 个候选打分（既做**选择**又做**精排**）

> ⚠️ **工程坑（必记）**：标签只在**最后一个 token** 处给监督信号，前面所有生成步骤只参与 loss 但无直接反馈。所以 ORM 本质是"看完整个回答再说对/错"，不是 step-level。这正是 PRM 的动机。

### 精度天花板（coverage vs precision 张力）

学生追问：为什么 sample 到 400 之后，oracle 选得出来的答案 verifier 却选不出来？

讲师答：**精度（precision）是 verifier 的天花板**。覆盖率（coverage）上去了，但 verifier 可能把两个"看起来都对"的答案一视同仁——真正正确的答案淹没在高分噪声里。这是 verifier 训练最普遍的痛点：
- verifier 给每个候选打分，却分不清"双胞胎级别的相似高分"
- 训练数据里"两个都对/两个都错"的样本越多，这个毛病越重

## 3.3 PRM：过程奖励模型

**机制**：给生成过程的**每个步骤**单独打分，整体分 = 各步分乘积。

### 为什么 ORM 不够
"只看最后一步"太弱：模型可能前面全错最后蒙对（或相反）。过程信号让 verifier 看到"正确的过程长什么样"——"Step-by-step supervision teaches the model what a correct process looks like."

### 反直觉的成本差异
- **ORM 数据可以自动获得**：对 ground truth 比对即可
- **PRM 通常需要人类标注员**：在生成出来的步骤上点"这步对/错"
→ 这就是 PRM 数据贵、稀缺的根本原因。

### 实验结论
- 多数投票在难题上塌方 → ORM + 重复采样提分 → PRM 再拔一截
- **PRM 在域外（OOD）问题上的迁移性比 ORM 强得多**：人类标注的"过程信号"携带了元能力
- 学生问"既然这么好为什么不全用 PRM"——答案：数据成本、数据稀缺；且 ORM/PRM 各有所长，**组合使用往往最优**

### ⚠️ PRM 的失败模式（reward hacking）
模型可能学会**绕开推理直接跳答案**：题目要求"通过计算证明 x=14"，模型直接写答案 + 附几个"看起来相关但其实是噪声"的步骤，PRM 给这些步骤也都"差不多对"的高分。

> 根本缺陷：PRM 与 ORM 同源（同模型的自我评分）形成 reward hacking 循环。这是第 7、9 章（meta-verification）要解决的开放问题之一。

## 3.4 自动化 PRM 标注（Math-Shepherd 风格）

人工标注太贵 → "潜在贡献度（potential）"弱监督，**便宜约 10 倍**：

- **Hard estimate**：如果一道题的所有采样都答错了 → 它的每个步骤都打 0
- **Soft estimate**：用"模型到达某 step 之后能得出正确解的概率"作为该 step 分数

工业界判断："Both work, soft has lower variance but we ended up with hard because it was just simpler."（都有效，soft 方差更小，但 hard 更简单所以实际用了 hard。）

**意义**：自动化 PRM 标注是"self-improvement 可行性"的关键——不需要人类就能给过程打分，循环才能自己转起来（衔接第 6 章 GRPO 用合成数据训练）。

## 3.5 Weaver：弱验证器融合（本章主菜）

**问题**：每个 verifier 都是弱信号怎么办？——PRM 有 reward hacking、ORM 有精度上限、LLM-as-a-Judge 贵又不稳定、单元测试只能覆盖一小部分。融合：只要它们**互相独立、足够多样**，融合结果可以超过任何一个单独 verifier（甚至超过单体的 oracle）。

### 核心哲学
> "Diversity is the prerequisite for fusion."（多样性是融合的前提。）

### 数学框架（理解层面）
- 核心假设：各 verifier 的估计**相互独立**
- 澄清：独立性 ≠ 相关性为零；要求的是 **verifier 不共享系统性偏差**（比如不能都偏袒长答案）
- 在独立性假设下，**"样本 j 正确的概率可写成各 verifier 精度的函数"**：P(correct_j=1) = f(verifier accuracies)
- 用 EM 类迭代方法估计每个 verifier 的精度
- **精度低于阈值的 verifier 直接剔除（filter）**

> 渊源：这套思路来自 Snorkel / Alex Ratner 的早期 weak supervision（弱监督）工作——工业界历史悠久的方法论，不是新发明。

### 效果
MATH / AIME / GPQA 等基准上显著超过单一 verifier 的 oracle。

## 3.6 本章知识链

```
ORM（结果分，自动数据）→ 不够强 → PRM（过程分，人工/自动数据）→ 会 hack
→ 自动化标注（potential）→ 便宜但弱 → Weaver（多弱融合 + 独立性）→ 强且稳
                                    ↑
              下一站：第 6 章 GRPO 直接把 verifier/奖励当 RL 信号用
```

## 本周速记

- ORM 监督只在最后 token → 过程信号是 PRM 的价值
- PRM 两种标注：人工（贵准）/ potential 自动（便宜 10 倍）
- 一个陷阱：reward hacking（跳过推理拿高分）
- 一个融合：多样性 + 独立性 → Weaver 超过单体 oracle
- 一句话："Step-by-step supervision teaches the model what a correct process looks like."

> 必读论文：Let's Verify Step by Step（Lightman 2023）、Math-Shepherd（Wang 2023）、Shrinking the Generation-Verification Gap（Weaver，NeurIPS 2025）。
