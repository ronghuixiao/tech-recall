// 新增知识点时只在此文件追加对象；每个题目独立维护。
export const questions = [
  {
    id: 'redis-001', number: 1, chapter: '基础知识', title: '说说什么是 Redis？',
    type: '定义题 + 对比分析题', method: '先定义，再比较，最后联系应用和部署。',
    source: '《面渣逆袭 Redis 篇 V2.0》第 5–12 页',
    answers: [
      { title: '什么是 Redis？', text: 'Redis 是基于键值对的非关系型数据库，主要在内存中处理数据，提供多种数据类型及可配置的持久化机制，常用于低延迟、高并发的业务。' },
      { title: 'Redis 和 MySQL 的区别？', text: 'Redis 用键值对组织数据，主要基于内存；MySQL 是关系型数据库，主要依靠磁盘持久存储，同时使用内存缓存。前者适合高频缓存与简单操作，后者适合复杂查询、事务和权威数据存储。项目中通常使用 MySQL 作为主要存储、Redis 作为缓存。' },
      { title: '项目里哪里使用 Redis？', text: '例如 String 存热点数据、登录状态和计数；Hash 存对象字段；Set 做去重；ZSet 做排行榜。也可用原子命令或脚本实现限流和分布式锁。面试时只介绍自己真正实践过的场景。' },
      { title: '如何部署 Redis？', text: '单机可直接安装并用 redis-server 启动，也可用 Docker 容器部署。配置时关注访问权限、认证、内存上限、淘汰策略和持久化；不应随意向公网暴露 Redis。' },
      { title: '有哪些高可用方案？', text: '主从复制提供数据冗余、可分担读压力；哨兵在主从基础上提供监控和自动故障转移；Cluster 通过哈希槽实现数据分片及水平扩展，也支持故障转移。' }
    ],
    branches: [
      { label: '基本概念', keywords: ['NoSQL / 键值对','内存、高性能','多种类型、持久化'] },
      { label: '区别比较', keywords: ['数据模型','存储方式','应用场景'] },
      { label: '项目应用', keywords: ['缓存、登录','去重、排行','锁、限流'] },
      { label: '部署方式', keywords: ['直接安装 / Docker','认证、内存配置','持久化'] },
      { label: '高可用', keywords: ['主从复制','哨兵机制','Cluster'] }
    ],
    mnemonic: '概念 → 区别 → 应用 → 部署 → 高可用',
    recall: '介绍一下 Redis，并说明它和 MySQL 的区别、常见业务用途、部署与高可用方案。',
    checks: ['定义和主要特点','三个对比维度','至少两个真实应用','单机部署方式','主从、哨兵、集群的差别']
  },
  {
    id: 'redis-002', number: 2, chapter: '基础知识', title: 'Redis 可以用来干什么？',
    type: '分类列举题', method: '先总述四类用途，再按应用场景 → 实现方式 → 解决问题展开。',
    source: '《面渣逆袭 Redis 篇 V2.0》第 12–16 页',
    answers: [
      { title: '缓存', text: '将高频访问的商品、文章、用户信息等放入 Redis，设置合理 TTL，减少直接访问数据库的次数，提高响应速度。TTL 只限制旧值可能存在的时长，不能单独保证一致性。' },
      { title: '排行榜', text: '通过 ZSet 保存成员与 score，按分数排序并取前 N 名，例如积分榜、热搜榜。' },
      { title: '分布式锁', text: '采用 SET key token NX PX ttl 原子加锁，配合唯一 token、过期时间和 Lua 安全释放，必要时使用 Redisson 续期。用于协调共享资源访问，但需考虑超时及故障风险。' },
      { title: '接口限流', text: '利用 Redis 与 Lua 实现令牌桶：按一定速率补充令牌，请求拿到令牌才执行，从而限制平均请求速率并允许有限突发。' }
    ],
    branches: [
      { label: '缓存', keywords: ['热点数据','合理 TTL','减轻数据库压力'] },
      { label: '排行榜', keywords: ['ZSet','score 排序','TOP N'] },
      { label: '分布式锁', keywords: ['SET NX PX','唯一 token、续期','互斥访问'] },
      { label: '接口限流', keywords: ['Redis + Lua','令牌桶','控制请求流量'] }
    ],
    mnemonic: '缓存 → 排行榜 → 分布式锁 → 接口限流',
    recall: 'Redis 的主要应用场景有哪些？请分别说明实现方式和作用。',
    checks: ['缓存与 TTL','ZSet 与 score','原子加锁','Lua 和令牌桶']
  },
  {
    id: 'redis-003', number: 3, chapter: '基础知识', title: 'Redis 有哪些数据类型？',
    type: '分类列举题 + 选型对比题', method: '按类型 → 核心特征 → 应用场景展开，再对比 Hash 与 String。',
    source: '《面渣逆袭 Redis 篇 V2.0》第 16–25 页',
    answers: [
      { title: '五种经典基本类型', text: 'String 可存文本、数字和二进制数据，用于缓存、验证码、计数。List 有序可重复、可从两端插入弹出，用于简单队列。Hash 是字段和值的集合，适合对象属性读写。Set 无序且不重复，适合去重和共同好友。ZSet 元素不重复、按 score 排序，适合排行榜。' },
      { title: 'Bitmap、HyperLogLog 和 GEO', text: 'Bitmap 用位表示状态，适合签到；HyperLogLog 近似统计不重复元素数量，稠密计数结构约 12 KB、标准误差约 0.81%，适合 UV；GEO 通过地理坐标编码与 ZSet 存储位置，支持距离和附近范围查询。' },
      { title: 'Hash 和 String 序列化如何选择？', text: 'String 存序列化后的整体对象，修改某个字段通常需要读出、解析、更新、再次序列化。Hash 可直接操作字段，减少部分传输与序列化成本。按对象是整体读写还是字段级读写进行选择。' }
    ],
    branches: [
      { label: '五种基本类型', keywords: ['String：缓存 / 计数','List：有序可重复','Hash：对象字段','Set：无序去重','ZSet：score 排名'] },
      { label: '其他功能与类型', keywords: ['Bitmap：位状态','HLL：近似 UV','GEO：地理位置'] },
      { label: '选型比较', keywords: ['String：整体读写','Hash：字段级读写'] }
    ],
    mnemonic: '字符串、列表、哈希、集合、有序集合 → 位图、基数、地理位置 → 对象选型',
    recall: '介绍 Redis 的五种经典基本类型及三种扩展功能，并解释何时选 Hash 而非 String 对象。',
    checks: ['五种基本类型特征','Bitmap/HLL/GEO','Hash 与 String 的读写粒度']
  },
  {
    id: 'redis-004', number: 4, chapter: '基础知识', title: 'Redis 为什么快？',
    type: '原因分析题', method: '从存储、线程与 IO 模型、数据结构三个维度解释原因；每点说明机制、减少的开销与收益。',
    source: '《面渣逆袭 Redis 篇 V2.0》第 27–33 页',
    answers: [
      { title: '基于内存存储', text: 'Redis 的主要数据操作在内存中完成，避开大量磁盘随机访问，降低了读写延迟。' },
      { title: '高效的线程与 IO 模型', text: 'IO 多路复用允许事件循环监听大量客户端并处理就绪事件，不需要为每个连接创建线程。核心命令串行执行，减少锁竞争和线程切换。Redis 6.0 引入可配置的网络 IO 多线程，提高网络吞吐能力，核心数据操作仍主要串行。' },
      { title: '优化底层数据结构', text: '例如 SDS 记录长度并支持预分配和动态扩容，减少频繁分配；哈希表、跳表及紧凑编码按场景提高查询、插入或范围访问效率。' },
      { title: '注意边界', text: '单线程指核心命令执行，并不等于 Redis 只有一个线程。慢命令或大 Key 仍会阻塞命令处理；后台持久化与异步任务可能由子进程或后台线程承担。' }
    ],
    branches: [
      { label: '内存存储', keywords: ['主要内存读写','减少磁盘访问'] },
      { label: '线程与 IO 模型', keywords: ['IO 多路复用','串行命令执行','6.0 IO 多线程'] },
      { label: '底层数据结构', keywords: ['SDS、哈希表、跳表','提高操作效率'] }
    ],
    mnemonic: '内存快、IO 省、结构优',
    recall: 'Redis 为什么快？请用因果关系解释每项技术减少了什么开销。',
    checks: ['内存访问优势','IO 多路复用','核心命令串行','6.0 网络 IO','优化数据结构'],
    demo: 'io'
  },
  {
    id: 'redis-005', number: 5, chapter: '基础知识', title: '能详细说一下 IO 多路复用吗？',
    type: '原理分析题 + 对比分析题', method: '定义 → 工作原理 → 实现方式 → 区别对比。',
    source: '《面渣逆袭 Redis 篇 V2.0》第 34–41 页',
    answers: [
      { title: '基本定义', text: 'IO 多路复用使一个线程可以同时等待多个文件描述符（FD）就绪。操作系统通知应用某些 socket 可读或可写，应用再执行实际读写。无需为每个连接设置独立线程。' },
      { title: '阻塞 IO 与多路复用', text: '单线程逐个阻塞读取时，第一个连接没数据就可能卡住；多路复用集中等待多个连接，处理先就绪的事件。这不是同时执行所有命令，也不是自动完成数据读写。' },
      { title: 'select 与 poll', text: 'select 以位图表示关注的文件描述符，常见 FD_SETSIZE 为 1024，每次调用提交集合并检查就绪项。poll 改为 pollfd 数组，不受 select 固定集合大小限制，但仍需每次传入并扫描。' },
      { title: 'epoll', text: 'Linux 的 epoll 通过 epoll_ctl 注册兴趣事件，epoll_wait 返回就绪事件，不必每次提交或扫描全部 FD。仍有系统调用和结果复制，适合连接多而活跃比例低的场景，数量受系统资源限制。' },
      { title: '其他机制', text: 'kqueue 用于 BSD/macOS 的事件通知。Windows IOCP 是异步完成通知机制，和 epoll 的就绪通知不同。' }
    ],
    branches: [
      { label: '基本定义', keywords: ['一个线程','多个 FD','通知就绪事件'] },
      { label: 'select', keywords: ['位图','固定集合限制','遍历集合'] },
      { label: 'poll', keywords: ['数组','无 select 式上限','遍历集合'] },
      { label: 'epoll', keywords: ['提前注册','就绪列表','获取就绪事件'] },
      { label: '其他', keywords: ['kqueue','IOCP：完成通知'] }
    ],
    mnemonic: 'select 用位图，poll 用数组，epoll 看就绪。',
    recall: '解释 IO 多路复用，并从数据结构、数量限制和获取就绪事件的方式对比 select、poll 与 epoll。',
    checks: ['一个线程多个 FD','阻塞与就绪的区别','select 位图','poll 数组','epoll 注册与就绪列表','IOCP 完成通知'],
    demo: 'io'
  },
  {
    id: 'redis-006', number: 6, chapter: '基础知识', title: 'Redis 为什么早期选择单线程？',
    type: '原因分析题', method: '设计复杂度 → 性能开销 → 性能瓶颈 → 原子性。',
    source: '《面渣逆袭 Redis 篇 V2.0》第 42–43 页',
    answers: [
      { title: '简化设计', text: '核心命令顺序执行，不必在每个核心数据操作中处理多线程共享资源的复杂竞态和同步。' },
      { title: '降低开销', text: '减少核心命令执行时的锁竞争及线程上下文切换。' },
      { title: 'CPU 通常不是主要瓶颈', text: '大部分常见命令是快速的内存操作，网络 IO 和内存访问更可能成为瓶颈；配合 IO 多路复用，单线程也可处理大量连接。' },
      { title: '单条命令原子性', text: '普通核心命令执行时不会被其他客户端命令插入，但 GET 后 SET 等多条命令组合并不具有同样的原子性，可用事务或 Lua 等机制协调。Redis 还有后台任务，并不是整个进程只有一个线程。' }
    ],
    branches: [
      { label: '设计简单', keywords: ['顺序执行','减少加锁','避免竞态'] },
      { label: '减少开销', keywords: ['锁竞争','上下文切换'] },
      { label: '性能瓶颈', keywords: ['内存访问','网络 IO','多路复用'] },
      { label: '原子性', keywords: ['命令串行','单条命令原子性'] }
    ],
    mnemonic: '设计简单、开销少、CPU 通常非瓶颈、单条命令原子化。',
    recall: 'Redis 为什么早期选择单线程？单线程是否意味着所有操作组合都具有原子性？',
    checks: ['设计复杂度','同步与切换开销','实际性能瓶颈','命令原子性边界'],
    demo: 'atomic'
  },
  {
    id: 'redis-007', number: 7, chapter: '基础知识', title: 'Redis 6.0 使用多线程是怎么回事？',
    type: '技术演进题 + 原理分析题', method: '旧方案瓶颈 → 新方案改进 → 工作流程 → 改进收益。',
    source: '《面渣逆袭 Redis 篇 V2.0》第 44–46 页',
    answers: [
      { title: '引入背景', text: '高并发连接下网络读取、协议解析和响应写出可能成为瓶颈，单核的网络处理能力限制吞吐。' },
      { title: '职责分离', text: 'Redis 6.0 支持可配置的 IO 多线程，多个线程分担网络写出，开启 io-threads-do-reads 后也可分担读取与解析。核心命令仍在主线程串行执行。' },
      { title: '工作流程', text: '可以简化为监听连接和就绪事件、分派网络读取、主线程执行命令、协作写出响应。图中是逻辑分工，实际实现存在批量分派和阶段同步，不是两个独立线程池。' },
      { title: '收益和边界', text: '充分利用多核 CPU，提高网络吞吐，同时保留核心命令串行的优势。多线程不会消除大 Key 和慢命令造成的执行线程阻塞。' }
    ],
    branches: [
      { label: '引入背景', keywords: ['网络 IO 瓶颈','多核利用不足'] },
      { label: '改进方式', keywords: ['网络 IO 多线程','命令执行串行'] },
      { label: '工作流程', keywords: ['读取与解析','主线程执行','响应写出'] },
      { label: '性能收益', keywords: ['利用多核','提升网络吞吐','保留串行语义'] }
    ],
    mnemonic: '网络多线程，命令仍串行。',
    recall: 'Redis 6.0 为什么使用多线程？哪些环节可以多线程，哪些环节仍是单线程？',
    checks: ['网络瓶颈','IO 与核心命令职责','可配置读写','保留串行语义','长命令仍可能阻塞'],
    demo: 'threads'
  },
  {
    id: 'redis-008', number: 8, chapter: '基础知识', title: '说说 Redis 的常用命令（补充）',
    type: '分类列举题 + 细节追问题', method: '数据类型 → 常用命令 → 作用；重点命令再按参数、原理、场景解释。',
    source: '《面渣逆袭 Redis 篇 V2.0》第 46–49 页',
    answers: [
      { title: '五种类型和通用命令', text: 'String：SET、GET、INCR；List：LPUSH、LPOP、LRANGE；Hash：HSET、HGET、HGETALL；Set：SADD、SISMEMBER；ZSet：ZADD、ZRANGE、ZINCRBY；通用：EXPIRE、TTL、DEL、SCAN。生产中避免用 KEYS 全量扫描大键空间。' },
      { title: 'SET 参数', text: 'NX 仅当键不存在时设置，XX 仅当键存在时设置，EX 指定秒级 TTL，PX 指定毫秒级 TTL。SET lock_key unique_token NX PX 30000 将条件写入和过期原子化，是简单锁的基础。' },
      { title: 'SADD', text: '向集合添加成员，重复成员不会重复保存。常见哈希表编码下添加单个成员平均 O(1)，添加 N 个平均 O(N)，其他紧凑编码的实际成本可能不同。' },
      { title: 'INCR', text: '原子递增一个整数值，不存在时以 0 为初始值后递增。非合法整数或溢出会报错。适合计数等场景。' }
    ],
    branches: [
      { label: 'String', keywords: ['SET','GET','INCR'] },
      { label: 'List', keywords: ['LPUSH','LPOP','LRANGE'] },
      { label: 'Hash', keywords: ['HSET','HGET','HGETALL'] },
      { label: 'Set', keywords: ['SADD','SISMEMBER'] },
      { label: 'ZSet', keywords: ['ZADD','ZRANGE','ZINCRBY'] },
      { label: '通用', keywords: ['EXPIRE / TTL','DEL','SCAN'] }
    ],
    mnemonic: '按类型记命令；NX 不存在，XX 已存在，EX 秒，PX 毫秒；INCR 原子递增。',
    recall: '列举 Redis 各类型常用命令，补充 SET 参数、SADD 时间复杂度以及 INCR 的原子性。',
    checks: ['五类命令','通用命令','NX/XX/EX/PX','SADD 平均复杂度','INCR 及初始值'],
    demo: 'set'
  },
  {
    id: 'redis-009', number: 9, chapter: '基础知识', title: '单线程的 Redis QPS 能到多少？（补充）',
    type: '性能分析题', method: '先给性能量级，再限定测试条件、介绍影响因素和验证方法。',
    source: '《面渣逆袭 Redis 篇 V2.0》第 50 页',
    answers: [
      { title: '性能量级', text: 'QPS 表示每秒处理的请求数量。在普通服务器、简单 GET/SET 的典型基准环境下，一个 Redis 实例可能达到十万级 QPS。这是量级而非固定保证。' },
      { title: '影响因素', text: 'CPU、内存、网络 RTT、并发连接、命令复杂度和 Value 大小都会影响结果。持久化、Pipeline、IO 线程配置也会改变吞吐和延迟。' },
      { title: '测试方法', text: '可用 redis-benchmark -h 127.0.0.1 -p 6379 -c 50 -n 100000 -t get,set，调整 -c 并发、-n 数量、-d 数据大小、-P Pipeline 等参数。应在测试实例上测试，并观察吞吐量和 P95/P99 延迟，而不只看 QPS。' }
    ],
    branches: [
      { label: '性能量级', keywords: ['十万级 QPS','非固定指标'] },
      { label: '影响因素', keywords: ['硬件配置','网络通信','命令复杂度','服务端配置'] },
      { label: '测试方法', keywords: ['redis-benchmark','并发、请求数','吞吐与延迟'] }
    ],
    mnemonic: '十万量级、四类因素、真实压测。',
    recall: '单线程 Redis 的 QPS 能达到多少？为什么没有固定值？如何进行性能测试？',
    checks: ['十万量级的限定条件','四类影响因素','redis-benchmark','吞吐与响应延迟'],
    demo: 'qps'
  }
]
