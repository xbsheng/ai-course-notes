import { defineConfig } from 'vitepress'
import { cs329aSidebar } from './sidebar/cs329a.mts'

// BASE 由部署 workflow 注入（/仓库名/），本地 dev/build 不需要设置
export default defineConfig({
  title: 'AI 课程笔记',
  description: 'AI 课程讲义、资料与笔记',
  base: process.env.BASE ?? '/',
  head: [['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }]],
  markdown: {
    math: true,

    // `markdown-it-mathjax3` serializes the SVG `viewBox` attribute as
    // lowercase `viewbox`. Vue preserves that spelling in the client render,
    // but SVG attribute names are case-sensitive, so MathJax paths are drawn
    // at their raw (very large) coordinates. Normalize it before VitePress
    // compiles the Markdown to a Vue component.
    config: md => {
      for (const rule of ['math_inline', 'math_block'] as const) {
        const render = md.renderer.rules[rule]
        if (render) {
          md.renderer.rules[rule] = (...args) => render(...args).replaceAll(' viewbox=', ' viewBox=')
        }
      }
    },
  },
  themeConfig: {
    logo: '/logo.svg',
    nav: [
      { text: 'CS329A', link: '/cs329a/' },
    ],
    sidebar: {
      '/cs329a/': cs329aSidebar,
    },
  },
})
