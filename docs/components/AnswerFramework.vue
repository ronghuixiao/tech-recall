<script setup>
defineProps({ model:{type:Object,required:true} })
</script>
<template>
  <div class="answer-framework">
    <p class="overall">整体表达：<strong>{{model.overall}}</strong></p>
    <section v-for="(diagram,i) in model.diagrams" :key="i" class="diagram">
      <p v-if="diagram.caption" class="diagram-caption">{{diagram.caption}}</p>
      <div v-if="diagram.kind==='branch'" class="branch-scroll"><div class="branch-diagram" :style="{'--n':diagram.nodes.length}">
        <div class="root-node">{{diagram.root}}</div>
        <div class="root-stem" aria-hidden="true"></div>
        <div class="children-wrap" :style="{'--n':diagram.nodes.length}">
          <div v-for="item in diagram.nodes" :key="item.label" class="child-wrap">
            <span class="branch-line" aria-hidden="true"></span>
            <div class="diagram-node"><strong>{{item.label}}</strong><small v-if="item.detail">{{item.detail}}</small></div>
          </div>
        </div>
      </div></div>
      <div v-else-if="diagram.kind==='ladder'" class="ladder-diagram">
        <div v-for="(item,j) in diagram.nodes" :key="item.label" class="ladder-row">
          <div class="ladder-label">{{item.label}}<span v-if="j<diagram.nodes.length-1" class="ladder-down" aria-hidden="true">↓</span></div>
          <span class="ladder-right" aria-hidden="true">→</span>
          <div class="ladder-detail">{{item.detail}}</div>
        </div>
      </div>
      <div v-else-if="diagram.kind==='chain'" class="chain-diagram">
        <template v-for="(item,j) in diagram.nodes" :key="item.label">
          <div class="chain-node"><strong>{{item.label}}</strong><small v-if="item.detail">{{item.detail}}</small></div>
          <span v-if="j<diagram.nodes.length-1" class="chain-arrow" aria-hidden="true">→</span>
        </template>
      </div>
    </section>
    <section class="training">
      <h3>结构化表达训练：{{model.training}}</h3>
      <p v-for="(paragraph,i) in model.explanation" :key="i">{{paragraph}}</p>
      <p v-if="model.general" class="general">{{model.general}}</p>
      <p v-if="model.note" class="framework-note">{{model.note}}</p>
    </section>
  </div>
</template>
<style scoped>
.answer-framework{color:#364640;line-height:1.8;padding-top:5px;font-size:15px}
.overall{margin:10px 0 20px;color:#66746e}.overall strong{font-weight:650;color:#3a5045}
.diagram{margin:0 0 24px;padding:0 0 24px;border-bottom:1px solid #e4e9e5}
.diagram:last-of-type{margin-bottom:0}
.diagram-caption{font-size:14px;color:#68766f;margin:0 0 13px}
.branch-scroll{max-width:100%;overflow-x:auto}.branch-diagram{display:flex;flex-direction:column;align-items:center}
.root-node{background:#f5f7f7;border:1px solid #e6ebe8;border-radius:9px;min-width:180px;max-width:95%;text-align:center;padding:11px 22px;font-weight:750}
.root-stem{height:24px;width:1.5px;background:#aabac4}
.children-wrap{position:relative;display:grid;width:100%;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:0}
.children-wrap:before{content:"";position:absolute;top:0;height:1.5px;background:#aabac4;left:calc(50% / var(--n));right:calc(50% / var(--n))}
.child-wrap{display:flex;min-width:0;flex-direction:column;align-items:center;padding:0 6px}
.branch-line{height:19px;width:1.5px;background:#aabac4}
.diagram-node{background:#eaf0f7;border:1px solid #d4deea;width:100%;flex:1;display:flex;flex-direction:column;justify-content:center;gap:5px;align-items:center;text-align:center;padding:15px 9px;border-radius:9px;color:#41566c;min-height:85px;overflow-wrap:anywhere}
.diagram-node strong,.chain-node strong{font-weight:650;font-size:16px;line-height:1.5}.diagram-node small,.chain-node small{font-size:13px;line-height:1.55;color:#627080}
.ladder-diagram{display:grid;gap:26px;max-width:820px;padding:0 0 4px}
.ladder-row{display:grid;grid-template-columns:140px 24px 1fr;align-items:center;gap:13px;min-height:64px}
.ladder-label{position:relative;min-height:62px;display:grid;place-items:center;text-align:center;background:#eaf0f7;border:1px solid #d4deea;border-radius:9px;color:#425e78;padding:10px;font-weight:650}
.ladder-down{position:absolute;left:50%;top:100%;height:26px;line-height:26px;transform:translateX(-50%);color:#8a9a92;font-weight:400}
.ladder-right,.chain-arrow{color:#87968e;text-align:center;font-size:18px;line-height:1}
.ladder-detail{color:#293a31;font-size:16px;overflow-wrap:anywhere;padding:4px 0}
.chain-diagram{display:flex;align-items:stretch;gap:10px}.chain-node{background:#fff;border:1px solid #dbe4de;border-radius:9px;flex:1;display:flex;flex-direction:column;gap:4px;align-items:center;justify-content:center;padding:15px 8px;text-align:center;min-width:0;overflow-wrap:anywhere}.chain-arrow{align-self:center}
.training{margin-top:22px}.training h3{margin:0 0 11px;color:#273b30;font-size:17px;line-height:1.6}.training p{margin:12px 0;line-height:1.9}.general{background:#eaf3ed;border-left:3px solid #6b9f83;padding:12px 15px;font-weight:700;color:#285a41;border-radius:0 7px 7px 0}.framework-note{font-size:13px;color:#617367}
@media(max-width:720px){.answer-framework{font-size:14px}.branch-diagram{min-width:calc(var(--n) * 108px)}.children-wrap{grid-template-columns:repeat(var(--n),minmax(0,1fr));width:100%}.child-wrap{padding:0 3px}.branch-line{height:15px}.diagram-node{padding:10px 5px;min-height:83px}.diagram-node strong,.chain-node strong{font-size:14px}.diagram-node small,.chain-node small{font-size:11px}.ladder-row{grid-template-columns:100px 15px minmax(0,1fr);gap:7px}.ladder-label{padding:8px 4px;font-size:13px}.ladder-detail{font-size:14px}.chain-diagram{gap:4px}.chain-node{padding:12px 5px}.chain-arrow{font-size:14px}}
</style>
