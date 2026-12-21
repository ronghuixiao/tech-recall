import { defineConfig } from 'vitepress'

export default defineConfig({
  lang: 'zh-CN',
  title: 'TechRecall',
  description: '以结构化记忆和主动复述掌握计算机基础。',
  base: '/tech-recall/',
  cleanUrls: false,
  head: [['meta', { name: 'theme-color', content: '#f7f8f7' }]]
})
