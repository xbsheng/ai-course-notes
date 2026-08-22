import { defineConfig } from 'vitepress'

// BASE 由部署 workflow 注入（/仓库名/），本地 dev/build 不需要设置
export default defineConfig({
  title: 'AI 课程笔记',
  description: 'AI 课程讲义、资料与笔记',
  base: process.env.BASE ?? '/',
  themeConfig: {
    nav: [{ text: '课程', link: '/course1/01' }],
    sidebar: {
      '/course1/': [
        {
          text: '示例课程',
          items: [{ text: '第 1 讲：AI 基础', link: '/course1/01' }],
        },
      ],
    },
  },
})