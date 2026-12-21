// 持久化模块：依据《面渣逆袭 Redis 篇 V2.0》第 51—63 页整理。
// 后续第 11—14 题继续追加到本文件，不覆盖基础模块的学习内容。
const p = text => ({kind:'p',text})
const list = (...items) => ({kind:'list',items})
const table = (headers,rows) => ({kind:'table',headers,rows})
const code = (lang,text) => ({kind:'code',lang,text})
const flow = (caption,...nodes) => ({kind:'flow',caption,nodes})
const note = text => ({kind:'note',text})
const sub = (title,...blocks) => ({title,blocks})
const node = (label,detail='') => ({label,detail})
const branch = (root,...nodes) => ({kind:'branch',root,nodes})
const chain = (caption,...nodes) => ({kind:'chain',caption,nodes})
const ladder = (...nodes) => ({kind:'ladder',nodes})

export const persistenceQuestions = [
  {
    id:'redis-010', number:10, chapter:'持久化', title:'Redis 的持久化方式有哪些？',
    type:'分类列举题 + 原理流程题',
    method:'先总述 RDB 与 AOF，再分别说明原理、触发与执行过程，最后解释 AOF 刷盘、重写及双写追问。',
    source:'《面渣逆袭 Redis 篇 V2.0》第 51–63 页',
    branches:[
      {label:'RDB 原理与触发',keywords:['时间点快照','SAVE / BGSAVE','save 配置、全量复制、关闭']},
      {label:'AOF 原理',keywords:['记录写命令','AOF 缓冲区','重启重放、RESP']},
      {label:'刷盘策略',keywords:['write → fsync','always','everysec / no']},
      {label:'重写机制',keywords:['手动或阈值触发','fork、当前状态','增量写入、原子替换']},
      {label:'双写与边界',keywords:['旧 AOF + 重写缓冲区','新旧文件分离','Redis 7 多段 AOF']}
    ],
    mnemonic:'RDB 快照（SAVE / BGSAVE、三类自动触发）→ AOF 写日志（缓冲、重放）→ write / fsync（三策略）→ fork 重写（基础状态 + 增量）→ RESP、双写不重复。',
    recall:'请介绍 Redis 的两种持久化方式。RDB 如何触发？SAVE 和 BGSAVE 有什么区别？AOF 如何写入和刷盘、为什么重写、重写如何保证数据完整？AOF 文件是什么格式？重写期间写两次会不会重复执行？',
    checks:[
      '说出 RDB 时间点快照与 AOF 写命令的根本区别',
      '解释 SAVE 与 BGSAVE、fork 和写时复制',
      '说出 RDB 的配置触发、首次全量复制与正常关闭条件',
      '解释 AOF 缓冲区、write 和 fsync 的区别',
      '对比 always、everysec、no 三种刷盘策略',
      '说明 AOF 重写的意义、手动命令和两个自动触发条件',
      '按经典版本流程说明子进程重写、主进程记录增量和原子替换',
      '说明 RESP 命令格式，以及双写不会在同一份新日志中重复执行',
      '说明持久化不是绝对零丢失，能区分经典重写和 Redis 7 多段 AOF'
    ]
  }
]

