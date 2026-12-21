<script setup>
import { ref } from 'vue'
defineProps({ sections:{type:Array,required:true} })
const copied = ref('')
async function copyCode(text,id){
  try{
    await navigator.clipboard.writeText(text)
    copied.value=id
  }catch{
    copied.value='error-'+id
  }
}
</script>
<template>
  <div class="rich-answer">
    <article v-for="(section,i) in sections" :key="section.title" class="rich-section">
      <div class="answer-title"><span>{{String(i+1).padStart(2,'0')}}</span><h3>{{section.title}}</h3></div>
      <template v-for="(block,j) in section.blocks" :key="j">
        <p v-if="block.kind==='p'">{{block.text}}</p>
        <ul v-else-if="block.kind==='list'"><li v-for="item in block.items" :key="item">{{item}}</li></ul>
        <div v-else-if="block.kind==='table'" class="rich-table-scroll" tabindex="0" aria-label="知识对比表（可横向滚动）">
          <table><thead><tr><th v-for="head in block.headers" :key="head" scope="col">{{head}}</th></tr></thead>
          <tbody><tr v-for="(row,r) in block.rows" :key="r"><td v-for="(cell,c) in row" :key="c">{{cell}}</td></tr></tbody></table>
        </div>
        <div v-else-if="block.kind==='code'" class="rich-code">
          <div class="rich-code-head"><span>{{block.lang}}</span><button type="button" @click="copyCode(block.text,i+'-'+j)">{{copied===i+'-'+j?'已复制':copied==='error-'+i+'-'+j?'复制失败，请手动选择':'复制代码'}}</button></div>
          <pre><code>{{block.text}}</code></pre>
        </div>
        <figure v-else-if="block.kind==='flow'" class="rich-figure">
          <figcaption>{{block.caption}}</figcaption>
          <div class="rich-flow" :style="{'--nodes':block.nodes.length}">
            <template v-for="(node,n) in block.nodes" :key="n">
              <div class="rich-flow-node"><strong>{{node[0]}}</strong><small>{{node[1]}}</small></div>
              <span v-if="n<block.nodes.length-1" class="rich-flow-arrow" aria-hidden="true">→</span>
            </template>
          </div>
        </figure>
        <aside v-else-if="block.kind==='note'" class="rich-note"><strong>理解提醒</strong><p>{{block.text}}</p></aside>
      </template>
    </article>
  </div>
</template>
