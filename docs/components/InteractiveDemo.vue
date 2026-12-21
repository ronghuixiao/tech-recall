<script setup>
import { ref, computed } from 'vue'
const props = defineProps({ kind: String })
const ready = ref([2,6])
const engine = ref('epoll')
const processed = ref(false)
const modern = ref(true)
const count = ref(0)
const sequence = ref([])
const exists = ref(false)
const nx = ref('NX')
const result = ref(null)
const concurrent = ref(100)
const latency = ref(1)
const qps = computed(() => Math.round(concurrent.value * 1000 / latency.value).toLocaleString('zh-CN'))
function toggleFd(i) { ready.value = ready.value.includes(i) ? ready.value.filter(v => v !== i) : [...ready.value,i]; processed.value = false }
function runAtomic() { if (sequence.value.length >= 2) return; count.value++; sequence.value.push(count.value) }
function resetAtomic(){count.value=0;sequence.value=[]}
function executeSet(){ const ok=nx.value==='NX'?!exists.value:exists.value; if(ok) exists.value=true; result.value=ok?'OK：写入成功':'空响应：条件不满足' }
// Keep the response stable after a successful write which itself changes key state.
function changeExists(v){exists.value=v;result.value=null}
function changeOption(v){nx.value=v;result.value=null}
</script>
<template>
  <section v-if="kind" class="demo">
    <div class="demo-head"><span class="eyebrow">交互演示</span><h3>{{ {io:'IO 就绪事件',threads:'Redis 6.0 前后模型',atomic:'INCR 串行执行',set:'SET 条件写入',qps:'QPS 估算'}[kind] }}</h3></div>
    <template v-if="kind==='io'">
      <p class="small-muted">点击 FD 改变就绪状态，再运行一次事件获取。以八个连接为例，简化展示遍历范围。</p>
      <div class="switches"><button v-for="v in ['select / poll','epoll']" :key="v" :aria-pressed="engine===v" @click="engine=v;processed=false">{{v}}</button></div>
      <div class="fds">
        <button v-for="i in 8" :key="i" :aria-pressed="ready.includes(i)" :class="{ready:ready.includes(i)}" @click="toggleFd(i)">FD {{i}}<small>{{ready.includes(i)?'就绪':'等待'}}</small></button>
      </div>
      <div class="demo-actions"><button class="primary" @click="processed=true">获取就绪事件</button><span v-if="processed" role="status">{{ engine==='epoll' ? '返回 ' + ready.length + ' 个就绪事件' : '检查 8 个描述符，发现 ' + ready.length + ' 个就绪事件' }}</span></div>
    </template>
    <template v-else-if="kind==='threads'">
      <div class="switches"><button :aria-pressed="!modern" @click="modern=false">6.0 之前</button><button :aria-pressed="modern" @click="modern=true">6.0 启用 IO 多线程</button></div>
      <div class="process-diagram"><div :class="{green:modern}">读取与解析<small>{{modern?'IO 线程协作':'主线程'}}</small></div><span>→</span><div>执行命令<small>主线程串行</small></div><span>→</span><div :class="{green:modern}">发送响应<small>{{modern?'IO 线程协作':'主线程'}}</small></div></div>
      <p class="small-muted">逻辑职责示意；核心命令始终主要由主线程串行执行。</p>
    </template>
    <template v-else-if="kind==='atomic'">
      <div class="atomic-value"><span>当前 count</span><strong>{{count}}</strong></div>
      <div class="demo-actions"><button class="primary" :disabled="sequence.length>=2" @click="runAtomic">{{sequence.length===0?'执行客户端 A：INCR':sequence.length===1?'执行客户端 B：INCR':'两条命令已完成'}}</button><button class="secondary" @click="resetAtomic">重置</button></div>
      <p v-if="sequence.length" class="small-muted" aria-live="polite">{{sequence.map((v,i)=>'客户端 '+['A','B'][i]+': count = '+v).join(' → ')}}</p>
    </template>
    <template v-else-if="kind==='set'">
      <label class="demo-label">当前 Key 状态</label><div class="switches"><button :aria-pressed="!exists" @click="changeExists(false)">不存在</button><button :aria-pressed="exists" @click="changeExists(true)">已存在</button></div>
      <label class="demo-label">条件参数</label><div class="switches"><button v-for="v in ['NX','XX']" :key="v" :aria-pressed="nx===v" @click="changeOption(v)">{{v}}</button></div>
      <code class="command">SET username Tom {{nx}}</code>
      <div class="demo-actions"><button class="primary" @click="executeSet">执行 SET</button><span v-if="result" role="status">{{result}}</span></div>
    </template>
    <template v-else-if="kind==='qps'">
      <div class="qps-value"><span>理论估算 QPS</span><strong>{{qps}}</strong><small>请求 / 秒</small></div>
      <label class="range-label">平均在途请求数 <strong>{{concurrent}}</strong><input v-model.number="concurrent" type="range" min="10" max="200" step="10"/></label>
      <label class="range-label">平均响应时间 <strong>{{latency.toFixed(1)}} ms</strong><input v-model.number="latency" type="range" min="0.5" max="10" step="0.5"/></label>
      <p class="small-muted">基于稳定系统中的近似关系：在途请求数 / 响应时间（秒）；不是实际压测结果，也不保证系统容量。</p>
    </template>
  </section>
</template>
