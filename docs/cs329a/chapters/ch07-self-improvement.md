# 第 7 章 · 规模化的自我改进：代码与深度研究 Agent

> 对应视频：Part 7（Self-Improvement & Deep Research Agents）
>
> 定位：循环 ①②③ 的系统化放大。前半段 AlphaCode：万级采样 + 过滤挑答案；后半段 Deep Research：推理与检索成环。本课是"agent 从被动回答到主动研究"的转折。

## 7.1 背景：两大 test-time scaling 场景

搜索引擎选 LLM 主要看 **test-time scaling**——答的次数越多，分越高。两类代表场景：
1. **Code generation**：AlphaCode / AlphaCode 2 这条线
2. **Research-style search**：Deep Research agents 这条线

历史定位：AlphaCode 2022 年推出时 **Codeforces 排名前 54%**——"model can do more than just autocomplete"，代码生成不再只是补全。

## 7.2 AlphaCode：在 1,000,000 个候选中挑出对的

### 规模
每道题生成 **1M 候选代码**（500k Python + 500k C++）——"1 million is a large number, but that's the only way to get true diversity for a competitive coding problem."

### 四层过滤管线（核心贡献不是模型，是"如何在工业提交预算下挑答案"）
| 层 | 机制 | 作用 |
|---|---|---|
| ① Pre-filter | 程序结构合法性检查 | 直接砍掉一半 |
| ② Clustering | embedding 把语义等价的解归组 | 大量重复解聚成一簇 |
| ③ Test generation | 独立模型**预测测试输入** | hacky 但大幅提高 cluster 纯度 |
| ④ Scoring | Codeforces 只允许提交 10 个 → 最后"10 选 1" | 适配比赛现实约束 |

### 关键指标：pass@k vs 10@1k
- **pass@k**：允许提交 k 个解时整体通过率，随 k 指数级上升
- **10@1k**：1M 候选中只允许提交 10 个的通过率——**比赛现实**，比 pass@k 更能反映"有限预算能拿多高"

### 数据与结论
- 41B + clustering vs 9B + clustering：模型大 5 倍 + clustering 滤噪，solve rate 显著上升
- **改进 scoring model 比单纯堆 GPU 更划算**（→ 直接引出 AlphaCode 2）
- 学生问"更多算力能解决一切吗" → "log-linear 趋势总会被 boundary 打断"（plateau 必然存在）

## 7.3 AlphaCode 2：更好基线 + 学习型 scorer

### 三大改进
1. **更强基础模型**（Gemini-Pro 级）
2. **按难度 fine-tune 一系列模型**（不同难度用不同 expert）
3. **learned scoring model**：直接训练 correctness predictor，替代 AlphaCode 基于 clustering 的 heuristic

### 关键结果
- **同等 1× submit budget 下：43% vs AlphaCode 的 25%（+70% 提升）**
- 提升归因：基础模型 + scoring model 双升级
- 数据集：CodeContests V2（比 V1 更难更干净）

### 工业痛点（金句）
> "**95% 的采样算力浪费在 buggy 输出上**"——把 model-based reranker / scorer 的研究前景凸显出来。scoring model 比堆算力更省钱。

### 把解码智慧烧进模型（蒸馏思路）
怎么让单次 generation 就强？
- 思路一：用 AlphaCode 2 式大规模采样产出 (problem, solution) 对，SFT/RL 蒸馏到小模型
- 思路二：训练时让模型输出多 plan、合并答案（= 第 5 章 SPRINT 思路）
- 学生追问"把 decode trace 当训练数据？"——**这正是 STaR 的精髓**：AlphaCode 的输出轨迹当 SFT 语料，规模和质量都很可观

## 7.4 深度研究型 Agent 的标准结构

### 双层循环（必记模板）
**reasoning → retrieval → reasoning**：模型每生成一段推理，遇到不确定的概念就触发一次检索；检索到的文档回到推理链继续推。

课程原例（化学题"碳氢化合物 C-H 输出"）：先 query 知识库拿化合物结构 → 结果带回 context → 基于它继续推理。

> OpenAI Deep Research、Perplexity Pro、Claude Research 都遵循这个模板。

### Agentic RAG vs 朴素 RAG（重要区分）
| | 机制 | 问题 |
|---|---|---|
| 朴素 RAG | 每次 query 取一篇文章塞给模型 | 噪音大、token 浪费 |
| **Agentic RAG** | 多步推理中**主动多次检索**，每次 query 对应子问题的具体 chunk | 同上但按需查询 |

### 文档级分析
拿到 doc 先让模型**抽取相关段落**再插入 prompt——避免"大量 token 灌进去模型读不进去"。

### memory vs context（关键概念）
- **memory 是跨 query 的**（长期，可复用）
- **context 是单 query 的**（短期，用完即弃）
→ 这是与第 8 章 long-horizon 评估的连接点，也是第 9 章"持续学习"的方向。

## 7.5 本章与"自我改进"的关系

```
AlphaCode 线：大规模采样 + scorer = 测试时缩放的力量
Deep Research 线：主动检索 + 推理成环 = agent 由被动到主动
两条线的交汇：把 decode trace / 检索轨迹当训练数据（STaR 思想）
            = agent 在运行中产生的数据反哺模型 —— 自我改进的燃料
```

## 本章速记

- AlphaCode：1M 采样 → pre-filter → clustering → test-gen → 10 选 1
- 指标：10@1k（预算受限的现实评估）；43% vs 25%（AlphaCode 2 vs 1）
- 95% 采样浪费 → scorer/reranker 价值
- Deep Research = reasoning→retrieval→reasoning 双层循环
- memory 跨 query，context 单 query

> 必读论文：AlphaCode（2022）、AlphaCode 2 技术报告（2023）、Search-o1（2025）。
