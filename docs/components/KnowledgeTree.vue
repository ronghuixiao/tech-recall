<script setup>
import { computed } from 'vue'
const props = defineProps({ title: String, branches: {type: Array, required: true} })
const treeStyle = computed(() => ({'--cols': props.branches.length, minWidth: Math.max(540, props.branches.length * 148) + 'px'}))
</script>
<template>
  <div class="tree-scroll" tabindex="0" aria-label="关键词结构图，可横向滚动">
    <div class="tree" :style="treeStyle">
      <div class="tree-root">{{ title }}</div>
      <div class="tree-stem"></div>
      <div class="tree-branches">
        <div v-for="branch in branches" :key="branch.label" class="tree-branch">
          <div class="branch-stem"></div>
          <div class="branch-label">{{ branch.label }}</div>
          <div class="branch-keywords">
            <div v-for="keyword in branch.keywords" :key="keyword" class="keyword-node">{{ keyword }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
