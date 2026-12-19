import type { DefaultTheme } from 'vitepress'

export const cs329aSidebar: DefaultTheme.SidebarItem[] = [
  {
    text: 'Stanford CS329A · Self-Improving AI Agents',
    items: [
      { text: '课程主页（日程/论文/考核）', link: '/cs329a/' },
      { text: '学习路线与总览', link: '/cs329a/chapters/course-notes' },
      { text: '后半学期公开阅读与作业', link: '/cs329a/fall-2025-readings' },
      {
        text: '章节笔记',
        collapsed: false,
        items: [
          { text: '第 1 章 · 课程主线与核心框架', link: '/cs329a/chapters/ch01-core-loop' },
          { text: '第 2 章 · 测试时缩放', link: '/cs329a/chapters/ch02-test-time-compute' },
          { text: '第 3 章 · 鲁棒验证', link: '/cs329a/chapters/ch03-verification' },
          { text: '第 4 章 · 外部反馈', link: '/cs329a/chapters/ch04-feedback' },
          { text: '第 5 章 · 规划与多步推理', link: '/cs329a/chapters/ch05-planning' },
          { text: '第 6 章 · 训练时缩放/RL 栈', link: '/cs329a/chapters/ch06-rl-training' },
          { text: '第 7 章 · 规模化自我改进', link: '/cs329a/chapters/ch07-self-improvement' },
          { text: '第 8 章 · 评估与长时程任务', link: '/cs329a/chapters/ch08-evaluation' },
          { text: '第 9 章 · 未来研究方向', link: '/cs329a/chapters/ch09-future' },
          { text: '附录 · 论文地图与速查卡', link: '/cs329a/chapters/appendix' },
        ],
      },
      {
        text: '视频导读',
        collapsed: true,
        items: [
          { text: 'Part 1 · 课程总览', link: '/cs329a/video-guides/part-01' },
          { text: 'Part 2 · 测试时缩放', link: '/cs329a/video-guides/part-02' },
          { text: 'Part 3 · 鲁棒验证', link: '/cs329a/video-guides/part-03' },
          { text: 'Part 4 · 工具/代码反馈', link: '/cs329a/video-guides/part-04' },
          { text: 'Part 5 · 规划与多步推理', link: '/cs329a/video-guides/part-05' },
          { text: 'Part 6 · 训练时缩放/RL', link: '/cs329a/video-guides/part-06' },
          { text: 'Part 7 · 深度研究 Agent', link: '/cs329a/video-guides/part-07' },
          { text: 'Part 8 · 评估与长时程任务', link: '/cs329a/video-guides/part-08' },
          { text: 'Part 9 · 未来研究方向', link: '/cs329a/video-guides/part-09' },
        ],
      },
    ],
  },
]
