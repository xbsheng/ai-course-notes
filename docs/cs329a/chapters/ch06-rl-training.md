# 第 6 章 · 训练时缩放：RL 训练栈（Train Time Scaling / Scaling RL）

> 对应视频：Part 6（Train Time Scaling / Scaling RL）
>
> 定位：循环的第 ④ 环节。前几章都在"推理时想办法"，本章是把推理能力**用 RL 烧进权重**。2024–2025 推理模型开源训练栈的事实标准 = STaR → DeepSeekMath → GRPO → DAPO。

## 6.1 动机：AIME 基准与小模型的反超

**AIME**：高中数学奥赛题，对长链推理有刚性要求，2024 年最难的公开数学 benchmark 之一。

关键数字：GPT-3.5（175B）在 AIME 上只有 ~5–10%；而 **Qwen-32B 用 STaR + GRPO + DAPO 这套训练栈能达到 ~50–60%**。

> 核心反直觉：**训练时缩放做到位，小模型也不输大模型**。

三个核心 idea：
1. 用"模型自己解出来的"做合成数据（self-generated data）
2. 训练时算力增量可替代部分推理时算力
3. 在 SFT 基础上加 RL 可以显著拉开差距

## 6.2 训练时 vs 测试时：什么时候用哪个

o1 的 scaling 曲线（log-log：train compute × pass@1）：**同时增加 train 和 test compute 都能拉高 pass@1，但增长斜率不同**。

选择逻辑（学生问答的核心）：
- **test-time**：当 verifier 好用、且想"即时增强"时
- **train-time**：当你想把能力**永久烧进模型**时
- 两者完全可以叠加

> ⚠️ 重要 caveat：**没有 verifier 的领域（创意写作、主观审美），test-time 无路可走，train-time RL 成了唯一可行路径**——因为不需要即时验证，事后靠人类偏好也能给信号。

经济结构（呼应第 2 章）：预训练算力摊薄所有用户；测试时每次 query 重付 → 工业部署 train-time scaling 更划算。

## 6.3 STaR：Self-Taught Reasoner（自答自训）

### 基础流程（"非常 bare bones"）
1. 给一道题，模型生成 10 个完整回答
2. 留下**与 ground truth 一致**的回答
3. 用 (question, rationale, answer) 三元组直接 fine-tune

> 关键洞察："模型的正确答案已经包含了 reasoning，只是没说出来——把它说出来的过程，就是 fine-tuning 的目标。" 本质 = rejection sampling + SFT 循环。

### Rationalization 扩展：难题怎么办？
生成失败的题：把正确答案当 hint 给模型，让它"看了答案之后解释出 reasoning"。

- **副作用："作弊"**——模型看到答案，rational 的真实性受影响
- **但有用**：这是让模型接触更难题目**唯一经济的方式**；事后解释在多数应用中够用
- **必须质量过滤**：学生问"这会不会学错？"——"会，所以必须过滤"

### 实验结果
- GSM8K 等：纯 SFT 70% → STaR 87%
- 不需要太多人标注
- ⚠️ **难题死循环**：到 plateau 后卡住上不去 → 需要 RL 接棒（→ GRPO/DAPO 的伏笔）
- 工业细节：人类评估 STaR 生成的 rationale 质量"令人满意，但远不如教师手写"
- 局限：小模型天花板低，大模型天花板高；可以做 curriculum 但原论文没做

> 学生好建议："distill 出一份高质量数据，不要用 STaR 的迭代"——这正是 DeepSeekMath 的思路。

## 6.4 DeepSeekMath：数据是前置工程

两步走：
1. **数据**：Common Crawl → 用 1.5B 模型给网页"数学含量"打分 → 留下高分部分 → **OpenWebMath 数据集**
2. **训练**：继续预训练 → DeepSeekMath-Base

> 关键曲线洞察：7B 模型准确率突然拉到 50%+ 的跃升点来自**训练数据 + RFT（拒绝采样微调）**。基础模型不够强，后续 RL 一上来就撞上限——数据质量是 RL 的地基。

## 6.5 GRPO：砍掉 critic 的 PPO（DeepSeek 核心 trick）

### PPO 的标准结构（对比用）
PPO 要一个**critic 模型**（学 value function 当 baseline），显存占半壁，还要同步训练。

### GRPO 的做法
- 对每个 prompt 采样 **N 个回答**（一个 group）
- reward model 给每个回答打分
- **advantage = (reward − mean(group)) / std(group)**——用 group 内相对水平估计优势

**收益**：
- 省掉 critic → **显存需求减半**
- 与 RM 训练目标天然契合："reward models are trained on comparisons anyway, so providing the group baseline is natural"——reward model 本来就在学"哪个更好"，group 内比较正是它擅长的事

### 边界
long-context 任务 GRPO 适用吗？——"适用，但目前经验还在推理任务上。"

## 6.6 DAPO：治熵塌缩的四个 trick（讲师最爱）

**背景问题**：长 reasoning chain 上 RL 的 **entropy collapse**——模型很快锁定单一模式、停止探索，训练崩掉。

**四个工程 trick**：

| # | Trick | 解决什么 |
|---|---|---|
| 1 | **Clip-Higher（非对称 clip）** | 标准 PPO clip 对称；推理任务需要更激进地向上 clip，鼓励探索 |
| 2 | **Dynamic Sampling** | 剔除全对/全错的 group——advantage 全相同，无学习信号 |
| 3 | **Token-level loss** | 整条 sequence 的 loss 归一化到 token 级，避免长回答被稀释 |
| 4 | **Reward shaping** | 把"结尾带 Answer:" 等格式规范加进奖励 |

> "Clipping needs to be asymmetric for reasoning tasks."——DAPO 的核心工程洞察。这是 2025 年推理模型 RL 训练的事实最佳实践。

## 6.7 完整训练栈串联（必记流水线）

```
原始语料
   ↓ 1.5B 打分过滤（DeepSeekMath）→ 高质量数学语料
   ↓ 继续预训练 → 强 Base 模型
   ↓ STaR 拒绝采样 + rationalization → 高质量 reasoning 数据
   ↓ SFT（学格式与推理习惯）
   ↓ GRPO + DAPO（RL 把推理能力烧进权重；trick 治熵塌缩）
   → 推理模型（如 Qwen-32B，AIME 50–60%）
```

## 本章速记

- STaR = 自答自训 + 答案当 hint（rationalization）；plateau 后要 RL
- GRPO = advantage=(r−mean)/std，砍 critic 省一半显存
- DAPO 四件套 = 非对称 clip / 动态采样 / token 级 loss / 格式 shaping
- 一判断：test-time 即时用，train-time 永久烧
- 一句话："If you allow the model to train on its own correct outputs by filtering cleverly, you can boost performance."

> 必读论文：STaR（Zelikman 2022）、DeepSeekMath（2024）、DAPO（2025）。
