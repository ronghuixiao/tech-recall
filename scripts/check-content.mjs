import { readFile, readdir } from 'node:fs/promises'
import { buildStudyData } from '../docs/data/content-model.js'
import { pathToFileURL } from 'node:url'

export async function readContent(){
  const root=new URL('../docs/content/redis/',import.meta.url)
  const catalog=JSON.parse(await readFile(new URL('catalog.json',root),'utf8'))
  const documents={}
  for(const folder of await readdir(root,{withFileTypes:true}))if(folder.isDirectory()){
    for(const file of await readdir(new URL(folder.name+'/',root)))if(file.endsWith('.json')){
      const path=`${folder.name}/${file}`
      try{documents[path]=JSON.parse(await readFile(new URL(path,root),'utf8'))}
      catch(e){throw new Error(`题目文件 ${path} JSON 格式错误：${e.message}`)}
    }
  }
  return {catalog,documents,data:buildStudyData(catalog,documents)}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {data}=await readContent()
  console.log(`内容检查通过：${data.chapterPlan.length} 个章节，${data.questions.length} 题，${data.questions.filter(q=>q.ready).length} 题已更新。`)
}