export const persistenceAnswers = {
  10:{
    method:'分类列举题 + 原理流程题。我们可以按照“整体分类 → RDB 原理与触发 → AOF 原理与刷盘 → AOF 重写 → 细节追问”的层次回答。先概括两种方案的核心区别，再用过程式表达解释每种机制，最后针对重写、文件格式和双写问题逐个展开。',
    sections:[
      sub('Redis 的持久化方式有哪些？',
        p('Redis 主要有两种持久化方式，分别是 RDB 和 AOF。因为 Redis 的数据主要保存在内存中，所以如果实例异常退出，而内存中的数据没有被持久化，就可能无法恢复。持久化就是把需要保留的数据或写操作记录到磁盘，在 Redis 重启时恢复。'),
        list('RDB（Redis Database）：保存某一时刻的数据快照，重启时加载快照还原当时的状态。','AOF（Append Only File）：把修改数据的写命令记录下来，重启时通过重放日志恢复数据。'),
        table(['方式','保存什么','重启如何恢复'],[['RDB','某一时刻的数据状态','加载快照'],['AOF','可用于重建数据的写命令（经典格式）','重放命令']]),
        p('两种方式可以独立启用，也可以配合使用。区别在于一个侧重保存数据状态，一个侧重保存变化过程。它们能够降低数据丢失风险，但不能笼统地说任何故障情况下都能做到零丢失。')),
      sub('详细说一下 RDB？',
        p('RDB 可以理解为给 Redis 的内存数据拍一张照片，把某个时刻的数据以快照文件的形式保存到磁盘。当 Redis 重新启动时，读取这个文件并重新加载到内存，就能恢复到快照对应的状态。'),
        flow('RDB 快照与恢复',['Redis 内存','某一时刻的数据'],['生成 RDB','序列化快照'],['磁盘文件','例如 dump.rdb'],['Redis 重启','加载快照恢复']),
        p('RDB 可以通过 SAVE 和 BGSAVE 手动触发，也可以配置自动保存条件。两条命令的区别主要是执行快照的主体以及是否长时间阻塞主进程。'),
        table(['比较维度','SAVE','BGSAVE'],[['执行方式','主进程同步生成快照','fork 子进程生成快照'],['请求处理','保存期间阻塞','主进程通常继续处理请求'],['典型用途','需同步保存的受控场景','常见后台保存方式']]),
        code('redis','SAVE\nBGSAVE'),
        p('以 BGSAVE 为例，主进程先 fork 出子进程。父子进程起初共享内存页，子进程读取 fork 时刻的数据并生成快照；如果父进程随后修改某个共享内存页，操作系统通过写时复制（Copy-on-Write）为修改的一方创建独立页面，使子进程仍然能够看到原来的快照视图。子进程完成后，Redis 使用新生成的快照文件。'),
        flow('BGSAVE 的逻辑过程',['主进程','fork 子进程'],['父子进程','共享原始内存页'],['子进程','读取快照并写磁盘'],['完成','替换快照文件']),
        note('BGSAVE 并不是整个过程完全没有影响：fork 本身可能造成短暂阻塞，写时复制也会带来额外的内存开销。')),
      sub('什么情况下会自动触发 RDB 持久化？',
        p('面渣手册主要介绍了三种情况。第一种是配置定期快照：save 后面的两个数字分别表示时间和修改次数，当满足某条条件时，Redis 可以触发后台快照。'),
        code('redis.conf','save 900 1\nsave 300 10\nsave 60 10000'),
        table(['配置','含义'],[['save 900 1','900 秒内至少发生 1 次数据修改'],['save 300 10','300 秒内至少发生 10 次数据修改'],['save 60 10000','60 秒内至少发生 10000 次数据修改']]),
        p('第二种是主从复制。在首次全量同步时，主节点需要给从节点提供完整数据，因此可能生成 RDB 快照并发送给从节点；启用无盘复制时也可以把快照直接通过网络发送。'),
        p('第三种是正常关闭服务。在相应 RDB 保存配置及关闭选项下，Redis 可以在 SHUTDOWN 时进行最后一次快照保存。是否保存不能脱离实际配置一概而论，例如 NOSAVE 明确要求不保存。'),
        note('记忆三个触发场景：定时条件、全量复制、正常关闭。')),
      sub('详细说一下 AOF？',
        p('AOF 与 RDB 不同，它不是定期保存整个数据状态，而是记录对数据进行修改的操作。比如我执行 SET、INCR，Redis 会把可重放的写命令记录到 AOF 的缓冲区，再按照配置写入文件并同步到磁盘。重启时读取并执行这些命令，就能恢复相应状态。'),
        flow('AOF 的写入链路',['客户端','发送写命令'],['Redis','执行并追加缓冲区'],['操作系统','write 写入文件缓存'],['磁盘','按照策略 fsync']),
        code('redis','SET count 10\nINCR count\nINCR count'),
        p('假设上面三条命令都已持久化，重启时依次重放，count 就会恢复为 12。需要注意，经典 AOF 文件随着写操作增多会持续增长，因此 Redis 还提供 AOF 重写机制。')),
      sub('AOF 的刷盘策略了解吗？',
        p('我会先区分两个系统调用，再介绍三种策略。write 负责把数据提交到操作系统的文件缓存；fsync 负责把相关缓存同步到存储设备。只调用 write 不等于数据已经安全落盘，因为系统异常时还可能丢失尚未同步的数据。'),
        flow('write 与 fsync 的区别',['AOF 缓冲区','Redis 进程内'],['OS 文件缓存','write'],['磁盘','fsync 同步']),
        table(['策略','如何同步','性能与数据丢失风险'],[['always','每次写入批次尽快同步','同步开销较大、丢失风险较低'],['everysec','通常每秒进行一次同步','常用折中，异常时可能损失约一秒或更长的写入'],['no','由操作系统决定何时同步','同步时机不确定，数据丢失窗口可能更长']]),
        code('redis.conf','appendonly yes\nappendfsync everysec'),
        p('所以我一般会先说明三种策略的区别，再根据业务对数据可靠性和性能的要求进行选型。everysec 是经典的折中方式，但不能把约一秒当作任何故障场景下的严格保证。')),
      sub('说说 AOF 的重写机制？',
        p('AOF 会不断记录写操作，因此文件可能越来越大。但恢复当前数据并不需要保留所有历史变化。例如一个键先后被设置了三次，最终只需要保留能够得到当前值的命令。重写的目的就是生成一个更紧凑、能够恢复当前数据的新 AOF。'),
        table(['原有历史命令','重写后的逻辑表达'],[['SET name A；SET name B；SET name C','SET name C'],['RPUSH tasks a；RPUSH tasks b；RPUSH tasks c','RPUSH tasks a b c'],['SET temp 1；DEL temp','当前键已不存在，不必记录']]),
        p('注意，重写不是逐行读取旧 AOF 进行简单去重，而是根据当前内存中的数据状态重新生成恢复命令。'),
        p('触发方式分为手动与自动。手动可以执行 BGREWRITEAOF；自动重写通常依据 AOF 文件的最小大小，以及相较上次重写后的增长比例来判断。'),
        code('redis','BGREWRITEAOF'),
        code('redis.conf','auto-aof-rewrite-percentage 100\nauto-aof-rewrite-min-size 64mb'),
        p('以上配置表示：AOF 至少达到 64 MB，并且相比上次重写后的基准大小增长约 100%，才满足自动重写的条件；还需要考虑当时是否有其他后台任务。')),
      sub('AOF 重写的具体过程是怎样的？',
        p('手册讲解的是经典单文件 AOF 重写流程。核心难点是：子进程重写需要时间，而主进程在此期间仍然处理客户端请求。如果新文件只包含 fork 时刻的状态，就可能漏掉之后发生的写操作。'),
        list('第一步，主进程 fork 子进程。子进程基于 fork 时刻的内存数据，生成能够恢复这份状态的新临时 AOF。','第二步，主进程继续处理客户端请求，将新的写命令继续记录到现有 AOF，同时保存在 AOF 重写缓冲区。','第三步，子进程完成重写之后，通知主进程。主进程把重写期间的增量命令补充到新文件。','第四步，新文件完整后，使用原子 rename 替换旧文件，之后继续使用新的 AOF。'),
        flow('经典 AOF 重写时序',['fork','生成基础快照视图'],['子进程重写','父进程继续记录增量'],['合并增量','基础状态 + 新写命令'],['原子切换','新文件替换旧文件']),
        p('这样做既保留了重写期间旧日志的可恢复性，又让新文件能够反映切换时的完整数据状态。'),
        code('redis.conf','appendonly yes\nappendfilename "appendonly.aof"\nappendfsync everysec\nno-appendfsync-on-rewrite no'),
        note('no-appendfsync-on-rewrite 若设为 yes，重写期间可能暂缓 fsync，从而减轻磁盘竞争，但会增加潜在的数据丢失风险。Redis 7 起采用多段 AOF（base、incr 和 manifest），此处经典重写缓冲区与单文件 rename 的叙述不要直接套用到所有版本。')),
      sub('AOF 文件存储的是什么类型的数据？',
        p('经典 AOF 主要保存的是能够重放的 Redis 写命令，采用 Redis 协议格式（RESP）。命令可以表示为一个数组，其中记录参数数量，以及每个字符串参数的字节长度和内容。'),
        code('RESP（示意；实际以 CRLF 分隔）','*3\n$3\nSET\n$4\nname\n$3\nTom'),
        p('这里表示 SET name Tom：*3 代表三个参数（包括 SET），$3 表示后面的 SET 有三个字节，$4 表示 name 有四个字节，最后的 $3 表示 Tom 有三个字节。恢复时 Redis 解析协议并执行命令。'),
        note('混合持久化模式下，AOF 基础部分也可能使用 RDB 格式，不能认为所有版本的 AOF 文件全部都是纯文本形式的命令日志。')),
      sub('AOF 重写期间命令可能会写入两次，会造成什么影响？',
        p('不会因为这种双写设计而导致命令在恢复时被重复执行。以手册中的经典 AOF 为例，重写期间同一条增量命令分别进入两个去向：一份留在当前仍在使用的旧 AOF，另一份留在重写缓冲区，最终用于补全新 AOF。'),
        table(['去向','目的','恢复时如何使用'],[['旧 AOF','保证切换前旧日志仍可用','切换前使用旧日志'],['重写缓冲区 → 新 AOF','补上 fork 之后的新增命令','切换后使用新日志']]),
        p('例如 fork 时 count 是 3，之后客户端执行 INCR count。旧文件继续记录这次自增，新文件先记录能够得到 3 的基础状态，再追加这一次 INCR。新旧文件互相独立，完成原子切换后只按照有效日志恢复，因此最终 count 为 4，而不是把两份日志都重放得到 5。'),
        p('这就是双写的作用：在不中断正常服务的前提下，保证经典 AOF 重写生成的新日志不遗漏重写期间的修改。'))
    ]
  }
}

