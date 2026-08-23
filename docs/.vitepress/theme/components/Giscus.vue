<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRoute } from 'vitepress'

const GISCUS_CONFIG = {
  repo: 'xbsheng/ai-course-notes',
  repoId: 'R_kgDOUATi0A',
  category: 'Announcements',
  categoryId: 'DIC_kwDOUATi0M4DD7_O',
}

const container = ref<HTMLElement>()

function loadGiscus() {
  if (!container.value) return
  container.value.innerHTML = ''
  const script = document.createElement('script')
  script.src = 'https://giscus.app/client.js'
  script.async = true
  script.crossOrigin = 'anonymous'
  script.setAttribute('data-repo', GISCUS_CONFIG.repo)
  script.setAttribute('data-repo-id', GISCUS_CONFIG.repoId)
  script.setAttribute('data-category', GISCUS_CONFIG.category)
  script.setAttribute('data-category-id', GISCUS_CONFIG.categoryId)
  script.setAttribute('data-mapping', 'pathname')
  script.setAttribute('data-strict', '1')
  script.setAttribute('data-reactions-enabled', '1')
  script.setAttribute('data-emit-metadata', '0')
  script.setAttribute('data-input-position', 'top')
  script.setAttribute('data-theme', 'preferred_color_scheme')
  script.setAttribute('data-lang', 'zh-CN')
  container.value.appendChild(script)
}

const route = useRoute()
onMounted(loadGiscus)
watch(() => route.path, loadGiscus)
</script>

<template>
  <div ref="container" class="giscus" />
</template>

<style scoped>
.giscus {
  margin-top: 3rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--vp-c-divider);
}
</style>
