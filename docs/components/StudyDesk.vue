<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { questions as basicQuestions } from '../data/questions.js'
import { detailedAnswers as basicAnswers } from '../data/detailedAnswers.js'
import RichAnswer from './RichAnswer.vue'
import { memories } from '../data/memories.js'
import { frameworks as basicFrameworks } from '../data/frameworks.js'
import { persistenceQuestions, persistenceAnswers, persistenceFrameworks } from '../data/persistence.js'
import AnswerFramework from './AnswerFramework.vue'
import KnowledgeTree from './KnowledgeTree.vue'
import InteractiveDemo from './InteractiveDemo.vue'

const questions = [...basicQuestions, ...persistenceQuestions]
const detailedAnswers = {...basicAnswers, ...persistenceAnswers}
const frameworks = {...basicFrameworks, ...persistenceFrameworks}
const chapterPlan = [
  {name:'基础知识',total:9},{name:'持久化',total:5},{name:'高可用',total:14},
  {name:'缓存设计',total:9},{name:'Redis 运维',total:5},{name:'Redis 应用',total:6},
  {name:'底层结构',total:6},{name:'补充',total:3}
]
const totalPlanned = chapterPlan.reduce((n,c)=>n+c.total,0)
const collapsed = ref({})
const stages = [{id:1,name:'理解',label:'阅读完整答案'},{id:2,name:'框架',label:'提取回答框架'},{id:3,name:'关键词',label:'压缩成关键词'},{id:4,name:'记忆',label:'最终记忆内容'},{id:5,name:'闭卷',label:'独立回答'}]
const index = ref(0), stage = ref(1), search = ref(''), drawer = ref(false)
const reveal = ref(false), saved = ref({}), hydrated = ref(false), warning = ref('')
const key = 'tech-recall-v1-progress'
const q = computed(()=>questions[index.value])
const rich = computed(()=>detailedAnswers[q.value.number])
const memory = computed(()=>memories[q.value.number])
const current = computed(()=>saved.value[q.value.id] || {draft:'',status:'',checks:[]})
const entries = computed(()=>questions.filter(x=>[x.title,x.type,x.number,...x.branches.flatMap(b=>[b.label,...b.keywords])].join(' ').toLowerCase().includes(search.value.trim().toLowerCase())))
const chapters = computed(()=>chapterPlan.map(c=>({...c,items:entries.value.filter(x=>x.chapter===c.name),loaded:questions.filter(x=>x.chapter===c.name).length})).filter(c=>c.items.length>0))
const futureChapters = computed(()=>chapterPlan.filter(c=>!questions.some(x=>x.chapter===c.name)))
const statuses = {mastered:'已掌握',review:'待复习',learning:'学习中'}
const mastered = computed(()=>questions.filter(x=>saved.value[x.id]?.status==='mastered').length)
const reviewed = computed(()=>questions.filter(x=>saved.value[x.id]?.status==='review').length)
const draft = computed({get:()=>current.value.draft||'',set:v=>update({draft:v})})
function update(part){ saved.value={...saved.value,[q.value.id]:{...current.value,...part}} }
function choose(i){ if(i<0||i>=questions.length)return; index.value=i; collapsed.value={...collapsed.value,[questions[i].chapter]:false}; stage.value=1;reveal.value=false;drawer.value=false; if(hydrated.value)window.scrollTo({top:0,behavior:'instant'}) }
function selectStage(id){stage.value=id;reveal.value=false;if(id===1&&!current.value.status)update({status:'learning'})}
function setCheck(i,checked){const s=new Set(current.value.checks||[]);checked?s.add(i):s.delete(i);update({checks:[...s]})}
function setStatus(status){update({status});}
function load(){
  try{
    const old=JSON.parse(localStorage.getItem(key)||'{}')
    if(old.answers && typeof old.answers==='object')saved.value=old.answers
    if(Number.isInteger(old.index) && old.index>=0&&old.index<questions.length)index.value=old.index
    if(Number.isInteger(old.stage)&&old.stage>=1&&old.stage<=5)stage.value=old.stage
  }catch{warning.value='无法读取本地记录，当前页面仍可学习。'}
  hydrated.value=true
}
onMounted(load)
watch([saved,index,stage],()=>{if(!hydrated.value)return;try{localStorage.setItem(key,JSON.stringify({answers:saved.value,index:index.value,stage:stage.value}));warning.value=''}catch{warning.value='本地存储不可用，进度可能无法保存。'}},{deep:true})
function gotoStage(delta){const next=stage.value+delta;if(next>=1&&next<=5)selectStage(next)}
</script>
<template>
<div class="app-shell">
  <header class="topbar">
    <div class="topbrand"><button class="mobile-menu" @click="drawer=!drawer" :aria-expanded="drawer" aria-label="切换题目导航">☰</button><div class="brand-mark" aria-hidden="true"><span></span><span></span><span></span></div><span class="brand-name">TechRecall</span><span class="brand-divider"></span><span class="brand-sub">结构化技术学习</span></div>
    <div class="topright"><span class="version">V1 · Redis</span><a href="https://github.com/ronghuixiao/tech-recall" target="_blank" rel="noopener noreferrer" class="repo-link">GitHub <span aria-hidden="true">↗</span></a></div>
  </header>
  <div class="layout">
    <aside :class="['sidebar',{open:drawer}]">
      <div class="sidebar-intro"><div class="side-label">学习模块</div><div class="module-active"><span class="module-icon" aria-hidden="true">R</span><div><strong>Redis</strong><small>缓存与高性能存储</small></div><span class="module-count">{{questions.length}} / {{totalPlanned}}</span></div>
      <div class="module-upcoming"><span>其他模块</span><span>待添加</span></div></div>
      <div class="progress-panel"><div class="progress-title"><strong>Redis 学习进度</strong><span>{{mastered}} / {{questions.length}}</span></div><div class="progress-track"><div :style="{width:(mastered/questions.length*100)+'%'}"></div></div><div class="progress-meta"><span><i class="dot mastered"></i>掌握 {{mastered}}</span><span><i class="dot review"></i>待复习 {{reviewed}}</span></div></div>
      <label class="search-box"><span aria-hidden="true">⌕</span><input v-model="search" placeholder="搜索问题或关键词" aria-label="搜索题目" /></label>
      <nav aria-label="Redis 章节与题目" class="question-nav chapter-navigation">
        <section v-for="chapter in chapters" :key="chapter.name" class="chapter-group">
          <button class="section-label chapter-toggle" :aria-expanded="!!search.trim() || !collapsed[chapter.name]" @click="collapsed={...collapsed,[chapter.name]:!collapsed[chapter.name]}"><span><span class="chapter-chevron" aria-hidden="true">{{search.trim() || !collapsed[chapter.name]?'⌄':'›'}}</span> {{chapter.name}}</span><span>{{chapter.loaded}} / {{chapter.total}}</span></button>
          <div v-if="search.trim() || !collapsed[chapter.name]" class="question-nav chapter-items">
            <button v-for="item in chapter.items" :key="item.id" :class="['question-link',{selected:item.id===q.id}]" :aria-current="item.id===q.id?'page':undefined" @click="choose(questions.findIndex(x=>x.id===item.id))"><span class="question-num">{{String(item.number).padStart(2,'0')}}</span><span class="nav-title">{{item.title}}</span><span v-if="saved[item.id]?.status==='mastered'" class="status-check" title="已掌握">✓</span><span v-else-if="saved[item.id]?.status==='review'" class="status-review" title="待复习">•</span></button>
          </div>
        </section>
        <p v-if="entries.length===0" class="empty">未匹配到题目</p>
      </nav>
      <div v-if="!search.trim() && futureChapters.length" class="chapter-future"><span>{{futureChapters.map(c=>c.name).join(' · ')}}</span><small>后续章节尚未收录</small></div>
      <div class="side-foot">学习记录仅保存在自己的当前浏览器</div>
    </aside>
    <main class="main-panel">
      <div class="breadcrumb"><span>Redis</span><span class="slash">/</span><span>{{q.chapter}}</span><span class="slash">/</span><span>第 {{q.number}} 题</span></div>
      <div class="question-heading">
        <div class="heading-top"><div class="question-index">QUESTION {{String(q.number).padStart(2,'0')}} <span>/ {{String(questions.length).padStart(2,'0')}}</span></div><span class="type-tag">{{q.type}}</span></div>
        <h1>{{q.title}}</h1><p class="question-method"><strong>结构化表达：</strong>{{rich?.method || q.method}}</p>
      </div>
      <div class="learning-card">
        <div class="stages" role="tablist" aria-label="五阶段学习">
          <button v-for="s in stages" :key="s.id" :class="{active:stage===s.id}" role="tab" :aria-selected="stage===s.id" :id="'tab-'+s.id" :aria-controls="'panel-'+s.id" @click="selectStage(s.id)" @keydown.right.prevent="gotoStage(1)" @keydown.left.prevent="gotoStage(-1)"><span class="stage-n">{{s.id}}</span><span>{{s.name}}</span></button>
        </div>
        <section :id="'panel-'+stage" :aria-labelledby="'tab-'+stage" role="tabpanel" class="stage-body">
          <div class="stage-kicker">阶段 {{stage}} / 5</div><h2>{{stages[stage-1].label}}</h2>
          <template v-if="stage===1">
            <RichAnswer v-if="rich" :key="q.id" :sections="rich.sections"/>
            <div v-else class="answer-blocks"><article v-for="(a,i) in q.answers" :key="a.title" class="answer-block"><div class="answer-title"><span>{{String(i+1).padStart(2,'0')}}</span><h3>{{a.title}}</h3></div><p>{{a.text}}</p></article></div>
            <InteractiveDemo v-if="q.demo" :key="q.id" :kind="q.demo"/>
          </template>
          <template v-else-if="stage===2">
            <AnswerFramework v-if="frameworks[q.number]" :key="q.id" :model="frameworks[q.number]"/>
            <template v-else>
              <p class="stage-description">{{rich?.method || q.method}}</p>
              <div class="framework-flow"><div v-for="b in q.branches" :key="b.label" class="framework-item"><strong>{{b.label}}</strong><span>{{b.keywords.join(' · ')}}</span></div></div>
            </template>
          </template>
          <template v-else-if="stage===3">
            <KnowledgeTree :title="q.title" :branches="q.branches"/>
          </template>
          <template v-else-if="stage===4">
            <div v-if="memory" class="final-memory">
              <p class="memory-mainline"><strong>{{memory.framework}}</strong></p>
              <ul class="memory-points">
                <li v-for="([label, detail]) in memory.items" :key="label"><strong>{{label}}：</strong>{{detail}}</li>
              </ul>
              <template v-if="memory.followups?.length">
                <h3>重点追问：</h3>
                <ul class="memory-points">
                  <li v-for="([label, detail]) in memory.followups" :key="label"><strong>{{label}}：</strong>{{detail}}</li>
                </ul>
              </template>
              <p v-if="memory.mnemonic" class="memory-phrase"><strong>记忆口诀：{{memory.mnemonic}}</strong></p>
              <div v-if="memory.related" class="memory-related"><h3>知识关联</h3><p>{{memory.related}}</p></div>
            </div>
            <template v-else>
              <div class="mnemonic"><strong>{{q.mnemonic}}</strong></div>
              <div class="memory-list"><div v-for="b in q.branches" :key="b.label"><h3>{{b.label}}</h3><p>{{b.keywords.join(' · ')}}</p></div></div>
            </template>
          </template>
          <template v-else>
            <div class="recall-prompt"><span>模拟面试</span><strong>{{q.recall}}</strong></div>
            <label class="answer-label" for="draft">我的回答 <span>本地自动保存</span></label>
            <textarea id="draft" v-model="draft" placeholder="在这里用自己的语言组织回答……" rows="7"></textarea>
            <div class="recall-tools"><button class="secondary" @click="reveal=!reveal" :aria-expanded="reveal">{{reveal?'隐藏参考关键词':'查看参考关键词与自查清单'}}</button></div>
            <div v-if="reveal" class="self-check"><strong>闭卷自查</strong><p class="small-muted">逐项确认自己是否表达清楚，不要求措辞完全一致。</p><label v-for="(c,i) in q.checks" :key="c"><input type="checkbox" :checked="(current.checks||[]).includes(i)" @change="setCheck(i,$event.target.checked)"/><span>{{c}}</span></label><div class="self-result">覆盖 {{(current.checks||[]).length}} / {{q.checks.length}} 个关键点</div><details><summary>查看完整参考答案</summary><RichAnswer v-if="rich" :key="q.id" :sections="rich.sections"/> <div v-else v-for="a in q.answers" :key="a.title" class="reference"><strong>{{a.title}}</strong><p>{{a.text}}</p></div></details></div>
            <div class="rating"><span>本题掌握状态</span><div class="switches"><button v-for="(label,k) in statuses" :key="k" :aria-pressed="current.status===k" @click="setStatus(k)">{{label}}</button></div></div>
          </template>
        </section>
        <div class="stage-footer"><button class="secondary" :disabled="stage===1" @click="gotoStage(-1)">← 上一阶段</button><span class="step-dots" aria-label="当前阶段"><i v-for="s in stages" :key="s.id" :class="{filled:s.id<=stage}"></i></span><button v-if="stage<5" class="primary" @click="gotoStage(1)">下一阶段 →</button><button v-else class="primary" :disabled="index===questions.length-1" @click="choose(index+1)">下一题 →</button></div>
      </div>
      <div class="bottom-nav"><button :disabled="index===0" @click="choose(index-1)">← 上一题</button><span>{{q.source}}<br/>原创学习整理 · 非逐字转载</span><button :disabled="index===questions.length-1" @click="choose(index+1)">下一题 →</button></div>
      <p v-if="warning" role="status" class="storage-warning">{{warning}}</p>
    </main>
  </div>