export const persistenceFrameworks = {
  10:{
    overall:'分类式表达 + 原理流程式表达',
    diagrams:[
      branch('Redis 持久化方式',node('RDB','状态快照：保存什么、如何触发'),node('AOF','命令日志：如何刷盘、如何重写、如何恢复')),
      ladder(node('RDB 原理','时间点快照 → 文件保存 → 加载恢复'),node('RDB 触发','手动 SAVE / BGSAVE；配置、全量复制、正常关闭')),
      chain('详细介绍 AOF 时',node('写入原理','缓冲区、命令重放'),node('刷盘策略','write / fsync'),node('重写机制','基础状态 + 增量'),node('细节追问','RESP、双写不重复')),
      chain('解释经典 AOF 重写的工作流程',node('fork 子进程'),node('生成新文件'),node('补充增量'),node('原子替换'))
    ],
    training:'先分类，再解释机制；遇到原理追问时切换为过程式表达。',
    explanation:['不要一开始就讲 fsync 或 fork。先明确 RDB 保存状态、AOF 记录操作，再进入两种方案各自的细节。','讲执行过程时要有明确的因果关系：为什么需要重写 → 重写期间有什么并发问题 → 如何保留增量 → 为什么新旧文件不会被一起执行。'],
    general:'总体分类 → 各自原理 → 关键流程与配置 → 边界与追问'
  }
}
