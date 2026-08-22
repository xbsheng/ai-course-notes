# 附录 · 论文地图与概念速查卡

> 全课 21 篇核心论文 + 15 个核心概念的速查清单。学习时当索引用，复习时当卡片用。

---

## A. 论文地图（按模块）

### 测试时缩放
| 论文 | 一句话 |
|---|---|
| [Large Language Monkeys: Scaling Inference Compute with Repeated Sampling](https://arxiv.org/abs/2407.21787)（Brown 2024） | 重复采样 + 验证即测试时缩放，SWE-bench 对数线性增长 |
| [Archon: Architecture Search Framework for Inference-Time Techniques](https://www.arxiv.org/abs/2409.15254)（Saad-Falcon 2024） | 推理技术组合搜索 |
| [Scaling LLM Test-Time Compute Optimally](https://arxiv.org/abs/2408.03314)（Snell 2024） | compute-optimal frontier：难题用推理预算 |
| [How Do Large Language Monkeys Get Their Power (Laws)?](https://arxiv.org/abs/2502.17578) | 采样次数与收益的"定律"化 |

### 验证
| 论文 | 一句话 |
|---|---|
| [Training Verifiers to Solve Math Word Problems](https://arxiv.org/abs/2110.14168)（Cobbe 2021） | 数据/验证器思想源头 |
| [Let's Verify Step by Step](https://arxiv.org/abs/2305.20050)（Lightman 2023） | 高质量数据集 + verdict-prediction verifier |
| [Math-Shepherd](https://arxiv.org/abs/2312.08935)（Wang 2023） | 自动化 PRM 标注（potential 弱监督，便宜 10 倍） |
| [Shrinking the Generation-Verification Gap with Weak Verifiers](https://arxiv.org/abs/2506.18203) | 弱验证器融合（Weaver 思想） |

### 反馈
| 论文 | 一句话 |
|---|---|
| [ReAct](https://arxiv.org/abs/2210.03629)（Yao 2022） | 推理-行动-观察交织 + 显式动作空间 |
| [Constitutional AI](https://arxiv.org/abs/2212.08073)（Bai 2022） | 原则集 + AI 自对比偏好训练 reward model |
| [RLEF](https://arxiv.org/abs/2410.02089) | 代码执行 pass/fail 作 RL 奖励（public/private 测试隔离） |

### 规划与推理
| 论文 | 一句话 |
|---|---|
| [LATS](https://arxiv.org/abs/2310.04406)（Zhou 2023） | 树搜索统一推理/行动/规划，UCT + self-reflection |
| [SPRINT](https://arxiv.org/abs/2506.05745)（NeurIPS 2025） | 并行思考、DAG trace、token 减半、准确率反升 |
| [SWiRL](https://arxiv.org/abs/2504.04736)（COLM 2025） | 多步工具调用的 step-level RL，合成 step 奖励 |

### 训练时缩放（RL 栈）
| 论文 | 一句话 |
|---|---|
| [STaR](https://arxiv.org/pdf/2203.14465)（Zelikman 2022） | 自答自训 + rationalization（答案当 hint 倒推过程） |
| [DeepSeekMath](https://arxiv.org/abs/2402.03300) | 1.5B 打分过滤网页 → OpenWebMath；数据是 RL 地基 |
| [DAPO](https://arxiv.org/abs/2503.14476) | 非对称 clip + 动态采样 + token 级 loss 治熵塌缩 |
| [ADaPT](https://arxiv.org/abs/2311.05772)（Prasad 2024） | 按需分解规划 |
| [Wider or Deeper](https://arxiv.org/abs/2503.04412) | 自适应分支树搜索：宽度 vs 深度 |

### 代码与 Agent 系统
| 论文 | 一句话 |
|---|---|
| [AlphaCode](https://arxiv.org/pdf/2203.07814)（2022） | 1M 采样 + 4 层过滤，Codeforces 前 54% |
| [AlphaCode 2 技术报告](https://storage.googleapis.com/deepmind-media/AlphaCode2/AlphaCode2_Tech_Report.pdf)（2023） | 更强基线 + learned scorer，1× 预算 +70% |
| [CodeMonkeys](https://arxiv.org/abs/2501.14723)（2025） | 测试时算力规模化做软件工程任务 |
| [Search-o1](https://arxiv.org/pdf/2501.05366) | Agentic 检索增强推理模型 |

### 记忆
| 论文 | 一句话 |
|---|---|
| [MemGPT](https://arxiv.org/abs/2310.08560)（Packer 2023） | LLM 操作系统式分层记忆（memory vs context） |
| [Cartridges](https://arxiv.org/abs/2506.06266) | 长期上下文的自学习紧凑表示 |
| [CacheBlend](http://arxiv.org/abs/2405.16444) | RAG 的 KV 缓存融合加速 |

### 评估
| 论文/报告 | 一句话 |
|---|---|
| [Measuring AI Ability to Complete Long Tasks](https://arxiv.org/abs/2503.14499)（METR 2025） | 时间视野 7 个月翻倍；80% 成功率上限 ÷10 |
| [GDPVal](https://arxiv.org/abs/2510.04374)（2025） | 真实经济任务专家评判；89% well-specified |
| [DeepScholar-Bench](https://arxiv.org/abs/2508.20033)（2025） | 深研 agent 的 synthesis / retrieval / verifiability 三轴 |

---

## B. 概念速查卡

| 概念 | 一句话定义 |
|---|---|
| Test-time scaling | 推理阶段多采样 + 验证换能力（算力每次 query 重付） |
| Train-time scaling | 用 RL 把推理能力烧进权重（算力一次性摊薄） |
| 无限猴子 | 对同一题采样 N 次、verifier 挑最好的思想实验 |
| 长尾分布 | 题目难度 p 分布长尾 → 采样应难度自适应 |
| compute-optimal | 易题给训练预算、难题给采样预算的最优分配 |
| ORM | 给最终答案打分的验证器（只有最后 token 有监督） |
| PRM | 给推理中间步骤打分的验证器（OOD 迁移好，数据贵） |
| potential 标注 | 用"该步后到达正确解的概率"自动标注 PRM（hard/soft） |
| Weaver 融合 | 多个弱 verifier（独立 + 多样）融合超过单体 oracle |
| reward hacking | 模型学会"跳过推理拿高分"的验证器漏洞 |
| ReAct | 思考-行动-观察交织的显式动作空间循环 |
| RLEF | 代码执行 pass/fail 当 reward 的 RL（无需人类/judge） |
| RLAIF | 用 AI 生成偏好（原则集对比）训练 reward model |
| GRPO | advantage=(r−mean)/std，group 均值作 baseline，砍 critic |
| Clip-Higher | 非对称 PPO clip（向上更激进），治长链熵塌缩 |
| Rationalization | 给正确答案当 hint 让模型倒推推理过程 |
| UCT | 访问次数 N + 回报 V 平衡 explore/exploit 的树搜索选择 |
| 10@1k | 预算受限：1M 候选中提交 10 个的通过率 |
| Agentic RAG | 推理链中主动多次检索子问题（vs 一次性取文） |
| well-specified | 任务定义清楚、无外部暗知识（模型能匹敌专家的区域） |
| Meta-verification | 用 meta-reviewer 审视 verifier 的评分（50%→90%） |
| diversity collapse | 单模型自迭代生成的同质化塌缩（→ 多 agent 方案） |
| accuracy per joule | 设备侧模型的单位能耗任务准确率指标 |
| synthetic data flywheel | 模型产出数据 → 训练 → 更强 → 产出更好数据的数据飞轮 |

---

## C. 复习路线（三遍学习法）

1. **第一遍（框架）**：读第 1 章 + 每章速记 + 本附录 B → 建立术语地图
2. **第二遍（机制）**：按序精读第 2–9 章，对照论文地图把每章的主线论文读一遍摘要
3. **第三遍（输出）**：合上笔记，画一遍"自改进循环"图 + 默写每章 3 个关键数字（如 1−(1−p)^N · 7 个月翻倍 · 43% vs 25%），卡住的地方回看对应章