</div>
</template>

<style scoped>
.chapter-navigation{gap:12px}
.chapter-group{display:flex;flex-direction:column;gap:6px}
.chapter-toggle{width:100%;align-items:center;text-align:left;padding:6px 4px}
.chapter-toggle:hover{color:var(--green)}
.chapter-chevron{font-size:15px;display:inline-block;width:12px;color:#6c8677}
.chapter-items{gap:4px}
/* 按博客的最终记忆格式阅读，避免将每个关键词拆成重复的卡片。 */
.final-memory{margin-top:17px;font-size:15px;line-height:1.85;color:#41514a;overflow-wrap:anywhere}
.final-memory .memory-mainline{font-size:17px;line-height:1.7;color:var(--green);margin:0 0 20px}
.final-memory .memory-points{display:grid;gap:12px;padding-left:1.5em;margin:0 0 22px;list-style:disc}
.final-memory .memory-points li{padding-left:2px;display:list-item}
.final-memory strong{font-weight:700;color:#28463a}
.final-memory h3{font-size:15px;line-height:1.7;margin:0 0 10px;color:#28463a}
.final-memory .memory-phrase{margin:0 0 20px}
.final-memory .memory-related{border-top:1px solid var(--border);padding-top:16px;margin-top:18px}
.final-memory .memory-related p{margin:0}
@media(max-width:720px){.final-memory{font-size:14px}.final-memory .memory-mainline{font-size:16px}.final-memory .memory-points{gap:10px}}
</style>
