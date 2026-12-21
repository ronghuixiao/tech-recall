import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { readContent } from '../scripts/check-content.mjs'
import { buildStudyData } from '../docs/data/content-model.js'

test('现有 14 题的所有原始字段保持不变',async()=>{
  const {data}=await readContent()
  const hashes=JSON.parse(await readFile(new URL('./original-content-hashes.json',import.meta.url),'utf8'))
  for(const [number,hash] of Object.entries(hashes)){
    const {ready,starred,...question}=data.questions.find(q=>q.number===Number(number))
    // JSON 键顺序不是内容的一部分，基准另行使用递归规范化。
    const snapshot={question,understanding:data.detailedAnswers[number],framework:data.frameworks[number],memory:data.memories[number]}
    const canonical=value=>Array.isArray(value)?value.map(canonical):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])])):value
    assert.equal(createHash('sha256').update(JSON.stringify(canonical(snapshot))).digest('hex'),hash,`第 ${number} 题发生内容变化`)
    assert.equal(ready,true)
  }
})

test('PDF 目录为 8 章 57 题，本轮五阶段内容全部完成',async()=>{
  const {data}=await readContent()
  assert.deepEqual(data.chapterPlan.map(c=>c.total),[9,5,14,9,5,6,6,3])
  assert.deepEqual(data.questions.map(q=>q.number),Array.from({length:57},(_,i)=>i+1))
  for(const q of data.questions){
    assert.equal(q.ready,true,`第 ${q.number} 题尚未完成`)
    assert.ok(data.detailedAnswers[q.number]?.sections.length)
    assert.ok(data.frameworks[q.number]?.diagrams.length)
    assert.ok(q.branches.length&&data.memories[q.number]?.items.length&&q.checks.length)
  }
})

test('将单题设为待更新时隐藏五阶段参考内容',async()=>{
  const {catalog,documents}=await readContent()
  const entry=catalog.flatMap(c=>c.questions).find(q=>q.number===57)
  documents[entry.file].status='pending'
  const {questions,detailedAnswers,frameworks,memories}=buildStudyData(catalog,documents)
  assert.equal(questions[56].ready,false)
  assert.equal(detailedAnswers[57],undefined)
  assert.equal(frameworks[57],undefined)
  assert.equal(memories[57],undefined)
})

test('只编辑单题内容并改为 ready 即可加入五阶段数据',async()=>{
  const {catalog,documents}=await readContent()
  const template=JSON.parse(await readFile(new URL('../templates/单题模板.json',import.meta.url),'utf8'))
  const key=catalog.flatMap(c=>c.questions).find(q=>q.number===15).file
  template.meta=documents[key].meta
  template.meta.type='原理题';template.meta.method='定义 → 作用 → 流程'
  documents[key]=template
  const data=buildStudyData(catalog,documents)
  assert.equal(data.questions[14].ready,true)
  assert.ok(data.detailedAnswers[15]&&data.frameworks[15]&&data.memories[15])
})

test('填写不完整、ID 错误、遗漏文件会报告具体路径',async()=>{
  const {catalog,documents}=await readContent()
  const key=catalog.flatMap(c=>c.questions).find(q=>q.number===15).file
  documents[key].status='ready'
  documents[key].meta.type=''
  assert.throws(()=>buildStudyData(catalog,documents),/015.*json.*meta.type/)
  documents[key].status='pending';documents[key].meta.id='redis-016'
  assert.throws(()=>buildStudyData(catalog,documents),/015.*json.*meta.number/)
  delete documents[key]
  assert.throws(()=>buildStudyData(catalog,documents),/015.*json.*不存在/)
})
