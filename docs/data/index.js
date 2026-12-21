import catalog from '../content/redis/catalog.json'
import { buildStudyData } from './content-model.js'

const files=import.meta.glob('../content/redis/*/*.json',{eager:true,import:'default'})
const documents=Object.fromEntries(Object.entries(files).map(([path,data])=>[path.replace('../content/redis/',''),data]))
export const {questions,detailedAnswers,frameworks,memories,chapterPlan}=buildStudyData(catalog,documents)
