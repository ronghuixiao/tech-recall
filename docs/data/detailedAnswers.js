// 内容依据《面渣逆袭 Redis 篇 V2.0》第5—50页，按原题与追问重新组织。
// 示例为便于理解的等价学习示例；不逐字转载 PDF。
const p = text => ({kind:'p',text})
const list = (...items) => ({kind:'list',items})
const table = (headers,rows) => ({kind:'table',headers,rows})
const code = (lang,text) => ({kind:'code',lang,text})
const flow = (caption,...nodes) => ({kind:'flow',caption,nodes})
const note = text => ({kind:'note',text})
const sub = (title,...blocks) => ({title,blocks})
export const detailedAnswers = {
1:{
 method:'定义题 + 对比分析题。我们可以按照“基本概念 → 区别比较 → 项目应用 → 部署方式 → 高可用”的层次进行回答。先让面试官知道 Redis 是什么，再从三个相同维度对比 MySQL，最后联系实际业务和部署方案。',
 sections:[
 sub('什么是 Redis？',p('Redis 是一种基于键值对的非关系型数据库，主要将数据存放在内存中，因此具备很高的读写性能。'),p('除此之外，Redis 支持多种数据类型，能够针对不同业务选择合适的数据组织方式，也支持持久化，将数据保存到磁盘，在服务重启后恢复。实际开发中经常用它实现热点数据缓存、排行榜、接口限流和分布式锁。'),flow('键值对的直观理解',['Key：user:1','唯一标识'],['Value','用户信息 / 字符串 / 集合等'])),
 sub('Redis 和 MySQL 的区别？',p('我主要从三个方面介绍它们的区别。'),list('数据模型：Redis 是非关系型数据库，以 Key-Value 的方式组织数据；MySQL 是关系型数据库，以行和列构成表。','存储方式：Redis 主要基于内存，MySQL 主要依靠磁盘持久存储，同时会利用内存缓存提高性能。','应用场景：Redis 更适合高频访问、低延迟的业务；MySQL 更适合需要持久保存、复杂查询和事务处理的业务。'),table(['对比维度','Redis','MySQL'],[['数据模型','键值对','关系表'],['存储介质','主要是内存','磁盘持久存储 + 内存缓存'],['应用场景','缓存、计数、排行','复杂查询、事务、主数据存储']]),p('实际开发中，两者一般配合使用。MySQL 作为主要数据存储，Redis 作为缓存：读请求先查 Redis，命中就直接返回；未命中就查 MySQL，再将结果写回 Redis。这样可以减少数据库访问压力，提高整体响应速度。'),flow('缓存未命中的读取链路（命中时直接返回）',['业务请求','查询 Redis'],['Redis 未命中','访问 MySQL'],['数据库返回','回填 Redis，再响应'])),
 sub('项目里哪里用到了 Redis？',p('回答项目题时，不只是列举使用场景，而要说明：业务需求是什么、选择了哪种数据类型、为什么选择它。面渣手册的技术派项目中有以下几种典型应用。'),table(['业务场景','Redis 类型 / 机制','选择理由'],[['用户活跃排行榜','ZSet','按活跃分数排序'],['作者白名单','Set','集合成员判断'],['用户登录 Session','String','按会话标识快速获取登录状态'],['站点地图 SiteMap','Hash','字段级存储和访问'],['热点文章缓存重建','分布式锁 + Lua','避免大量并发同时回源']]),p('例如热点文章缓存失效时，如果所有请求都查询 MySQL，数据库会瞬间承受大量压力。可以让一个请求持有锁并重建缓存，其余请求等待或重试，从而降低击穿风险。'),note('这些是手册中的项目案例，面试时要替换成自己实际做过的业务，不要把案例说成亲身经历。')),
 sub('部署过 Redis 吗？',p('可以根据自己的经历从本地部署、生产单机部署或 Docker 部署三个层次介绍。'),list('本地部署：下载并安装 Redis，运行 redis-server，再通过 redis-cli 连接测试。','生产单机：源码编译安装后修改 redis.conf，重点设置访问范围、密码、内存限制、淘汰策略和持久化。','Docker 部署：通过 Redis 镜像启动容器，映射端口并按需要设置配置文件及数据目录。'),code('shell','make && make install\nredis-server redis.conf'),code('redis.conf','bind 127.0.0.1\nrequirepass YOUR_PASSWORD\nmaxmemory 4gb\nmaxmemory-policy allkeys-lru\nappendonly yes'),code('shell','docker run -d --name redis -p 127.0.0.1:6379:6379 redis:7.0-alpine'),note('配置是手册部署案例的本地演示写法；真实环境按网络和认证要求配置，不直接暴露公网。')),
 sub('Redis 的高可用方案有部署过吗？',p('主要可以从主从复制、哨兵和 Cluster 三种方案来介绍。主从复制让从节点保存主节点的副本，能够分担读请求，但仅使用主从时，故障切换通常需要人工处理。哨兵建立在主从复制之上，负责监控以及自动故障转移。Cluster 进一步将数据分散到多个主节点，解决单机容量和写入扩展问题。'),table(['方案','核心能力','典型拓扑'],[['主从复制','数据冗余、读扩展','一主多从'],['哨兵','监控、自动故障转移','一主两从 + 三个 Sentinel'],['Cluster','槽位分片、水平扩展、故障转移','三主三从']]),flow('哨兵故障转移',['主节点故障','Sentinel 持续检测'],['哨兵协商','选出执行切换的哨兵'],['提升从节点','其他副本跟随新主']),code('redis.conf','replicaof 192.168.1.10 6379\nsentinel monitor mymaster 192.168.1.10 6379 2\nsentinel down-after-milliseconds mymaster 5000\nsentinel failover-timeout mymaster 60000\nsentinel parallel-syncs mymaster 1'),p('上面 replicaof 是从节点配置，其余 sentinel 指令写在哨兵配置中。Cluster 则可在六个已配置集群模式的实例上创建三主三从的集群，由主节点分配 16384 个槽。'),code('shell','redis-cli --cluster create 127.0.0.1:7000 127.0.0.1:7001 127.0.0.1:7002 127.0.0.1:7003 127.0.0.1:7004 127.0.0.1:7005 --cluster-replicas 1'))
 ]},
2:{
 method:'分类列举题。按照“应用场景 → 实现方式 → 解决问题”的固定结构，从缓存、排行榜、分布式锁和接口限流四个方面依次展开。',
 sections:[
 sub('缓存',p('首先是缓存。对于文章详情、商品信息和用户信息等高频访问数据，可以把查询结果放到 Redis 中，并设置合理的过期时间。之后的读请求直接访问 Redis，缓存未命中才访问数据库并回填。这样可以减少数据库查询次数，提高响应速度。'),flow('缓存未命中的工作链路',['读请求','查询 Redis'],['未命中','查数据库'],['查询成功','回填并返回']),note('过期时间可以限制旧缓存保留的时间，并非单独就能保证缓存与数据库完全一致。')),
 sub('排行榜',p('其次是排行榜。Redis 的有序集合 ZSet 可以维护成员和分数，按照 score 排序，因此非常适合积分榜、热搜榜和活跃榜。业务发生变化时更新对应成员的分数，需要展示时只取排名靠前的 N 个成员。'),code('redis','ZADD ranking 100 alice 80 bob\nZINCRBY ranking 20 bob\nZREVRANGE ranking 0 9 WITHSCORES'),table(['成员','分数'],[['alice','100'],['bob','100']])),
 sub('分布式锁',p('第三个场景是分布式锁。当多个服务实例可能同时操作共享资源时，可以使用 Redis 的条件写入，使同一时刻只有成功获取锁的客户端进入临界区。加锁时要同时设置过期时间，防止客户端异常退出后锁一直无法释放。任务可能超时的场景，可以使用 Redisson 的续期机制。'),code('redis','SET lock:article:1 unique_token NX EX 30'),p('NX 表示键不存在时才允许写入，EX 表示锁的存活时间。释放时应比较唯一标识，确认锁属于自己再删除；这两步应原子执行。这样既能实现互斥，也可以降低误删其他客户端锁的风险。')),
 sub('接口限流',p('最后是接口限流。秒杀等场景下，如果请求量突然增加，可以通过 Redis 与 Lua 脚本实现令牌桶。桶中有一定数量的令牌，系统以固定速率补充令牌；每个请求进入时尝试获取一个，拿到令牌才放行，否则拒绝。'),flow('令牌桶算法',['按速率补充','最大容量限制'],['请求到达','尝试取一个令牌'],['有令牌 / 无令牌','放行 / 限流']),p('手册使用 Hash 保存剩余令牌与上次更新时间。Lua 将补充令牌、判断是否放行以及更新状态组合为一次执行，避免多个请求同时消耗同一份令牌。'),code('lua',`local capacity = tonumber(ARGV[1])
local rate = tonumber(ARGV[2])
local now = tonumber(ARGV[3])
local state = redis.call('HMGET', KEYS[1], 'tokens', 'timestamp')
local tokens = tonumber(state[1]) or capacity
local last = tonumber(state[2]) or now
tokens = math.min(capacity, tokens + math.max(0, now-last)*rate)
local allowed = 0
if tokens >= 1 then
  tokens = tokens - 1
  allowed = 1
end
redis.call('HSET', KEYS[1], 'tokens', tokens, 'timestamp', now)
redis.call('EXPIRE', KEYS[1], 3600)
return allowed`),code('java',`// 示例：桶容量 10，每秒补充 2 个令牌
String key = "token_bucket:user:123";
String now = String.valueOf(System.currentTimeMillis() / 1000);
Object allowed = jedis.eval(luaScript, 1, key, "10", "2", now);`),p('令牌桶限制的是长期请求速率，并允许桶内现有令牌带来的短暂突发。'))
 ]},
3:{
 method:'分类列举题 + 选型对比题。先总述五种基本类型和三种扩展类型，再统一按照“类型是什么 → 核心特点 → 使用场景”的结构介绍，最后从读写粒度对比 Hash 和 String。',
 sections:[
 sub('Redis 有哪些数据类型？',p('Redis 常见的五种基本数据类型分别是 String、List、Hash、Set 和 ZSet。此外，手册还介绍了 Bitmap、HyperLogLog 和 GEO 三种扩展功能。'),table(['类型','主要特点','应用场景'],[['String','字符串、数字、二进制','缓存、验证码、计数器'],['List','有序、允许重复、两端操作','任务列表、简单队列'],['Hash','字段与值','对象信息'],['Set','无序、元素不重复','去重、标签、共同好友'],['ZSet','成员唯一，按 score 排序','排行榜'],['Bitmap','以位表示状态','签到、活跃统计'],['HyperLogLog','近似基数统计','独立访客 UV'],['GEO','经纬度与距离查询','附近商家']])),
 sub('详细介绍下 String',p('String 是最基础的类型，能够保存文本、数字以及二进制数据，手册中介绍的单个字符串最大容量为 512 MB。常见的 token、验证码、计数器和序列化对象都可以存为 String。'),code('redis','SET token:123 abc EX 600\nINCR article:views')),
 sub('详细介绍下 List',p('List 是有序的元素列表，可以从头部或尾部插入、删除元素，适用于任务列表或简单的消息队列。'),code('redis','RPUSH tasks task1 task2\nLPOP tasks')),
 sub('详细介绍下 Hash',p('Hash 可以理解为一个包含多个 field-value 的对象，适合保存商品、用户等结构化信息。只需要读取或修改其中某个字段时，不必获取整个对象。'),code('redis','HSET user:1 name Tom age 18\nHGET user:1 age')),
 sub('详细介绍下 Set',p('Set 是不重复的无序集合，支持成员判断、交集和并集。比如两个用户的好友列表分别放在两个 Set 中，求交集即可获得共同好友。'),code('redis','SADD friends:a tom jack\nSADD friends:b jack lucy\nSINTER friends:a friends:b')),
 sub('详细介绍下 ZSet',p('ZSet 同样保证成员唯一，但是每个成员关联一个 score，可以按分数排序并进行范围查询，适合排行榜或优先级队列。'),table(['集合','示例','依据'],[['Set','Alice、Bob','成员是否存在'],['ZSet','Alice:100，Bob:80','成员分数及排名']]),code('redis','ZADD ranking 100 alice 80 bob\nZREVRANGE ranking 0 9 WITHSCORES')),
 sub('详细介绍下 Bitmap',p('Bitmap 利用字符串中的二进制位存放状态，一个对象仅占一个 bit。例如三个用户中，第 0 和第 2 个用户已签到，第 1 个未签到，就可以用 101 表示。'),table(['位偏移','0','1','2'],[['二进制位','1','0','1'],['签到状态','已签到','未签到','已签到']]),p('对于一亿个连续编号用户，理论位空间约为 100,000,000 / 8 / 1024 / 1024 ≈ 11.92 MiB，远比逐个存储完整对象节省空间。'),code('redis','SETBIT signin:today 0 1\nSETBIT signin:today 2 1\nBITCOUNT signin:today')),
 sub('详细介绍下 HyperLogLog',p('HyperLogLog 用于近似统计不重复元素的数量，例如大型网站的 UV。它不保存所有用户 ID，而是通过哈希值的特征推算基数，因此空间开销很小。手册中的稠密结构使用 16384 个桶，每桶 6 bit，约 12 KiB，标准误差约 0.81%。'),table(['元素','哈希位串示意','前导零数'],[['userA','000100…','3'],['userB','001010…','2'],['userC','0000001…','6']]),p('核心思路是把元素哈希为二进制，再分组记录各组的零位统计特征，最后综合估算基数。它提供近似数量，而不能取出具体成员。'),flow('基数估算',['元素哈希','得到位串'],['分桶','记录特征'],['综合估算','近似去重数量']),code('redis','PFADD uv:today userA userB userA\nPFCOUNT uv:today\nPFCOUNT uv:today uv:yesterday')),
 sub('详细介绍下 GEO',p('GEO 用于存储经纬度，可以计算两个位置的距离或查找某个范围内的商家。底层使用 ZSet，通过 Geohash 将经纬度编码成 score。查询附近商家时，先通过编码范围获得候选位置，再计算球面距离进行筛选。'),flow('附近商家查询',['经纬度','Geohash 编码'],['ZSet','范围查询候选'],['距离计算','筛选符合半径的位置']),code('redis','GEOADD shops:geo 116.40 39.90 shop1\nGEOADD shops:geo 116.41 39.91 shop2\nGEODIST shops:geo shop1 shop2 km\nGEORADIUS shops:geo 116.40 39.90 5 km WITHDIST')),
 sub('为什么使用 Hash 而不是 String 序列化存储？',p('主要区别在于读写粒度。如果使用 Hash，可以直接修改对象中的某个字段；如果将整个对象序列化为 String，修改字段时通常要把完整对象取出，反序列化，修改，再重新序列化写回。'),code('java',`// Hash：直接修改字段
jedis.hset("user:1", "age", "19");

// String：读完整对象，修改，写回
String json = jedis.get("user:1");
User user = JSON.parseObject(json, User.class);
user.setAge(19);
jedis.set("user:1", JSON.toJSONString(user));`),table(['维度','Hash','String 序列化'],[['读写粒度','字段级','整个对象'],['修改单字段','直接 HSET','读取和重新写入'],['适用场景','频繁操作个别属性','整体读写对象']]),p('所以如果业务经常局部修改用户属性，我会优先考虑 Hash；如果总是整体读取或替换对象，String 也可以满足需求。'))
 ]},
4:{
 method:'原因分析题。我们可以从数据存储、线程与 IO 模型、底层数据结构三个维度进行回答。每一点都按照“采用了什么机制 → 减少了什么开销 → 带来什么收益”组织语言。',
 sections:[
 sub('基于内存的数据存储',p('首先，Redis 的主要数据读写都在内存中完成。相对于直接读写磁盘，内存访问的延迟更低。因此，很多简单命令不需要等待磁盘 IO，就可以直接取得结果。'),table(['方式','处理链路'],[['Redis 常规读写','网络请求 → 内存数据操作 → 响应'],['直接磁盘读取','请求 → 磁盘访问 → 读取数据 → 响应']])),
 sub('高效的线程与 IO 模型',p('其次，Redis 使用基于 IO 多路复用的事件驱动模型。一个线程可以监听许多客户端连接，当某个连接准备好读写时再处理它，而不需要为每个连接创建一个线程。'),flow('文件事件处理流程',['多个 socket','连接 / 读写事件'],['IO 多路复用','获取就绪事件'],['文件事件分派器','分派对应事件'],['事件处理器','accept / read / write']),p('Redis 根据系统选择合适的实现，例如 Linux 的 epoll、macOS 的 kqueue。早期版本中，连接建立、网络读写和命令执行主要由主线程负责，串行执行避免核心数据结构上的锁竞争和频繁线程切换。'),code('c（简化示例）',`int epfd = epoll_create(1);
struct epoll_event ev, events[MAX_EVENTS];
ev.events = EPOLLIN;
ev.data.fd = listen_sock;
epoll_ctl(epfd, EPOLL_CTL_ADD, listen_sock, &ev);
while (1) {
    int n = epoll_wait(epfd, events, MAX_EVENTS, -1);
    for (int i = 0; i < n; i++) {
        // 处理就绪事件
    }
}`),p('随着并发提高，网络 IO 也可能成为瓶颈。Redis 6.0 将网络 IO 与核心命令执行分开，可让多个 IO 线程分担读写，主线程仍主要串行执行命令。')),
 sub('优化底层数据结构',p('最后，Redis 对底层结构进行了针对性优化。以 String 使用的 SDS 动态字符串为例，它支持动态扩容、预留空间，避免字符串每次增加内容都重新分配内存。这样可以减少分配开销，提高读写效率。'),flow('动态字符串的预留空间',['已有内容','hello'],['预留容量','可追加的空间'],['追加内容','容量足够时不重新分配']),p('因此，Redis 的高性能不是单纯因为内存，而是内存存储、高效事件驱动和数据结构优化共同作用的结果。'))
 ]},
5:{
 method:'原理分析题 + 对比分析题。按照“定义 → 工作原理 → 实现方式 → 区别对比 → 实际例子”展开；对 select、poll、epoll 使用相同的比较维度，避免分别背诵零散定义。',
 sections:[
 sub('什么是 IO 多路复用？',p('IO 多路复用是一种让单个线程能够同时等待多个文件描述符就绪的技术。这里的多路指多个 IO 连接，复用指同一个线程可以负责这些连接。应用将关注的 socket 交给操作系统，系统通知哪些连接具备读写条件，应用再处理实际的数据读写。'),flow('工作原理',['多个客户端','A / B / C'],['多路复用机制','集中等待就绪事件'],['事件处理器','谁就绪就处理谁']),p('可以把它理解为老师在讲台等待学生举手。如果 A 还没写完，但 B、C 已经举手，老师可以先检查 B、C 的答案，而不需要一个个等待。')),
 sub('阻塞 IO 和 IO 多路复用的区别？',p('如果使用单线程阻塞 IO，按 A、B、C 的顺序调用读取操作，一旦 A 没有准备好数据，线程就会等待，后面的 B 和 C 即使有数据也无法及时处理。为每个连接单独创建线程虽然能够并发，但连接数量上升时会带来线程资源和切换开销。'),table(['维度','逐个阻塞读取','IO 多路复用'],[['等待方式','某个连接未就绪就等待','统一等待多个连接'],['处理顺序','受指定读顺序限制','优先处理已就绪连接'],['资源开销','一连接一线程时较高','少量线程管理多个连接']]),p('多路复用解决的是高效等待多个连接的问题，不代表多个 Redis 命令会同时执行，也不代表系统已经替应用完成读写。')),
 sub('select 和 poll 的原理',p('select 将描述符集合用位图表示，每次调用时将集合提交给内核，由内核检查哪些 FD 就绪，返回后应用再检查对应位。其集合大小通常受 FD_SETSIZE 限制，常见为 1024。'),code('c',`fd_set readfds;
FD_ZERO(&readfds);
FD_SET(sockfd, &readfds);
select(sockfd + 1, &readfds, NULL, NULL, NULL);
if (FD_ISSET(sockfd, &readfds)) {
    // 处理读事件
}`),p('poll 改用 pollfd 数组来描述关注的 FD 和事件，因此不再受到 select 固定大小位图的限制，但仍需在每次调用时提交描述符数组，并线性检查就绪项。'),code('c',`struct pollfd fds[1];
fds[0].fd = sockfd;
fds[0].events = POLLIN;
poll(fds, 1, -1);
if (fds[0].revents & POLLIN) {
    // 处理读事件
}`)),
 sub('epoll 的原理',p('epoll 是 Linux 下的事件通知机制。它不要求每次等待时重新提交全部关注的 FD，而是提前通过 epoll_ctl 注册。内核维护注册结构（手册介绍红黑树）与就绪列表；发生事件时对应 FD 进入就绪列表，应用调用 epoll_wait 获取就绪事件。'),flow('epoll 的三个步骤',['epoll_create','创建实例'],['epoll_ctl','注册关注的 FD'],['epoll_wait','获取就绪列表']),code('c',`int epfd = epoll_create(1);
struct epoll_event ev, events[MAX_EVENTS];
ev.events = EPOLLIN;
ev.data.fd = sockfd;
epoll_ctl(epfd, EPOLL_CTL_ADD, sockfd, &ev);
while (1) {
    int n = epoll_wait(epfd, events, MAX_EVENTS, -1);
    for (int i = 0; i < n; i++) {
        // 处理 events[i]
    }
}`),p('当存在大量长连接但只有少数连接活跃时，这种设计可以避免每次遍历所有连接的开销。epoll 支持水平和边缘触发；并非完全没有系统调用、结果复制或资源上限。')),
 sub('select、poll、epoll、kqueue 与 IOCP 的区别？',table(['机制','主要系统','核心结构 / 模式','特点'],[['select','多平台','位图','集合大小有限、每次遍历'],['poll','Unix 等','pollfd 数组','不受固定集合大小限制、仍需扫描'],['epoll','Linux','注册结构 + 就绪列表','取得就绪事件'],['kqueue','BSD / macOS','事件队列','类似事件通知模型'],['IOCP','Windows','完成端口','通知异步 IO 已完成']]),p('前三种的核心区别是每次如何传递关注集合，以及如何找到已经就绪的 FD。select 和 poll 每次提交集合并扫描；epoll 提前注册，通过就绪列表返回事件。Redis 可利用平台对应的事件机制高效处理客户端连接。'))
 ]},
6:{
 method:'原因分析题。按照“设计复杂度 → 性能开销 → 性能瓶颈 → 原子性”的顺序回答，最后补充单线程的局限与后续版本演进，体现技术选择背后的权衡。',
 sections:[
 sub('设计简单，降低维护成本',p('首先，单线程让核心命令按照顺序执行，不需要在共享数据结构上设计大量并发锁。因此能够避免核心命令内部因多个执行线程互相竞争造成的竞态和死锁问题，代码也更容易开发和维护。'),flow('命令串行执行',['客户端 A','请求'],['命令队列','按顺序处理'],['主线程','执行 A → 执行 B'])),
 sub('减少线程切换和锁竞争',p('其次，多线程并不意味着一定更快。如果多个线程竞争相同的资源，需要额外的同步和调度。Redis 的常见命令比较短小，串行处理反而能够省去很多锁等待和上下文切换的成本。')),
 sub('CPU 通常不是早期主要瓶颈',p('Redis 主要进行内存读写，并且使用 IO 多路复用处理大量并发连接。对于常见的简单命令，网络通信和内存访问往往比复杂 CPU 计算更加重要，因此早期单线程就能获得较高的吞吐量。这个判断不是所有业务的绝对结论，复杂命令仍可能让执行线程成为瓶颈。')),
 sub('单条命令原子性与边界',p('最后，核心命令一次执行完成后才会处理下一条命令，因此普通单条命令具备原子性。例如两个客户端同时发出 INCR，计数会依次加一，不会出现两个客户端读取同一旧值后覆盖对方结果的情况。'),table(['执行方式','客户端 A','客户端 B','最终结果（初值 10）'],[['分开 GET / SET','GET 10，SET 11','GET 10，SET 11','可能为 11'],['原子 INCR','INCR → 11','INCR → 12','12']]),p('但单线程不代表多条命令组成的业务逻辑天然具有原子性，需要使用 Lua 或事务等方式来协调。')),
 sub('后续为什么还会引入多线程？',p('单线程也有局限：遇到大 Key 或耗时命令时，会阻塞后续命令。手册介绍 Redis 4.0 的异步释放机制：先从字典解除键的关联，释放工作量大的对象交给后台线程处理，较小对象仍可同步释放。Redis 6.0 又引入网络 IO 多线程。'),flow('异步释放的逻辑示意',['删除大 Key','解除字典关联'],['判断释放成本','较重的释放任务'],['后台线程','执行内存回收']),code('c（逻辑伪代码）','unlinkKey(key);\nif (freeEffort > threshold && refcount == 1) {\n    scheduleBackgroundFree(value);\n} else {\n    releaseValue(value);\n}'),note('面试时强调：单线程指核心命令执行模型，并不表示整个 Redis 进程不存在后台线程。'))
 ]},
7:{
 method:'技术演进题 + 原理分析题。我们可以按照“引入背景 → 改进方式 → 工作流程 → 性能收益”的递进结构进行回答，重点说明旧方案存在什么问题、新方案如何解决，以及保留了哪些原有设计。',
 sections:[
 sub('为什么引入多线程？',p('随着硬件性能提升和并发请求数量增加，Redis 的网络 IO 逐渐成为高负载场景下的性能瓶颈。'),p('在 Redis 6.0 之前，客户端请求的读取、命令解析、命令执行以及响应发送主要由主线程负责，单个线程无法充分利用多核 CPU 的网络处理能力。'),p('因此，Redis 6.0 引入 IO 多线程，将网络处理和核心命令执行分开，在不改变核心数据操作模型的前提下提高网络吞吐量。')),
 sub('多线程具体用在什么地方？',p('Redis 6.0 将网络 IO 和核心命令执行分离。'),list('网络 IO：多个线程可以协作发送响应，开启相应的读取配置后也可分担读取和协议解析。','命令执行：核心命令仍然主要由主线程串行完成，从而避免核心数据操作中的锁竞争，保留原有的单条命令执行语义。'),table(['处理环节','6.0 之前','6.0 启用相应 IO 线程后'],[['接收连接','主线程','主线程'],['读取请求 / 解析','主线程','IO 线程协作（需开启读配置）'],['核心命令执行','主线程串行','主线程串行'],['写出响应','主线程','IO 线程协作']]),p('所以 Redis 6.0 的多线程并不是让多个命令同时修改同一个数据结构，而是把网络处理工作分摊到多个 CPU 核心。')),
 sub('多线程的工作流程是什么？',p('整个过程可以理解为以下四个阶段：主线程监听连接和就绪事件，按照批次分派网络读任务；IO 线程读取与解析请求，完成后同步；主线程串行执行核心命令并生成响应；再由 IO 线程协作将响应发送给客户端。'),flow('Redis 6.0 IO 线程化（逻辑流程）',['主线程','接收连接、监听事件'],['IO 线程协作','读取请求 / 解析'],['主线程','串行执行命令'],['IO 线程协作','响应写出']),code('c（流程伪代码）',`void eventLoopPhase() {
    // 分配并完成本批次网络读取
    handlePendingReadsWithIOThreads();
    // 主线程处理读取后的命令
    executePendingCommands();
    // 分配网络响应写出
    handlePendingWritesWithIOThreads();
}`),p('上面是根据手册中的事件循环示例重新绘制的逻辑伪代码，并非可直接编译的 Redis 源码。实际线程分派与同步以对应版本实现为准。')),
 sub('如何开启？有什么收益？',p('Redis 6.0 的 IO 多线程通过配置启用，默认仍是单线程网络处理。配置可以指定 IO 线程数量，并选择是否让多线程参与读取。'),code('redis.conf','io-threads 4\nio-threads-do-reads yes'),p('io-threads 指定 IO 线程数；io-threads-do-reads yes 用于启用多线程读取处理。网络写出可以在启用 IO 线程时分担。'),p('收益主要有两个方面：第一，充分利用多核 CPU，提高高并发网络 IO 的处理能力；第二，核心命令仍串行执行，保留以往较简单的并发控制方式。手册将小包、大包的性能提升作为理解材料，具体收益依赖负载和配置，不必背固定倍数。'),note('需要区分：网络 IO 加速不等于命令并行化，耗时命令仍可能阻塞主线程。'))
 ]},
8:{
 method:'分类列举题 + 细节追问题。按照“数据类型 → 常用命令 → 命令作用”的结构进行回答，再针对 SET、SADD 和 INCR 等重要命令展开参数、时间复杂度、原子性与使用场景。',
 sections:[
 sub('Redis 常用命令有哪些？',p('Redis 支持多种数据类型，不同类型有对应的操作命令。我主要按照五种基本数据类型和通用命令进行介绍。'),table(['数据类型','常用命令','作用'],[['String','SET、GET、INCR','设置、获取、递增'],['List','LPUSH、LPOP、LRANGE','插入、弹出、范围查询'],['Hash','HSET、HGET、HGETALL','设置字段、获取字段、获取全部字段'],['Set','SADD、SISMEMBER','添加元素、判断成员存在'],['ZSet','ZADD、ZRANGE、ZINCRBY','添加成员、范围查询、增加分数'],['通用','EXPIRE、TTL、DEL、KEYS / SCAN','过期设置、剩余时间、删除、遍历']]),p('如果面试官继续追问具体命令，可以按下面的详细分类介绍。'),table(['String 命令','作用','示例'],[['SET','设置值','SET name Tom'],['GET','获取值','GET name'],['INCR / DECR','加 1 / 减 1','INCR count'],['INCRBY','增加指定整数','INCRBY views 10'],['APPEND','追加字符串','APPEND log done'],['GETRANGE','获取子串','GETRANGE name 0 2'],['MSET','批量设置','MSET a 1 b 2']]),table(['类型','其他命令及作用'],[['List','RPUSH 尾部加入；RPOP 尾部弹出'],['Hash','HDEL 删除字段'],['Set','SREM 删除成员；SMEMBERS 返回全部成员'],['ZSet','ZREVRANGE 按降序取范围；ZREM 删除成员']]),note('手册列出 KEYS，之前整理时同时保留了 SCAN：大键空间遍历时优先考虑分批扫描，避免 KEYS 全量阻塞。')),
 sub('详细说说 SET 命令',p('SET 用于设置字符串类型的键值。默认会覆盖已有值，还支持设置过期时间、条件写入以及获取原值，因此常用于缓存、分布式锁、Session 等场景。'),code('redis','SET key value [EX seconds | PX milliseconds | EXAT unix-time-seconds | PXAT unix-time-milliseconds | KEEPTTL] [NX | XX] [GET]'),table(['参数','作用'],[['NX','键不存在时才设置'],['XX','键已存在时才设置'],['EX','设置过期时间，单位秒'],['PX','设置过期时间，单位毫秒'],['EXAT / PXAT','指定绝对过期时间戳（秒 / 毫秒）'],['KEEPTTL','保留原有过期时间'],['GET','返回原字符串值']]),p('例如：'),code('redis','SET username "Tom"\nSET username "Tom" EX 60\nSET lock_key unique_token NX EX 30\nSET session:123 session_data EX 1800'),p('第三条命令把条件加锁与设置过期时间合并为一次原子操作，避免分开执行时只获取锁、却因异常没有设置过期时间的问题。锁的释放还要确认持有者身份。')),
 sub('SADD 命令的时间复杂度是多少？',p('SADD 用于向 Set 集合中添加一个或多个成员。如果成员已经存在，不会重复添加，返回值是本次真正新增的成员数量。手册中的复杂度结论是添加 N 个成员为 O(N)，即平均每个成员 O(1)。'),code('redis','SADD fruits apple banana orange\n# 返回 3\nSADD fruits apple pear\n# 返回 1'),p('第二次添加时 apple 已经存在，只有 pear 新增，因此返回 1。')),
 sub('INCR 命令了解吗？',p('INCR 是原子自增命令，每次将指定 key 的整数值加一。如果 key 不存在，先按初始值 0 处理，再加 1，第一次返回 1。已有值必须可以解析为合法整数。'),code('redis','INCR article:views\n# 返回 1\nINCR article:views\n# 返回 2'),p('它常用于访问量、点赞量、分布式 ID 计数等场景，也可以配合过期时间进行固定窗口限流。手册的限流示例是第一次计数时设置 60 秒过期，第 11 次开始拒绝。'),code('lua',`local count = redis.call('INCR', KEYS[1])
if count == 1 then
    redis.call('EXPIRE', KEYS[1], 60)
end
if count > 10 then
    return 0
end
return 1`),p('这里将手册的限流伪代码改写为 Lua 形式，使自增、首次设置过期时间与判断在一次执行中完成。INCR 本身具有原子性，多条独立命令的组合则需要额外保证。'))
 ]},
9:{
 method:'性能分析题。采用“结论先行 → 影响因素 → 验证方法”的结构，先回答大致量级，再强调测试条件，最后介绍如何使用 redis-benchmark 实际验证。',
 sections:[
 sub('单线程 Redis 的 QPS 能达到多少？',p('QPS 指每秒能够处理的请求数量。根据面渣手册引用的基准测试，在普通服务器上，一个 Redis 实例处理简单命令时通常可以达到每秒十万左右的请求量。'),p('这里的十万级是基准环境下的性能量级，并不是任何 Redis 实例都能达到的固定值。面试时应该把测试条件一起说清楚。')),
 sub('哪些因素会影响 QPS？',p('我主要从硬件、网络、命令和数据结构等方面说明。'),table(['因素','影响'],[['硬件配置','CPU、内存等资源影响处理能力'],['网络延迟','网络往返越慢，完成请求耗时越长'],['命令类型','简单 GET/SET 和复杂操作的开销不同'],['数据结构与数据大小','大 Value 或大集合增加操作、传输成本'],['并发及服务配置','并发数和 IO 配置等会改变实际吞吐']]),p('所以实际业务中不能直接将基准测试的结果当作系统容量，还要观察实际数据和请求方式。')),
 sub('如何测试 Redis 的 QPS？',p('Redis 自带 redis-benchmark 工具，可以模拟多个并发客户端向服务端发送请求。手册给出的示例使用 50 个并发客户端、10000 次请求。'),code('shell','redis-benchmark -h 127.0.0.1 -p 6379 -c 50 -n 10000'),table(['参数','含义'],[['-h','服务地址'],['-p','Redis 端口'],['-c','并发客户端数'],['-n','总请求数']]),p('测试结果可以观察每秒完成的请求数。比较两种配置时，应尽量保持命令类型、数据大小和并发条件一致。除了 QPS，也要结合响应延迟进行判断。'),note('压测应在测试实例进行；下方交互是吞吐量的数学估算，不是实测 Redis 的性能。'))
 ]}
}
