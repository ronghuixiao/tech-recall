// 内容装配与校验。新增总结只需编辑 content/redis 中对应题目的 JSON。
export function buildStudyData(catalog, documents) {
  const fail=(file,message)=>{throw new Error(`题目文件 ${file}：${message}`)}
  const questions=[], detailedAnswers={}, frameworks={}, memories={}
  const ids=new Set(), numbers=new Set(), used=new Set()
  for(const chapter of catalog) for(const entry of chapter.questions){
    const file=entry.file, d=documents[file]
    if(!d)fail(file,'目录引用的文件不存在')
    used.add(file)
    if(!['pending','ready'].includes(d.status))fail(file,'status 只能填写 pending 或 ready')
    const m=d.meta
    if(!m || m.number!==entry.number || m.id!==`redis-${String(entry.number).padStart(3,'0')}`)fail(file,'meta.number / meta.id 必须与目录题号一致')
    if(ids.has(m.id)||numbers.has(m.number))fail(file,'题号或 ID 重复')
    ids.add(m.id);numbers.add(m.number)
    const text=(v,name)=>{if(typeof v!=='string'||!v.trim())fail(file,`${name} 需要填写文字`)}
    const array=(v,name)=>{if(!Array.isArray(v)||!v.length)fail(file,`${name} 至少填写一项`)}
    const texts=(v,name)=>{array(v,name);v.forEach(x=>text(x,name))}
    const pairs=(v,name)=>{array(v,name);v.forEach(x=>{if(!Array.isArray(x)||x.length!==2)fail(file,`${name} 每项应为 [标题, 内容]`);x.forEach(t=>text(t,name))})}
    text(m.title,'meta.title');text(m.source,'meta.source')
    if(d.status==='ready'){
      text(m.type,'meta.type');text(m.method,'meta.method')
      text(d.understanding?.method,'understanding.method');array(d.understanding?.sections,'understanding.sections')
      for(const s of d.understanding.sections){
        text(s.title,'理解小标题');array(s.blocks,'理解内容块')
        for(const b of s.blocks){
          if(['p','note','code'].includes(b.kind)){text(b.text,'内容块 text');if(b.kind==='code')text(b.lang,'代码语言')}
          else if(b.kind==='list')texts(b.items,'列表 items')
          else if(b.kind==='table'){
            texts(b.headers,'表格 headers');array(b.rows,'表格 rows')
            for(const row of b.rows)if(!Array.isArray(row)||row.length!==b.headers.length||row.some(x=>typeof x!=='string'))fail(file,'表格每行列数须与表头一致，单元格应为文字')
          }else if(b.kind==='flow'){text(b.caption,'流程标题');pairs(b.nodes,'流程节点')}
          else fail(file,`不支持的理解内容块：${b.kind}`)
        }
      }
      text(d.framework?.overall,'framework.overall');text(d.framework?.training,'framework.training');texts(d.framework?.explanation,'framework.explanation')
      if(!Array.isArray(d.framework.diagrams))fail(file,'framework.diagrams 应为数组，可填写 []')
      for(const diagram of d.framework.diagrams){
        if(!['branch','ladder','chain'].includes(diagram.kind))fail(file,'框架图 kind 应为 branch、ladder 或 chain')
        array(diagram.nodes,'框架图 nodes');diagram.nodes.forEach(n=>text(n.label,'框架节点 label'))
        if(diagram.kind==='branch')text(diagram.root,'分支图 root')
      }
      array(d.keywords,'keywords');d.keywords.forEach(b=>{text(b.label,'关键词分组 label');texts(b.keywords,'分组 keywords')})
      text(d.memory?.framework,'memory.framework');pairs(d.memory?.items,'memory.items')
      if(d.memory.followups?.length)pairs(d.memory.followups,'memory.followups')
      text(d.recall?.prompt,'recall.prompt');texts(d.recall?.checks,'recall.checks')
      detailedAnswers[m.number]=d.understanding;frameworks[m.number]=d.framework;memories[m.number]=d.memory
    }
    questions.push({...m,branches:d.keywords||[],recall:d.recall?.prompt||'',checks:d.recall?.checks||[],ready:d.status==='ready',starred:d.starred===true})
  }
  for(const file of Object.keys(documents))if(!used.has(file))fail(file,'尚未在 catalog.json 中登记，不能显示；如为示例请移出题目目录')
  return {questions,detailedAnswers,frameworks,memories,chapterPlan:catalog.map(c=>({name:c.name,total:c.questions.length,numbers:c.questions.map(q=>q.number)}))}
}
