# CS329A 课程笔记 · 总览与学习路径

> 基于 Stanford CS329A（2025 Fall，Aakanksha Chowdhery & Azalia Mirhoseini）9 集官方视频整理。
> 本页是导航枢纽：课程主线 + 各章详细笔记入口。**学习请按章节顺序展开**。
> 本目录是按知识结构重写并持续维护的章节笔记；如需按视频时间线查阅，请使用侧边栏中的「视频导读」。

## 如何使用这套笔记

1. **先读本页**：建立课程主线心智模型（自改进循环 + 三条法则 + 训练三阶段）
2. **按章精读**：第 2 → 9 章递进——先有算力（验证的前提），再验证、反馈、规划、训练、规模化、评估，最后开放问题
3. **用附录复习**：论文地图当参考文献，概念速查卡当复习卡片
4. **配合视频**：每章标注了对应视频集与论文，边看边对照

## 各章导航

| 章                                                                 | 主题                                              | 核心问题                    | 对应视频 |
| ------------------------------------------------------------------ | ------------------------------------------------- | --------------------------- | -------- |
| [第 1 章 · 课程主线与核心框架](/cs329a/chapters/ch01-core-loop)    | 自改进循环、缩放拐点、训练三阶段                  | 课程到底在讲什么？          | Part 1   |
| [第 2 章 · 测试时缩放](/cs329a/chapters/ch02-test-time-compute)    | 无限猴子、长尾分布、verifier 三形态               | 为什么要采样？怎么挑？      | Part 2   |
| [第 3 章 · 鲁棒验证](/cs329a/chapters/ch03-verification)           | ORM、PRM、自动化标注、Weaver 融合                 | verifier 怎么造？坑在哪？   | Part 3   |
| [第 4 章 · 外部反馈](/cs329a/chapters/ch04-feedback)               | ReAct、RLEF、Constitutional AI                    | 代码/工具/AI 怎么当老师？   | Part 4   |
| [第 5 章 · 规划与多步推理](/cs329a/chapters/ch05-planning)         | 树搜索、SPRINT 并行、SWiRL 多步 RL                | 长任务怎么拆、怎么学？      | Part 5   |
| [第 6 章 · 训练时缩放/RL 栈](/cs329a/chapters/ch06-rl-training)    | STaR、DeepSeekMath、GRPO、DAPO                    | 怎么用 RL 把能力烧进权重？  | Part 6   |
| [第 7 章 · 规模化自我改进](/cs329a/chapters/ch07-self-improvement) | AlphaCode 系列、Deep Research agents              | 万级采样 + 主动检索怎么做？ | Part 7   |
| [第 8 章 · 评估与长时程任务](/cs329a/chapters/ch08-evaluation)     | METR、GDPVal、DeepScholar-Bench                   | agent 能干什么、能干多久？  | Part 8   |
| [第 9 章 · 未来研究方向](/cs329a/chapters/ch09-future)             | 六个开放方向：多 agent 数据、meta-verification 等 | 领域还卡在哪？              | Part 9   |
| [附录 · 论文地图与速查卡](/cs329a/chapters/appendix)               | 21 篇论文 + 核心概念速查 + 三遍复习法             | 查论文、背概念、复习        | 全课     |

---

## 课程主线

### 灵魂定义

> **"Self-improving AI agents can direct their own processes toward a goal."**
> （自改进智能体能把自己的过程导向一个目标。）

三个关键词：self-improving（能自变强）、direct their own processes（自主拆解任务/选动作/自评/回溯）、toward a goal（服务于目标而非生成文本）。

### 时代背景：缩放法则走到拐点

缩放三轴（参数 × 数据 × 算力）每翻一倍损失下降——这是过去 7 年所有突破的物理基础。但**这条曲线接近饱和拐点**，课程回答"下一个性能轴心在哪"：两条新缩放轴——**测试时缩放**（推理阶段多采样多验证）与**训练时缩放**（RL 把能力烧进权重）。

### 训练三阶段（后训练"三站路"）

预训练（学会统计世界）→ SFT（学会怎么回答问题）→ RLHF（推向既正确又无害）。讲师："对齐是大问题，我们还没真正掌握它"——所有 agent 优化都建立在 alignment 之上。

### 核心循环与三条法则

```
 ① 生成（采样 N 个答案/轨迹）→ ② 验证（verifier）→ ③ 反馈（代码/人/AI）→ ④ 训练（GRPO/DAPO）→ 更强模型
                                                         ↺ 循环自增强
                                   ⑤ 评估（METR/GDPVal）监控这个循环
```

**法则一：Verifier 是瓶颈**——可靠的验证器能让搜索空间自然打开；没有 verifier 的领域（创意写作）人类反馈仍是金子。

**法则二：算力分配有最优解**——预训练算力摊薄所有用户、测试时算力每次重付 → 易题给训练预算，难题给采样预算。

**法则三：多样性是自改进的前提**——单模型自我迭代会塌缩成自我复读（→ 第 9 章多 agent 方案）。

### 推理模型能力清单

任务分解 · 自我评估 · 回溯 · 并行试错。关键观察："Models like their own traces"——模型偏爱自己的轨迹，这是自我进化循环的燃料（第 7、9 章展开）。

### 智能体编排四模式

Chaining（链式）· Routing（路由）· Parallelization（并行）· Orchestrator-Workers（中心调度）——工程教训：verifier 决定编排层能扩多大。

---

## 学习方法建议

- **想快速抓主干**：第 1 章 + 每章末尾「速记」+ 附录 B 概念卡
- **要做工程/复现**：第 6 章（RL 栈）+ 第 7 章（AlphaCode/scorer）+ 第 8 章（评估），对照论文原文
- **要选题/创业**：第 9 章六个方向，结合附录论文地图做文献调研
- **视频对照**：每章顶部标注了对应 Part，录像播放列表见[课程主页](/cs329a/)
