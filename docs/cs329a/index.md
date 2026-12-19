# Stanford CS329A · Self-Improving AI Agents

> 2025 秋季学期 · Stanford 研究生课程
> 官方主页：https://cs329a.stanford.edu
>
> 官方视频（YouTube 播放列表）：https://www.youtube.com/playlist?list=PLangBM27OtEA

## 课程简介

本课程涵盖能够通过与自身和环境交互而持续自我改进的 AI Agent 的最新技术与应用。
先讲 LLM 的自我改进技术（Constitutional AI、verifier、test-time compute scaling、
search + LLM、RL 训练时扩展），再讲工具调用、代码、记忆、多模态交互的增强，
然后是多步推理与规划、以及 Agent 评测框架的构建。
学生需阅读每讲论文、完成 3 次作业，并做一项原创研究项目。

## 师资

| 角色       | 姓名                                                          |
| ---------- | ------------------------------------------------------------- |
| Instructor | Aakanksha Chowdhery                                           |
| Instructor | Azalia Mirhoseini                                             |
| CA         | Chelsea Zou、Shree Reddy、Kaien Yang、Adrian Gamarra Lafuente |

## 日程表

每周一/五 16:30–17:50 PT，Skilling Auditorium。

| #     | 日期         | 主题                                                                                         | 论文阅读                                                                                                                                                                                                                                     |
| ----- | ------------ | -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | Sep 22       | Course Overview                                                                              | —                                                                                                                                                                                                                                            |
| 2     | Sep 26       | Test-time Compute Scaling                                                                    | [Large Language Monkeys](https://arxiv.org/abs/2407.21787)、[Archon](https://www.arxiv.org/abs/2409.15254)、[Scaling LLM Test-Time Compute](https://arxiv.org/abs/2408.03314)、[LLM Monkeys Laws](https://arxiv.org/abs/2502.17578)          |
| 3     | Sep 29       | Robust Verification                                                                          | [Shrinking Gen-Verification Gap](https://arxiv.org/abs/2506.18203)、[Training Verifiers](https://arxiv.org/abs/2110.14168)、[Let's Verify Step by Step](https://arxiv.org/abs/2305.20050)、[Math-Shepherd](https://arxiv.org/abs/2312.08935) |
| 4     | Oct 3        | Learning from Feedback with Tools/Code                                                       | [ReAct](https://arxiv.org/abs/2210.03629)、[RLEF](https://arxiv.org/abs/2410.02089)、[Constitutional AI](https://arxiv.org/abs/2212.08073)                                                                                                   |
| 5     | Oct 6        | Multi-step Reasoning/Planning                                                                | [SWiRL](https://arxiv.org/abs/2504.04736)、[LATS](https://arxiv.org/abs/2310.04406)、[SPRINT](https://arxiv.org/abs/2506.05745)、[ADaPT](https://arxiv.org/abs/2311.05772)、[Wider or Deeper](https://arxiv.org/abs/2503.04412)              |
| 6     | Oct 10       | Train Time Scaling / Scaling RL                                                              | [STaR](https://arxiv.org/pdf/2203.14465)、[DeepSeekMath](https://arxiv.org/abs/2402.03300)、[DAPO](https://arxiv.org/abs/2503.14476)                                                                                                         |
| 7     | Oct 13       | Automated Design of Agentic Systems                                                          | [The AI Scientist](https://arxiv.org/abs/2408.06292)、[AlphaEvolve](https://storage.googleapis.com/deepmind-media/DeepMind.com/Blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/AlphaEvolve.pdf)             |
| 8     | Oct 17       | Self-improvement with Search & Deep Research Agents                                          | [AlphaCode](https://arxiv.org/pdf/2203.07814)、[AlphaCode 2](https://storage.googleapis.com/deepmind-media/AlphaCode2/AlphaCode2_Tech_Report.pdf)、[Search-o1](https://arxiv.org/pdf/2501.05366)                                             |
| 9     | Oct 20       | Guest: Melvin Johnson (Google DeepMind) · Evolution of Post-training from Chatbots to Agents | —                                                                                                                                                                                                                                            |
| 10–12 | Oct 24/27/31 | Midterm Presentations                                                                        | —                                                                                                                                                                                                                                            |
| 13    | Nov 3        | Agentic Frameworks for Software Engineering                                                  | [CodeMonkeys](https://arxiv.org/abs/2501.14723)、[KernelBench](https://arxiv.org/pdf/2502.10517)、[Parallel Program LLM Optimizers](https://arxiv.org/abs/2410.15625)                                                                        |
| 14    | Nov 7        | Augmenting Agents with Memory（Guest: Junchen Jiang, LMCache）                               | [Cartridges](https://arxiv.org/abs/2506.06266)、[MemGPT](https://arxiv.org/abs/2310.08560)、[CacheBlend](https://arxiv.org/abs/2405.16444)                                                                                                    |
| 15    | Nov 10       | Guest: Denny Zhou (Google DeepMind) · LLM Reasoning                                          | —                                                                                                                                                                                                                                            |
| 16    | Nov 14       | Guest: Thang Luong (Google DeepMind) · AlphaProof / AlphaGeometry / Gemini IMO               | —                                                                                                                                                                                                                                            |
| 17    | Nov 17       | Agentic Evaluations & Long-Horizon Tasks                                                     | [Measuring AI Ability to Complete Long Tasks](https://arxiv.org/abs/2503.14499)、[GDPVal](https://arxiv.org/abs/2510.04374)、[DeepScholar-Bench](https://arxiv.org/abs/2508.20033)                                                           |
| 18    | Nov 21       | Guest: Misha Laskin (Reflection AI) · Building Agentic Systems for Autonomy                  | —                                                                                                                                                                                                                                            |
| 19    | Dec 1        | Guest: Danny Driess (Physical Intelligence) · Multimodal AI Agents in Robotics               | —                                                                                                                                                                                                                                            |
| 20    | Dec 5        | Future Research Areas                                                                        | —                                                                                                                                                                                                                                            |

## 考核

| 项目                          | 占比 | 时间                     |
| ----------------------------- | ---- | ------------------------ |
| Homework 1                    | 15%  | Oct 3 发布，Oct 13 截止  |
| Homework 2                    | 15%  | Oct 14 发布，Oct 22 截止（按官网日程） |
| Homework 3                    | 20%  | Oct 23 发布，Nov 7 截止  |
| Project Proposal              | 2.5% | Oct 10 截止              |
| Midterm Presentation + Report | 10%  | Oct 24/27/31，5–10 分钟  |
| Final Project                 | 35%  | Dec 10 截止              |
| Poster                        | 2.5% | Dec 12                   |

## 课程政策

- **Late Policy**：每人 4 个免费 late days；每个作业最多用 2 天无惩罚；超过部分每天扣 25%；Final report 不可用
- **Audit**：不接受旁听
- **提问渠道**：先读文档 → Office hours 或 EdStem

## 参考资料

课程官网提供日程和指定论文，Stanford Online 播放列表公开 9 集选讲。分集编号与课表编号独立，课程官网未逐讲给出课件入口。

| 资源                                                                                                                                      | 说明                                                 |
| ----------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| [CS329A 官方视频播放列表](https://www.youtube.com/playlist?list=PLangBM27OtEA)                                                            | 官方公开视频选讲（9 集）                       |
| [flowioo/stanford-cs329a-self-improving-ai-agents](https://github.com/flowioo/stanford-cs329a-self-improving-ai-agents)                   | 9 集完整转录（英文字幕）+ 中文分集导读 + 原始视频    |
| [ShouZhengAI/CS329A_CN](https://github.com/ShouZhengAI/CS329A_CN)                                                                         | 动手学 CS329A 中文版，含 Homework 中文版（长期维护） |
| [dmathews-tech/cs329a-self-improving-ai-agents-study-guide](https://github.com/dmathews-tech/cs329a-self-improving-ai-agents-study-guide) | 英文学习指南                                         |

## 笔记

- [章节笔记](/cs329a/chapters/course-notes)：按课程知识结构重写并持续维护，建议从这里开始学习。
- [视频导读](/cs329a/video-guides/part-01)：按官方视频集整理的原始导读，保留时间戳与视频脉络，适合配合录像查阅。
- [后半学期公开阅读与作业导读](./fall-2025-readings.md)：第 13、14、17 讲指定论文，以及本学期三份公开作业。
