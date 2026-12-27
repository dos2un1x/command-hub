# 命令速查栈(多分支)

Linux / Windows / macOS / Kubernetes / DevOps / 排障 / 安全 / 云平台 / 数据工程 / 编程语言 / 可观测性 / 网络工程 / 虚拟化与私有云 / 指南 / 中间件 / 教程 / AI 与 MLOps / AI 安全 / Office / SQL / 测试与质量 二十一分支速查栈。支持多分支切换,新增分支不需要改代码。

当前版本:`v4.0.1`([Release Notes](https://github.com/dos2un1x/command-hub/releases/tag/v4.0.1))。本版本新增 AI 安全分支 `aisafety`(11 个分类、88 页)与指南三件套。全站 21 个分支、186 个分类、2,870 个内容页。

## 快速开始

需要 Node.js 22 及以上版本。

```bash
npm install
npm run build      # 构建到 build/
```

本地预览:

```bash
npx serve build     # 或 python3 -m http.server -d build 8000
```

### 内容源是私有子模块

`command/` 是私有仓库 `dos2un1x/command` 的 git submodule。公开 clone 只包含站点代码；没有该仓库读取权限时，`npm run build` / `npm run verify` 会提示初始化子模块并停止。

有权限的人首次拉取后执行:

```bash
git submodule update --init --recursive
```

也可以直接 `git clone --recurse-submodules git@github.com:dos2un1x/command-hub.git`。

内容变更在 `command/` 子模块内提交并推送，然后在 `command-hub` 提交更新后的子模块指针:

```bash
git -C command add .
git -C command commit -m "content: ..."
git -C command push

git add command
git commit -m "chore(content): 更新 command 子模块"
```

GitHub Actions 用只读 Deploy Key 拉取该子模块；没有权限的公开贡献者可以运行 `npm test`，但不能完整构建。站点发布后的 HTML/搜索索引仍然是公开的，私有化保护的是 Markdown 源与提交历史。

## 目录结构

```
command/<分支>/<slug>.md   内容源(Markdown,私有子模块)
branches.json              分支注册表
template/                  EJS 模板
template/snake.ejs         贪吃蛇小游戏页(非命令页)
template/tetris.ejs        俄罗斯方块小游戏页(非命令页)
template/review.ejs        每日复习页
template/diagnose.ejs      故障诊断向导页
assets/                    CSS / JS / 数据源
assets/data/diagnose.json  诊断向导决策树数据
assets/js/snake-core.js    贪吃蛇纯逻辑(可单测)
assets/js/tetris-core.js   俄罗斯方块纯逻辑(可单测)
assets/js/visits-core.js   访问统计纯逻辑(可单测)
assets/js/visits.js        访问统计上报与首页渲染
server/visit.php          访问统计接口(PHP + SQLite/MySQL,虚拟主机可用)
server/config.sample.php  访问统计配置模板(复制为 config.php)
server/schema.sql         访问统计 MySQL 表结构(可选)
test/                      单测(node --test)
test/php-mysql.Dockerfile  MySQL 集成测试用的 PHP 镜像
scripts/                   构建与校验脚本(scripts/lib/ 为公共解析与 SEO 逻辑)
build/                     构建产物(gitignore)
deploy/                    本地部署状态与日志(gitignore)
public/  public.zip        发布暂存与打包产物(gitignore,由 npm run package 生成)
```

## 首页

`template/index.ejs` 渲染二十一分支入口,采用蓝紫渐变、圆角卡片与胶囊式分支标签,让首页到内页的过渡保持连续。页面包含品牌文字标识、分支切换、全局搜索、条目/分支/分类统计、按目的进入的“我想…”(查命令 / 学一个领域 / 排故障 / 上线服务 / 跟着向导查)五张场景卡与“每日复习”“故障诊断向导”入口、二十一个分支索引卡(名称、描述、分类与条目数)、跨分支高频入口,以及首屏可见的“小彩蛋”游戏入口。样式集中在 `assets/css/index.css` 的首页段落;分支卡片与计数由构建参数 `branchCards` 注入,配置了 `learningPath` 的分支页顶部会注入学习路径入口。

首页不按单一命令栈组织,而是把 Linux、Windows、macOS、Kubernetes、DevOps、排障、安全、云平台、数据工程、编程语言、可观测性、网络工程、虚拟化与私有云、指南、中间件、教程、AI 与 MLOps、Office、SQL、测试与质量作为二十个并列入口;页脚保留“全部条目”“故障诊断向导”“每日复习”、收藏提示、备案号与署名。

## 学习层

站点在“查”之外提供一条“学”的路径,相关页面集中在指南分支的“学习路径”类目:

- `/guide/learning-paths.html`:总入口,列出 22 条学习路径、4 条岗位路径、20 个心智模型和 47 个故障演练,并给出六周推进建议;技术选型从 `technology-selection-map` 的七条决策树进入。
- 学习路径:多数领域 4 个阶段,SQL 与虚拟化路径为 5 个阶段,每阶段含阅读顺序(通常 7–13 个真实站内链接)、动手任务和过关标准,如 `linux-learning-path`、`k8s-learning-path`;另有可观测性、数据库、网络三条跨域路径。
- 心智模型:每个领域一页,只讲 5–7 个核心概念和它们的关系,如 `linux-mental-model`、`observability-mental-model`。
- 故障演练:教程分支 `lab` 类目的 47 页(12 个基础、10 个进阶、13 个变更/恢复,以及 12 个安全/云平台专项),在 kind、Docker Compose 或临时目录里注入故障,按“观察 → 判断 → 修复 → 复盘”练习,不碰生产;其中 13 个变更/恢复演练覆盖 K8s 升级、证书轮换、数据库切换、etcd 快照恢复、区域故障、Redis 切换、Kafka broker 替换、备份恢复验证、Velero 恢复、PostgreSQL PITR、Kafka 恢复、Elasticsearch 恢复和 DNS 提供商切换;安全/云平台专项覆盖安全检测、Web 靶场、K8s 安全、mTLS、SIEM 管道、事件响应、云 VPC、对象存储、托管 K8s、Serverless、云成本与云迁移;`lab-learning-path` 给出四周基础计划和进阶插入方式;各 Lab 的实际执行程度、验证限制和下一批计划见 [LAB-SMOKE-STATUS.md](LAB-SMOKE-STATUS.md)。
- 故障复盘:排障分支的 15 篇匿名化合成案例(如 `incident-dns-ndots`、`incident-etcd-quorum`),按“现象 → 时间线 → 影响面 → 误导线索 → 根因 → 修复 → 预防”展开,用于练习从错误线索中收敛。
- 恢复 Runbook:指南分支的 `runbook-etcd-restore`、`runbook-velero-restore`、`runbook-postgres-pitr`、`runbook-kafka-restore`、`runbook-es-restore`、`runbook-k8s-upgrade`、`runbook-cert-rotation`、`runbook-db-failover`、`runbook-redis-failover`、`runbook-kafka-broker-replace`、`runbook-dns-failover`、`runbook-backup-restore-verification`,按“前置检查 → 恢复步骤 → 验证 → 失败回滚”组织;新增页面均从事故响应手册、排障学习路径和灾难恢复页手工入链,其中升级、证书、切换、etcd 恢复和区域综合演练有对应的 `lab-*` 演练页。
- 平台生命周期:`platform-lifecycle-matrix` 汇总操作系统、Kubernetes 与 DevOps 工具的支持窗口和升级节点;`version-eol-matrix` 继续维护 K8s/AI/中间件的版本与 EOL。
- 速查与快捷键:`cheatsheet-index` 按系统、K8s、网络、数据库、DevOps、安全和 AI 汇总 43 张速查表;`shortcuts-overview` 汇总 Windows、macOS、Linux 桌面、终端、浏览器、VS Code 和 Office 七类快捷键；指南分支保留三件套总表，Office 分支另有 Word、PowerPoint 与 Excel 的快捷键专题页。
- 公开事故复盘:指南分支收录 AWS S3 2017、GitLab 2017、GitHub 2018、Cloudflare 2019/2020、CircleCI 2023、Slack 2021、Datadog 2023、Roblox 2021、Facebook 2021、Google Cloud 2019、AWS Kinesis 2020 共 12 篇摘要与检查清单,事实以原始报告为准;`public-postmortem-index` 按根因分组,把事故、教训和对应 Runbook 串起来。
- 精确错误页:排障分支覆盖 `x509`、`connection reset`、`context deadline exceeded`、`i/o timeout`、`TLS handshake timeout` 等精确报错;Windows/macOS 排障单独成类。
- 企业运维:Windows 侧新增 WinRM、GPO 诊断、AD 复制排障、Defender/Intune;macOS 侧新增 MDM、FileVault、钥匙串,覆盖注册、策略下发、复制健康和凭据管理。
- 读完自测:全部 2,870 个页面在页尾有 3 道自测题,答案折叠;`/review.html` 从全站 8,609 道题中抽题,支持按分支筛选、只练错题、连续答对两次移出随机池、每日一题和掌握进度。
- 版本与生命周期:指南分支的 `version-eol-matrix` 集中记录 Kubernetes、AI 推理与中间件的当前版本、EOL/归档状态和迁移建议;`npm run freshness` 负责检查这些页面的最后核对日期。该页的表格由 `assets/data/version-eol.json` 生成,`npm run version-table:check` 校验源数据与页面一致。
- 主题入口:指南分支新增 `nginx-hub`、`kafka-hub`、`postgres-hub`、`mysql-hub`、`redis-hub`、`security-hub`、`cloud-hub`、`data-engineering-hub`、`programming-hub`、`observability-hub`,把跨分支的命令、排障、教程、恢复手册和选型页集中到一个入口;`cloud-equivalence` 对照 AWS/Azure/GCP/阿里云/腾讯云/华为云的常用服务,`common-ports` 收常用端口与防火墙注意项。
- 结构化速查:`error-code-index` 增加 HTTP、Linux errno、MySQL 与 PostgreSQL 错误码表,数据在 `assets/data/error-codes.json`;`cloud-equivalence`、`common-ports` 与主题 Hub 由 `assets/data/*.json` 生成,`npm run data-pages:check` 校验一致性;版本表与错误码表分别用 `npm run version-table:check`、`npm run error-codes:check` 校验。
- `/diagnose.html`:10 棵可点击的故障决策树,覆盖 502/504、Pod Pending/CrashLoop、磁盘满/inode、DNS/网络、CPU/负载、数据库连接/慢查询,以及 TLS/证书、K8s 调度与驱逐、数据库复制延迟、磁盘空间与 IO;每步给出引导问题、验证命令和对应条目。

## 详情页阅读体验

- 长页目录:正文达到 8,000 字时,在标题与简介之后自动插入本页目录,锚点直接跳到对应章节;短页不显示,避免噪声。
- 相关命令:自动推荐按“同分类同前缀 → 同分类 → 同前缀 → 字母序邻居”排序,以卡片形式展示命令名、所属分支与一句话说明,比纯字母邻居更贴近当前主题;累计核对 590 个高频页,为其中 583 页补齐 4–6 条跨工具链的手工相关命令。2026-12 又把 248 个 Linux 长尾页的字母邻居链接替换为语义相近的页面,内容报告中的相关区块覆盖为 Linux 98%、其余分支 100%;14 个低置信度页面回退到自动推荐。
- 面包屑、上一条/下一条与手工维护的 `## 相关命令` 区块保持原样;页面已有手工相关命令时不再叠加自动推荐。版本敏感页显示“版本信息最后核对”日期。
- 分类页会显示“先读这三篇”,由 `assets/data/category-featured.json` 配置;构建期校验 slug 必须属于该分类,写错直接失败。
- 搜索支持别名(如 `k8s` → kubectl、`ripgrep` → rg、`fdfind` → fd),配置在 `assets/data/search-aliases.json`。
- 命令页底部有“遇到问题?”入口,按 `assets/data/troubleshoot-links.json` 链到对应排障页;顶部按分支显示“系统学习”入口。

新增工具或概念页时,建议在页尾补 `## 读完自测`;学习路径、心智模型和故障演练的写法见 CONTRIBUTING。所有内容页的站内链接统一用相对路径(`../k8s/pod.html`),因此 `public/` 可以在站点根、子路径或本地 `file://` 下直接预览。

## Windows、macOS、Vim 与快捷键

- **Windows 分支**:CMD 文件/系统/网络命令、21 个 PowerShell 核心 cmdlet、WSL 与 `wslconfig`,以及 Windows Server/AD 的 `dcdiag`、`repadmin`、`dsquery`、`diskpart`、`wbadmin` 等;企业场景补充 `winrm`、`gpo-diagnostics`、`ad-replication`、`defender-intune`;WSL 补充 GPU、systemd、网络与 Docker,PowerShell 补充事件日志/CIM/CSV/对象比较,Server 补充 `certutil` 与 BitLocker。系统操作、注册表、防火墙、计划任务、更新、磁盘、恢复、远程桌面和用户账户放在指南分支的「Windows 与 PowerShell」分类。
- **macOS 分支**:BSD 文件命令、`launchctl`/`pmset`/`softwareupdate`/`tmutil`/`csrutil` 等系统命令、网络工具、Xcode 命令行工具与 Homebrew、`diskutil`/`hdiutil` 磁盘维护,以及 `mdm`、`filevault`、`keychain` 企业运维;补充 `networksetup`/`scutil`、`systemsetup`/`fdesetup`/`spctl`、统一日志与 `sysdiagnose`、`plutil`/`pkgutil`/`installer`。指南分支提供 macOS 学习路径、心智模型与 Linux↔macOS 对照。
- **Vim 系列**:`vim-basics`、`vim-advanced`、`vim-config-plugins`、`vim-vs-neovim`,并扩写了 `vim-cheatsheet` 与 `linux/vi`。
- **快捷键**:Windows、macOS、Linux 桌面、终端、浏览器、VS Code 七页,加上指南分支的三件套总表和 Office 分支的 Word、PowerPoint、Excel 专题页,统一按场景表格组织,标注平台差异与容易误按的组合。

所有新页都补了 3 道「读完自测」,并自动进入 `/review.html` 题库。

## 网络工程、虚拟化与云平台

- **网络工程分支**:`vlan`/`trunk`/`link-aggregation`、`stp`/`spanning-tree-troubleshooting`、`port-security`/`dhcp-snooping`/`arp-inspection`、`static-route`/`ospf`/`bgp-routing`/`route-policy`/`vrf`/`bfd`、`acl`/`nat`/`firewall-zone`/`ipsec-vpn`/`aaa`、Cisco/华为/H3C/Juniper/锐捷命令对照,以及 `wireshark`/`netflow`/`snmp`/`ntp`/`config-backup` 与分层排障。
- **虚拟化与私有云分支**:Hypervisor 与虚拟机生命周期、虚拟网络/磁盘/快照、Proxmox VE、VMware vSphere、KVM/libvirt、OpenStack、Ceph、TrueNAS、ZFS,以及迁移、备份、性能、安全和私有云运维。
- **服务器硬件**:Linux 分支新增 `hardware` 分类,覆盖 `smartctl`、`nvme`、`ipmitool`、`megacli`、`storcli`、`sas2ircu`、`mcelog`、`sensors`、`racadm` 与 RAID 重建、硬件排障。
- **云平台服务**:DevOps 分支的 `cloud` 分类在原有 CLI 基础上补充 AWS EC2/S3/IAM/VPC、Azure VM/Blob/VNet、GCP Compute/Storage/IAM、阿里云 ECS/OSS/RAM/VPC、腾讯云 CVM/COS、华为云 ECS/OBS,以及通用 IAM 与网络排障。

## 测试与质量

新分支 `testing` 收录 20 篇测试与质量内容,分 6 个分类:

- **单元测试**:`pytest`、`pytest-fixtures`、`junit5`、`coverage-py`。
- **接口测试**:`postman-newman`、`rest-assured`、`supertest`。
- **端到端测试**:`playwright`、`cypress`、`selenium`。
- **性能测试**:`k6`、`jmeter`、`locust`。
- **契约与集成**:`testcontainers`、`pact`、`wiremock`。
- **质量度量**:`jacoco`、`flaky-tests`、`ci-quality-gates`、`test-data-management`。

指南分支配套 `testing-learning-path`(四阶段:单元与接口 → 端到端 → 性能与契约 → 质量门禁)和 `testing-mental-model`(测试金字塔、隔离与确定性、契约、覆盖率与 flaky test)。每页保留可执行示例、真实易错点和 3 道读完自测。

## 安全

新分支 `security` 收录 80 篇安全内容,分 10 个分类:

- **安全基础与架构**:安全原则、威胁建模、攻击面、架构、风险、ATT&CK、度量、角色。
- **身份与访问**:认证授权、密码与 MFA、OAuth2/OIDC、SAML、JWT、RBAC/ABAC、零信任、特权访问。
- **主机与终端**:Linux/Windows/macOS 加固、SELinux/AppArmor、审计日志、文件完整性、补丁、rootkit。
- **网络与边界**:防火墙架构、分段、VPN 选型、TLS、DNS、IDS/IPS、WAF、零信任网络。
- **Web 与应用**:OWASP Top 10、SQL 注入、XSS、CSRF、SSRF、会话、API、安全响应头。
- **容器与 Kubernetes**:容器安全模型、镜像供应链、RBAC 加固、准入、网络策略、运行时、密钥、CIS 基线。
- **云与数据**:共享责任、云 IAM、云网络/存储、KMS、加密、密钥管理、备份安全。
- **安全运营与响应**:SOC、SIEM、检测工程、事件响应、取证、狩猎、钓鱼、桌面演练。
- **渗透测试与红队**:授权方法、侦察、漏洞扫描、Web 验证、口令审计、提权、AD、实验环境。
- **合规与安全开发**:ISO 27001、SOC 2、GDPR、等保 2.0、PCI DSS、安全 SDLC、SAST/DAST/SCA、CI/CD 安全。

指南分支配套 `security-learning-path`(身份 → 主机 → 供应链 → 运行时)和 `security-mental-model`,并新增 `security-hub` 作为 10 个安全域的总入口。每页保留 3 道读完自测;攻防页统一以“授权与边界”开头,只讨论授权测试、实验环境和检测防御。

## 云平台

新分支 `cloud` 收录 80 篇云平台内容,分 10 个分类:

- **云基础与架构**:账号结构、区域与可用区、Well-Architected、Landing Zone、高可用、灾备、迁移策略、退出策略。
- **计算与运行时**:云主机选型、自动扩缩、Spot、Serverless 函数、托管容器、托管 Kubernetes、批处理、GPU。
- **存储与数据**:对象/块/文件/归档存储、生命周期、数据迁移、云备份、数据库选型。
- **网络与连接**:VPC、安全组、负载均衡、DNS、CDN、VPN/专线、Peering、出站控制。
- **身份、权限与治理**:IAM 设计、身份联邦、工作负载身份、组织护栏、审计、KMS、合规护栏、标签治理。
- **数据库与数据平台**:托管数据库、NoSQL、数仓、缓存、流处理、数据湖、数据库迁移、数据治理。
- **云原生与托管服务**:托管 K8s 运维、服务网格、Serverless 容器、API 网关、消息、工作流、镜像仓库、GitOps。
- **可观测性与运维**:监控、日志、链路追踪、告警、可观测性成本、事件响应、变更管理、SRE。
- **成本与 FinOps**:成本可见性、降配、节省计划、Spot 调度、存储/网络/K8s 成本、FinOps 文化。
- **迁移、灾备与多云**:迁移评估、主机/数据库/存储迁移、灾备演练、多云、混合云、迁移案例。

指南分支配套 `cloud-learning-path`(云基础 → 计算/存储/网络 → 数据/云原生 → 成本/迁移/灾备)、`cloud-mental-model`(账号、区域、网络、身份、成本与锁定)和 `cloud-hub` 作为 10 个云域的总入口。每页至少对照 3 家云厂商,CLI 细节链接到 `devops` 云厂商页,安全控制链接到 `security/cloud-*`。

## 数据工程

新分支 `data` 收录 80 篇数据工程内容,分 10 个分类:

- **数据工程基础**:生命周期、架构、建模、批流、契约、指标与团队角色。
- **数据摄取**:批量、CDC、流式、文件、API、数据库复制、Schema Registry 与可靠性。
- **管道与编排**:DAG、Airflow、Dagster/Prefect、Argo、Temporal、dbt 调度、回填与可观测。
- **转换与建模**:dbt、Spark、Flink、pandas/Polars、SCD、分区与小文件。
- **数仓与湖仓**:分层建模、云数仓、实时 OLAP、Iceberg/Hudi/Delta、表格式、维护、成本与迁移。
- **流处理与实时**:Kafka Streams、Flink、Spark Structured Streaming、Exactly-once、Watermark 与实时 OLAP。
- **数据质量与测试**:质量维度、dbt tests、Great Expectations、契约、对账、异常与数据事故。
- **治理与安全**:目录、血缘、元数据、权限、PII、保留、隐私与成本治理。
- **数据平台运维**:平台架构、Spark/Flink on K8s、监控、事故、备份、升级与 SRE。
- **数据应用与 MLOps**:BI、指标层、Feature Store、向量管道、Reverse ETL、Data API 与数据产品。

指南分支配套 `data-engineering-learning-path`(基础 → 摄取/管道 → 转换/湖仓/流 → 质量/治理/平台/应用)、`data-engineering-mental-model` 和 `data-engineering-hub` 作为 10 个数据域的总入口。数据工程页链接到现有 SQL、中间件、云平台与 AI 页面,不重复工具手册。

## 编程语言

新分支 `lang` 收录 80 篇编程语言内容,分 10 个分类:

- **语言基础与选型**:类型系统、内存、并发、运行时、生态与选型。
- **Python**:Pythonic 写法、打包、类型、async、测试、性能与部署。
- **Go**:模块、并发、接口、错误处理、测试、pprof、构建与部署。
- **Java 与 JVM**:JDK、Maven/Gradle、集合、并发、GC、调优、测试与部署。
- **JavaScript 与 TypeScript**:事件循环、模块、类型、Node、测试、发布与性能。
- **Rust**:所有权、trait、错误处理、Cargo、async、FFI、性能与部署。
- **C 与 C++**:编译链接、内存、现代 C++、模板、CMake、调试、性能与跨平台。
- **脚本与自动化**:健壮 Bash、文本处理、可移植性、bats、Python 脚本、调度与安全。
- **工程化与工具链**:版本管理、依赖、lint、构建、可复现、CI 矩阵与供应链。
- **性能、并发与运行时**:基准、profiling、GC、async、并发安全、可观测与跨语言。

指南分支配套 `programming-learning-path`、`programming-mental-model`、`programming-hub`。语言页链接到现有 Linux 运行时、测试、DevOps 与 AI 页面,不重复命令手册。

## 可观测性

新分支 `observability` 收录 80 篇可观测性内容,分 10 个分类:

- **可观测性基础**:三支柱、SLI/SLO、信号选择、埋点、成熟度、成本与角色。
- **指标与 Prometheus**:指标类型、PromQL、规则、架构、Exporter 与基数。
- **日志**:结构化日志、管道、解析、Loki/ELK、保留、采样与日志告警。
- **链路追踪**:追踪模型、上下文传播、采样、span、Jaeger/Tempo 与分析。
- **OpenTelemetry 与埋点**:OTel 架构、SDK、Collector、语义约定、自动/手动埋点与迁移。
- **告警与 SLO**:告警设计、burn rate、Alertmanager、on-call、降噪与 runbook。
- **Dashboard 与可视化**:设计、RED/USE、Grafana、变量、代码化、评审与性能。
- **可观测性平台与成本**:架构、存储、扩展、多租户、保留、成本、选型与运维。
- **事故响应与排障**:生命周期、事故观测、仪表盘、runbook、复盘、混沌与演练。
- **应用与 AI 可观测性**:前端 RUM、移动端、后端、数据库、K8s、AI/LLM、数据管道与业务指标。

复用现有 `observability-learning-path` 和 `observability-mental-model`,新增 `observability-hub` 作为 10 个主题的总入口。页面链接到现有 Prometheus/Grafana/Loki/OTel、云监控与中间件日志页面,不重复工具手册。

## AI 安全

新分支 `aisafety` 收录 88 篇 AI 安全内容,分 11 个分类:

- **基础与风险全景**:safety/security/governance 边界、风险分类、AI 威胁建模、事故案例、角色、术语表、2027 时间线、漏洞披露边界。
- **前沿安全框架**:RSP、Preparedness Framework、FSF 对比,能力阈值、安全论证、风险报告与系统卡、国际承诺。
- **能力评测与红线**:危险能力评测、评测方法学、评测感知、放水与刷榜、第三方评测、任务时长评测、Agent 评测与发布前测试。
- **治理、法规与标准**:EU AI Act、中国 TC260 框架 3.0 与备案、美国联邦与州法、NIST AI RMF、ISO/IEC 42001、AI 治理体系、审计保证与事件报告。
- **AI 攻击防御**:防御全景、提示注入防御、越狱与护栏、Agent 与 MCP 防御、AI 供应链防御、AI 赋能攻击防御、深伪与社工防御、检测监控与响应。
- **对齐、可解释与失控**:对齐基础、奖励作弊、可扩展监督、欺骗性对齐、AI 控制、可解释性、思维链监控与前沿研发隔离。
- **LLM 应用安全与红队**:OWASP LLM Top 10 2026、间接注入与外泄、护栏架构、红队方法与工具、AI 漏洞管理、RAG 与浏览器/Computer Use 安全。
- **Agent 与 MCP 安全**:OWASP Agentic Top 10、身份权限、MCP 安全、工具调用、记忆投毒、沙箱、运行时监控与多 Agent。
- **AI 供应链与模型资产**:供应链信任链、模型权重保护、AIBOM、溯源签名、数据投毒、开放权重、第三方风险与模型提取。
- **风险场景与防护**:CBRN、AI 赋能网络攻防、操纵与影响力、深伪与溯源、隐私、未成年人、陪伴与人类控制。
- **安全运营与响应**:SOC for AI、事件响应、监控检测、度量、CI 测试、桌面演练、培训文化与工具全景。

配套 `ai-safety-hub`、`ai-safety-learning-path` 与 `ai-safety-mental-model`。页面以一手来源为准并标注“截至 2026-12”,工具命令链接到 `ai` 分支现有页;第一辑(前 5 类 40 页)先上线,第二辑(后 6 类 48 页)随后补齐。

## 贪吃蛇小游戏

首页首屏“小彩蛋”行有一个「🎮 贪吃蛇」入口,页面在 `/snake.html`。与俄罗斯方块同为站内的非命令页:
不套顶栏与搜索框,由 `template/snake.ejs` + `assets/js/snake-core.js`(纯逻辑)+
`assets/js/snake.js`(渲染/输入)组成,随 `npm run build` 一起产出。

按键:方向键控制,回车确认(开始 / 继续 / 再来一局),空格返回上一级
(未开始与结束界面直接回首页,游戏中则暂停)。触屏设备会显示四个方向按钮。

## 俄罗斯方块小游戏

首页首屏“小彩蛋”行另一个入口「🧱 俄罗斯方块」,页面在 `/tetris.html`。与贪吃蛇同构:
`template/tetris.ejs` + `assets/js/tetris-core.js`(纯逻辑)+ `assets/js/tetris.js`(渲染/输入)。

按键:`←→` 移动(按住连发)、`↑`/`X` 顺时针、`Z` 逆时针、按住 `↓` 软降、`回车` 硬降、
`C` 暂存、`空格` 暂停或返回(与贪吃蛇一致)。触屏底部五个按钮,`▼` 轻点软降一格、
长按 0.25 秒硬降。

规则:7-bag 随机、SRS 踢墙、500ms 锁定延迟、幽灵落点、下一块预览、暂存(每块限一次)、
消行闪烁;单/双/三/四行计 100/300/500/800 分 × 等级,每 10 行升级。

> 两个游戏页都是 ES module,必须经 HTTP 打开 —— 直接双击 `build/*.html`(file://)不会运行。
> 本地预览用 `npx serve build` 或 `python3 -m http.server -d build 8000`。

`npm test` 跑游戏核心逻辑与构建辅助函数的单测(需要 Node ≥ 22)。

## 新增一个命令页

在对应分支目录下新建 `command/<分支>/<slug>.md`,格式:

```markdown
<slug>
===

一行中文描述

## 补充说明

**<slug>命令** 是……

### 语法

```shell
命令示例
```

### 注意

1. ……

### 相关命令

- `其他命令` — 说明

### 参考链接

- [标题](https://example.com)
```

页面有两种写法,按分支沿用现有风格:

- **Linux(紧凑速查)**:描述之后写 `## 补充说明`,示例用 `### 常用示例`,坑点用 `## 易错点与排错`。存量页多在 20–120 行(中位约 56 行),不强制完整四段式。
- **Kubernetes(完整条目)**:180–280 行(中位约 244 行),包含 `## 补充说明`、`### 语法`、`### 注意`、`### 相关命令`、`### 参考链接`。

**两条硬性规则(两种写法都适用):**

1. **第一行必须与文件名(去掉 `.md`)完全一致。** 产物文件名取标题,而链接取文件名 —— 二者不一致必然 404。构建会拦截并报错。
2. **文件名必须是 ASCII slug**(`pod`、`kube-proxy`),不能有空格或中文。中文只能出现在描述与正文里。

描述取自 `===` 之后、第一个 `##` 之前的内容,进搜索索引。

## 新增一个分支

1. 建目录 `command/<分支id>/`,放入 `.md`
2. 在 `branches.json` 的 `branches` 数组里加一条:

```json
{
  "id": "docker",
  "name": "Docker",
  "desc": "容器运行时与镜像管理",
  "searchPlaceholder": "搜索 Docker 命令",
  "default": false
}
```

3. `npm run build`

分支标签自动出现在首页与所有内页顶栏,搜索索引、总览页分组、计数全部自动更新。**无需改动任何代码。**

`id` 必须与目录名一致。`"default": true` 只能有一个。可选字段:`seo.label` / `seo.intro`(分支页标题与介绍,`{n}` 会替换为条目数)、`content: true`(按内容页生成标题,不套用“命令详解”)、`unit`(页脚量词)、`learningPath`(分支页的学习路径入口)。首页热门命令在 `site.hotCommands` 中维护。

## 校验与发布

```bash
npm run validate       # 命名与结构校验
npm run content-report # 内容质量与覆盖率报告
npm run content-graph  # 编辑性入链与孤立页报告
npm run check-links    # 产物内链完整性(零 404)
npm run check-external # 参考链接章节的外部 URL 可用性(可选 --strict)
npm run freshness      # 版本敏感页与已登记页的最后核对日期
npm run quiz-audit     # 自测题质量(答案过短、缺少原因的是非题)
npm run data-pages     # 重新生成云对照、端口表与主题 Hub
npm run version-table  # 从 version-eol.json 重新生成版本/EOL 表
npm run error-codes    # 从 error-codes.json 重新生成错误码速查
npm run verify         # validate + 数据页检查 + build + check-links
npm run package        # verify + 暂存 public/ + 打包 public.zip(可直接上传)
```

`npm run package` 产出的 `public.zip` 与 `build/` 逐字节一致 —— 打包用系统
`zip` 并排除 `__MACOSX`/`.DS_Store`(Linux/Windows 解包不会多出一堆 `._*`),
完成后还会自检条目数与解压体积。`public/` 与 `public.zip` 均为本地暂存产物,
每次发布重新生成。

`npm run freshness` 默认扫描 AI、Kubernetes、中间件三个分支中的版本敏感页，以及所有分支中已登记到 `assets/data/content-freshness.json` 的页面；登记即检查，不再依赖版本号正则是否命中。它列出未登记与超过 180 天的页面；`--all` 扫描全部分支，`--strict` 在有未登记/过期页面时返回非零退出码。完成一次审计后，把对应页面路径与日期写进登记表即可。

`npm run content-graph` 统计 Markdown 中指向站内页面的编辑性入链，默认列出 ≤1 条入链的页面、零入链页和分支汇总；`--branch=guide --max=1` 可只看指南分支。仓库同时提供每月自动执行的外链巡检工作流（`.github/workflows/external-links.yml`），报告保留 90 天。

`npm run check-external` 只读取 Markdown 的 `## 参考链接` 章节，HEAD 失败时回退 GET，并对同一 URL 去重。它默认只报告不阻断；需要让 CI 失败时加 `--strict`，可用 `--limit`、`--timeout`、`--concurrency`、`--retry` 控制检查规模；`assets/data/external-link-allowlist.json` 的 host 仅对 403/429 生效，`--no-allowlist` 可关闭。默认对 404 再用浏览器 UA 的 `curl` 复检一次，避免 TLS 指纹导致的误报；`--no-curl` 可关闭。2026-10-25 首轮清理将 Linux 的 67 个 URL 替换为可用官方页面、删除 17 个无可靠替代的死链；非 Linux 分支替换 35 个、删除 19 个，另有 2 个确认已恢复；二次复检又清理 19 个 404，403/超时按 host 汇总在 `docs/external-link-audit-2026-10-25.md`。2026-12-03 又替换 30 个失效链接并修正检查器 UA，记录见 `docs/external-link-fix-2026-12-03.md`。

## SEO 产物

构建会自动产出:

- `robots.txt`:允许抓取,并指向 `https://www.dos2unix.cn/sitemap.xml`
- `sitemap.xml`:首页、分支页、`hot.html`、`diagnose.html`、分类页与全部命令页(2,977 条)
- 每页独立的 `<title>` / `meta description` / `canonical` / Open Graph
- 详情页 JSON-LD:`BreadcrumbList` + `FAQPage`;Lab 页额外输出 `HowTo`
- `404.html`:托管平台若默认读取根目录 404 页面,可直接生效(不需要 nginx)

标题与描述的文本处理在 `scripts/lib/seo.mjs`,页面级参数在 `scripts/build.mjs` 的渲染段集中生成,不再使用模板拼接。
`list.html`、`snake.html`、`tetris.html`、`404.html` 均为 `noindex,follow`。

当前构建规模:3,085 个 HTML、2,870 个内容页、sitemap 3,080 条、站内链接 152,016 条(校验零 404)。

## 二级分类(Linux / Windows / macOS / Kubernetes / DevOps / 排障 / 安全 / 云平台 / 数据工程 / 编程语言 / 可观测性 / 网络工程 / 虚拟化与私有云 / 指南 / 中间件 / 教程 / AI 与 MLOps / AI 安全 / Office / SQL / 测试与质量)

`command/<branch>/categories.json` 定义分支的二级分类:

- `categories`: 分类 id、名称、顺序、短描述 `desc`、长描述 `longDesc`
- `assignments`: 每个页面 slug → 分类 id

当前有二十份:

- `command/linux/categories.json`:17 个分类、874 条
- `command/windows/categories.json`:6 个分类、103 条
- `command/macos/categories.json`:5 个分类、71 条
- `command/k8s/categories.json`:12 个分类、282 条
- `command/devops/categories.json`:10 个分类、129 条
- `command/troubleshoot/categories.json`:10 个分类、182 条
- `command/security/categories.json`:10 个分类、80 条
- `command/cloud/categories.json`:10 个分类、80 条
- `command/data/categories.json`:10 个分类、80 条
- `command/lang/categories.json`:10 个分类、80 条
- `command/observability/categories.json`:10 个分类、80 条
- `command/network/categories.json`:6 个分类、36 条
- `command/virtualization/categories.json`:6 个分类、36 条
- `command/guide/categories.json`:13 个分类、231 条
- `command/middleware/categories.json`:11 个分类、81 条
- `command/tutorial/categories.json`:3 个分类、102 条
- `command/ai/categories.json`:7 个分类、146 条
- `command/aisafety/categories.json`:11 个分类、88 条
- `command/office/categories.json`:6 个分类、45 条
- `command/sql/categories.json`:7 个分类、44 条
- `command/testing/categories.json`:6 个分类、20 条

构建时会校验:

- 每个 `command/<branch>/*.md` 必须出现在 `assignments` 里
- `assignments` 里的 slug 必须有对应页面
- 每个分类至少有 1 个页面

分类页自动生成到 `/<branch>/category/<id>/`,并加入 `sitemap.xml`(priority 0.7)。

新增页面时,先在对应 `categories.json` 的 `assignments` 里归类,否则构建失败。

## 百度主动推送

```bash
npm run build              # 先生成 sitemap.xml
npm run baidu:push         # 默认推送 www 域名,最多 100 条新增/变更
npm run baidu:push -- --limit=50
npm run baidu:push -- --all
npm run baidu:push -- --site=dos2unix.cn   # 推送裸域版本
npm run baidu:push -- --dry-run
```

Token 读取顺序:`--token=` > `BAIDU_TOKEN` 环境变量 > `.baidu-token` 文件(gitignore)。
已推送状态记录在 `deploy/baidu-pushed.json`,只有内容变化才会再次推送。
**先部署新版本,再执行推送**——否则百度抓到的是旧页面。

## 访问统计

首页底部的「今日访问 / 近 7 天」数据完全自建,不接第三方:

- `assets/js/visits.js` 在页面加载时 POST 到本站 `/api/visit.php`;首页把返回的今日 PV/UV 和近 7 天数据渲染成迷你柱状图。
- `server/visit.php` 是单文件 PHP 接口,支持 SQLite(默认)和 MySQL 5.7+;虚拟主机用 MySQL,独立服务器可用 SQLite。
- 只存聚合计数和按天加盐的访客哈希,不存原始 IP、UA、URL;不使用 Cookie。
- 已知爬虫 UA、空 UA 不计;DNT=1 的访客不计数,但仍通过 `GET /api/visit.php?stats=1` 只读显示聚合数据;预渲染页在激活后再决定上报或只读。
- 所有部署(GitHub Pages、任意域名)统一请求主站 `https://www.dos2unix.cn/api/visit.php`;只读展示对所有域名开放(CORS `*`),写接口(POST)只允许 `config.php` 的 `allowed_origins` 白名单。
- `config.php` 配置 `secret` 后,访客/IP 哈希改用 HMAC;数据库被拖走也无法直接枚举 IP。
- PV = 页面加载次数;UV = 当日去重访客(优先 localStorage 随机 ID,存不下时回退 IP 哈希)。UV 明细约保留 180 天(低频清理),PV 长期保留。
- 接口内置 PHP 限流(默认每 IP 每分钟 120 次,`rate_limit` 可调/关闭),不需要 nginx `limit_req` 也能防基本刷量。

### 搜索词聚合

站内搜索在用户提交搜索时（按 Enter 或点击搜索按钮）上报一次聚合数据，用于发现零结果和高频查询：

- 前端请求 `https://www.dos2unix.cn/api/search.php`，DNT 访客不上报，同一查询 1 秒内去重。
- 服务端只存归一化后的查询词、结果数、分支、日期和命中次数；不存原始 IP、UA 或页面 URL。
- 部署时把 `server/search.php` 与 `visit.php` 放在同一 `api/` 目录，复用 `config.php` 的数据库、`allowed_origins`、`rate_limit` 与 `secret`；`search.php` 会定义 `VISITS_APP` 以复用现有 `config.php`，不需要改已部署的配置。首次请求自动建表。
- 没有 `CREATE` 权限时，用 `server/schema.sql` 手动导入 `search_daily` 与 `search_rate` 两张表。
- 查询示例：

```sql
SELECT day, query, results, hits
FROM search_daily
ORDER BY day DESC, hits DESC
LIMIT 50;
```

### 虚拟主机(MySQL)

适用于只有 FTP/面板、没有 nginx 配置和 shell 的虚拟主机。要求 PHP 7.4+(推荐 8.x)、`pdo_mysql`、MySQL 5.7+。

1. 上传接口和配置模板到网站根目录的 `api/`:

   ```text
   htdocs/api/visit.php          ← server/visit.php
   htdocs/api/search.php         ← server/search.php(搜索词聚合,可选)
   htdocs/api/config.php         ← 由 server/config.sample.php 复制后填写
   htdocs/api/schema.sql         ← 可选,数据库用户没有 CREATE 权限时导入
   ```

2. 在面板「数据库信息」里找到 MySQL 主机、库名、用户名、密码,填进 `config.php` 的 `dsn` / `user` / `pass`;再加一行 `secret`(用 `openssl rand -hex 32` 生成)。密码和 secret 只放服务器上,不要提交到仓库。
3. 数据库用户通常已有本库全部权限,接口首次请求会自动建表;如果只有增删改查权限,用 phpMyAdmin 导入 `schema.sql`。
4. 不需要改 nginx,也不需要 cron。前端统一请求 `https://www.dos2unix.cn/api/visit.php`;写接口只允许 `config.php` 的 `allowed_origins` 白名单,新增域名在配置里加一行即可,只读展示不受限制。
5. 验收:

   ```bash
   curl -X POST https://www.dos2unix.cn/api/visit.php \
     -H 'Content-Type: application/json' \
     -H 'User-Agent: Mozilla/5.0' \
     -H 'Origin: https://www.dos2unix.cn' \
     -d '{"vid":"manual-test-1234"}'
   ```

- 主机前面若有共享代理/WAF,所有访客可能共用出口 IP;如果发现限流误伤,把 `config.php` 的 `rate_limit` 调大或设为 0。
- `allowed_origins` 默认包含 www、裸域和 GitHub Pages;新增域名在 `config.php` 里加一行。未列入的 Origin 写请求返回 403,但只读展示仍然可用。

### 独立服务器(SQLite)

需要 PHP 8+、`pdo_sqlite` 和 PHP-FPM。接口放在 webroot 外,静态站发版不会覆盖它:

```bash
# 1. 建目录并上传接口(路径按实际面板调整)
mkdir -p /www/wwwroot/dos2unix.cn-api/data
scp server/visit.php root@<server>:/www/wwwroot/dos2unix.cn-api/visit.php
scp server/search.php root@<server>:/www/wwwroot/dos2unix.cn-api/search.php
chown -R www:www /www/wwwroot/dos2unix.cn-api
chmod 750 /www/wwwroot/dos2unix.cn-api/data
```

```nginx
# 2. http 块:按 IP 限流(可选;PHP 内置限流也会生效)
limit_req_zone $binary_remote_addr zone=visits:10m rate=5r/s;

# 3. 站点配置:把 /api/visit.php 映射到 webroot 外的 PHP 文件
location = /api/visit.php {
    limit_req zone=visits burst=10 nodelay;
    include fastcgi_params;
    fastcgi_param SCRIPT_FILENAME /www/wwwroot/dos2unix.cn-api/visit.php;
    fastcgi_param SCRIPT_NAME /api/visit.php;
    fastcgi_pass unix:/run/php/php8.2-fpm.sock;   # 按实际 socket 或 127.0.0.1:9000 改
}

location = /api/search.php {
    limit_req zone=visits burst=10 nodelay;
    include fastcgi_params;
    fastcgi_param SCRIPT_FILENAME /www/wwwroot/dos2unix.cn-api/search.php;
    fastcgi_param SCRIPT_NAME /api/search.php;
    fastcgi_pass unix:/run/php/php8.2-fpm.sock;
}
```

- 若面板启用了 `open_basedir`,把 `/www/wwwroot/dos2unix.cn-api/` 加进去;否则 PHP 读不到 webroot 外的文件。
- SQLite 位置可用 `VISITS_DB` 环境变量覆盖;目录需要 PHP-FPM 用户可写。
- 接口首次请求会自动建表;建议每天备份一次:

  ```bash
  sqlite3 /www/wwwroot/dos2unix.cn-api/data/visits.sqlite \
    ".backup '/www/backup/visits-$(date +%F).sqlite'"
  ```

  保留最近 14 天即可。
- 静态站按原流程发版;`server/visit.php` 有改动时单独上传,不会随 `npm run package` 走。

### 验收

虚拟主机和独立服务器都用同一个路径 `/api/visit.php`。上面的 curl 应返回 `{"today":{"pv":...,"uv":...},"days":[...],"updated":"HH:MM"}`。打开首页滚到底部,应看到统计条;接口失败时区块保持隐藏。

只读接口(DNT 前端使用,不计数):

```bash
curl 'https://www.dos2unix.cn/api/visit.php?stats=1'
```

跨域预检(GitHub Pages 在白名单内,应返回 204 且 `Access-Control-Allow-Origin` 回显该 Origin):

```bash
curl -i -X OPTIONS https://www.dos2unix.cn/api/visit.php \
  -H 'Origin: https://dos2un1x.github.io' \
  -H 'Access-Control-Request-Method: POST' \
  -H 'Access-Control-Request-Headers: content-type'
```

非白名单 Origin 应返回 403,且不带 CORS 头:

```bash
curl -i -X OPTIONS https://www.dos2unix.cn/api/visit.php \
  -H 'Origin: https://evil.example' \
  -H 'Access-Control-Request-Method: POST' \
  -H 'Access-Control-Request-Headers: content-type'
```

### 测试

```bash
npm test                     # 纯逻辑单测;接口集成测试默认跳过
docker build -f test/php-mysql.Dockerfile -t command-hub-php-mysql:8.3 .
npm run test:visits-api      # SQLite + MySQL 5.7 两套 Docker 集成测试
```

公开写接口无法彻底防刷,`allowed_origins` 只拦浏览器跨站写(curl/爬虫可伪造 Origin);PHP 限流 / nginx `limit_req` 仍是主要防线。如果数字可信度要求很高,可以改用 nginx access.log 口径(直接从服务端日志聚合),代价是数据有 10 分钟延迟。

## 架构说明

`js/dt.js` 里的每条记录形如:

```js
{"n":"helm","p":"/linux/helm","d":"Kubernetes包管理器","b":"linux"}
```

`p` 是**完整路径**(含分支),因此链接拼接是 `${站点根}${p}.html`。这也是构建脚本能直接从 `p` 反推源文件路径(`command/linux/helm.md`)的原因。

## 内容覆盖

| 分支 | 页面 | 说明 |
|---|---|---|
| Linux | 874 | 基础命令集 + 现代 CLI/诊断/开发/网络/备份/密钥/数据/系统工具,数据库客户端与语言运行时,Git 进阶与数据库服务端运维,存储/网络/终端效率/主机安全,LUKS/DRBD/GlusterFS 与 Doris/StarRocks/Druid/Pinot,OpenSCAP/SSSD/PAM/Firejail/TargetCLI/NBD/BIRD/StrongSwan 与 ripgrep/btop,以及 bcc-tools/火焰图/namespace/cgroup v2/page cache/IO 调度/网络栈/内存回收/eBPF 探针/sysdig 等性能与 eBPF 工具;服务器硬件方面补充 smartctl/nvme/ipmitool/megacli/storcli 等运维项 |
| Windows | 103 | CMD 文件/系统/网络命令、21 个 PowerShell 核心 cmdlet、WSL 与 wslconfig、Windows Server/AD 的 dcdiag/repadmin/dsquery/diskpart/wbadmin 等诊断与运维命令,以及 WinRM、GPO 诊断、AD 复制排障、Defender/Intune 策略排查、WSL GPU/systemd/网络/Docker、Get-WinEvent/Get-CimInstance/CSV/对象比较与 certutil/BitLocker |
| macOS | 71 | BSD 文件命令、launchctl/pmset/softwareupdate/tmutil/csrutil 等系统命令、ifconfig/tcpdump/dscacheutil 等网络工具、Xcode 命令行工具与 Homebrew、diskutil/hdiutil 磁盘维护,以及 MDM、FileVault、钥匙串管理、networksetup/scutil、systemsetup/fdesetup/spctl、统一日志与 sysdiagnose、plutil/pkgutil/installer |
| DevOps | 129 | GitHub Actions、GitLab CI、Jenkins、Buildkite、发布自动化、云 CLI、Terraform/OpenTofu/Pulumi/Ansible、Helmfile/cdk8s、ORAS/SLSA/in-toto、tfsec/KICS/TFLint/Terrascan、Atlantis/Infracost/Backstage,以及 SLO/错误预算、事故指挥/复盘、容量预测、FinOps、IDP、策略即代码、混沌工程、渐进式发布、多集群、DR 演练、on-call/runbook/toil 等 SRE 与平台工程实践;云平台服务覆盖 AWS/Azure/GCP/阿里云/腾讯云/华为云的常用资源操作;补充 OTel Collector/Grafana 仪表盘/LogQL/Alertmanager、Flagger/Helm Diff/Keptn、SonarQube/ShellCheck/Markdownlint、Kafka 消费组/RabbitMQ 管理 |
| 排障 | 182 | 按报错/现象组织:系统、磁盘、网络、权限证书、JVM/Go/Node、etcd/APIServer/CNI/CSI、Nginx、MySQL/PostgreSQL、Redis/Kafka/RabbitMQ、K8s 控制面与中间件连接问题,以及 Python/Ruby/PHP 运行时、MongoDB/ClickHouse/Pulsar/Trino、Node OOM、.NET 崩溃、Windows 蓝屏/AD 登录、macOS 启动/崩溃、IPv6/gRPC/WebSocket/DNS ndots/TCP 状态等运行时与数据排障 |
| 安全 | 80 | 10 个分类：安全基础与架构、身份与访问、主机与终端、网络与边界、Web 与应用、容器与 Kubernetes、云与数据、安全运营与响应、渗透测试与红队、合规与安全开发；每页含检查表/流程、3 道自测与参考链接，配套 `security-hub` 与安全学习路径；攻防页只讨论授权测试、实验环境和检测防御 |
| 云平台 | 80 | 10 个分类：云基础与架构、计算与运行时、存储与数据、网络与连接、身份权限与治理、数据库与数据平台、云原生与托管服务、可观测性与运维、成本与 FinOps、迁移灾备与多云；每页含跨云对照表、检查表/流程、3 道自测与参考链接，配套 `cloud-hub` 与云平台学习路径 |
| 数据工程 | 80 | 10 个分类：数据基础与架构、数据摄取、管道与编排、转换与建模、数仓与湖仓、流处理与实时、数据质量与测试、治理与安全、数据平台运维、数据应用与 MLOps；配套 `data-engineering-hub` 与数据工程学习路径 |
| 编程语言 | 80 | 10 个分类：语言基础与选型、Python、Go、Java 与 JVM、JavaScript/TypeScript、Rust、C/C++、脚本与自动化、工程化与工具链、性能并发与运行时；配套 `programming-hub` 与编程语言学习路径 |
| 可观测性 | 80 | 10 个分类：可观测性基础、指标与 Prometheus、日志、链路追踪、OpenTelemetry、告警与 SLO、Dashboard、平台与成本、事故响应、应用与 AI 可观测性；配套 `observability-hub`，复用现有可观测性学习路径 |
| 网络工程 | 36 | VLAN/Trunk、链路聚合、STP、端口安全、DHCP Snooping、ARP Inspection、静态路由、OSPF、BGP、路由策略、VRF、BFD、ACL、NAT、安全区域、IPsec VPN、AAA、Cisco/华为/H3C/Juniper/锐捷命令对照,以及 Wireshark/NetFlow/SNMP/NTP/配置备份与分层排障 |
| 虚拟化与私有云 | 36 | Hypervisor、虚拟机生命周期、虚拟网络/磁盘/快照、Proxmox VE、VMware vSphere、KVM/libvirt、OpenStack、Ceph、TrueNAS、ZFS,以及迁移、备份、性能、安全和私有云运维 |
| 指南 | 231 | 工具对比、速查表、路线图/检查清单、学习路径与心智模型、主题入口、Windows 系统操作、PowerShell 概念、Vim 系列、快捷键与跨平台对照,以及恢复 Runbook、公开事故复盘、复盘索引、技术选型决策地图、速查表索引、快捷键总览和平台生命周期矩阵;学习路径覆盖 22 条学习路径、4 条岗位路径和 20 个心智模型,并串联教程分支的 47 个故障演练,覆盖选型、上线检查、性能排查、可观测性、容器安全、CI/CD 成熟度、SRE 值班、迁移、成本、事故响应、AI 基础设施、RAG、AI 安全、GPU 集群、数据工程、编程语言与测试质量 |
| 中间件 | 81 | Elasticsearch/OpenSearch/Logstash/Kibana/Filebeat/Vector、Kafka/ZooKeeper/Schema Registry/ksqlDB/RabbitMQ、Nginx/HAProxy/Keepalived/Keycloak、Nexus/JFrog、PostgreSQL/PgBouncer/ProxySQL/MySQL Router,以及 MQTT、Nacos/Apollo、Temporal/Airflow、Qdrant/Milvus、Valkey/KeyDB,以及 RocketMQ/Dubbo/ShardingSphere/Seata/Canal/Arthas 等 Java 生态中间件;补充 MinIO/Harbor、Consul/etcd、Pulsar/NATS JetStream、DolphinScheduler/XXL-JOB、Vespa/FAISS |
| 教程 | 102 | 迁移与升级(MySQL→PostgreSQL、Elasticsearch→OpenSearch、Prometheus→VictoriaMetrics、VM/Compose→Kubernetes 等)、搭建实战(Argo Workflows、Tekton、Flux、Gatekeeper、Falco、OpenBao、Temporal、Airflow、ClickHouse、StarRocks、MinIO、Ceph 等),以及 47 个本地故障演练(磁盘满/inode/CPU/网络/K8s/MySQL/PostgreSQL/Kafka/Redis/OOM/镜像/证书/Helm/etcd/K8s 升级/数据库切换/区域故障,以及安全检测/Web 靶场/K8s 安全/mTLS/SIEM/事件响应/云 VPC/对象存储/托管 K8s/Serverless/云成本/云迁移等专项) |
| AI 与 MLOps | 146 | GPU 监控与容器运行时、CUDA/NCCL、Ollama/vLLM/SGLang/TGI/TensorRT-LLM 推理、torchrun/DeepSpeed/Ray/Megatron 训练、PEFT/TRL/Axolotl/Unsloth 微调、LangChain/LlamaIndex/RAGFlow/Dify 应用、MLflow/DVC/W&B/Langfuse 实验与可观测性,以及 Ragas/DeepEval/Guardrails/Llama Guard/promptfoo/Inspect AI/garak/LangSmith 评估与红队、LangGraph/CrewAI/AutoGen/MCP/DSPy/Pydantic AI/smolagents/OpenAI Agents SDK/A2A Agent、GraphRAG/reranker/Milvus 运维、推理调优/量化/投机解码、Weaviate/Chroma 运维、Triton/Ray Serve/Slurm/模型注册,以及 GPU Xid、NCCL 卡死、vLLM OOM、模型加载失败、推理延迟、Ray 调度、训练 loss 异常、checkpoint 损坏、分布式训练卡死、GPU 节点生命周期、RAG 召回质量、embedding 迁移、Agent 运行时观测和推理自动扩缩容等运行态排障 |
| AI 安全 | 88 | 11 个分类：基础与风险全景、前沿安全框架、能力评测与红线、治理法规与标准、AI 攻击防御、对齐与控制、LLM 应用安全与红队、Agent 与 MCP 安全、AI 供应链与模型资产、风险场景与防护、安全运营与响应；每页含检查表/模板、3 道自测与一手参考，配套 `ai-safety-hub`、AI 安全学习路径与心智模型 |
| Office | 45 | Excel 快捷键、单元格与填充、排序筛选、条件格式、数据验证、冻结打印、图表;SUMIFS/IF/VLOOKUP/XLOOKUP/INDEX-MATCH/COUNTIFS/文本/日期函数;透视表、动态数组、Power Query;录制宏、VBA 语法、Range/Cells、循环、工作簿与错误处理;Word 快捷键、样式、目录、分节页眉、邮件合并、修订、域与通配符替换;PowerPoint 快捷键、母版与版式、新建/动画/演讲者视图/导出;Excel Power Pivot、模拟分析、仪表盘;Word 页眉页脚、表格、表单 |
| SQL | 44 | 零基础入门:数据库/表/行/列/主键、MySQL 8 安装、`sql_tutorial` 五表练习库、SELECT/WHERE/ORDER BY/LIMIT/DISTINCT、COUNT/SUM/AVG/GROUP BY/HAVING、INNER/LEFT/RIGHT/CROSS JOIN、子查询/UNION、INSERT/UPDATE/DELETE、CREATE/ALTER TABLE、事务、索引与 EXPLAIN、窗口函数、CTE、日期字符串函数、SQL 注入防御与常见报错对照;进阶补充复杂 JOIN、窗口实战、查询优化、事务隔离、方言差异、数据建模、导入导出、报表项目、速查表与练习题 |
| 测试与质量 | 20 | pytest、pytest fixture、JUnit 5、coverage.py、Postman/Newman、REST Assured、Supertest、Playwright、Cypress、Selenium、k6、JMeter、Locust、Testcontainers、Pact、WireMock、JaCoCo、flaky test 治理、CI 质量门禁与测试数据管理 |

Kubernetes 分支按方向划分:

```
集群与节点   kubeadm kubelet kube-proxy kube-apiserver etcd crictl ctr kubeconfig node ...
调度与资源   kube-scheduler affinity taints-tolerations priority-class poddisruptionbudget
             topology-spread resource-quota limitrange qos descheduler cluster-autoscaler vpa
工作负载     pod deployment statefulset daemonset job cronjob replicaset hpa
网络         service ingress networkpolicy coredns cni calico cilium flannel metallb multus ...
配置与存储   configmap secret pvc pv storageclass namespace csi longhorn rook ceph ...
安全         rbac serviceaccount pod-security-admission securitycontext admission-webhook
             opa gatekeeper kyverno falco trivy cosign sealed-secrets cert-manager vault ...
可观测性     prometheus alertmanager grafana loki fluent-bit jaeger opentelemetry thanos ...
CI/CD        argocd flux jenkins tekton argo-workflows argo-rollouts keda knative ...
服务网格     istio linkerd envoy kiali gateway-api contour traefik apisix kong nginx-ingress ...
Operator     crd operator kubebuilder operator-sdk olm controller-runtime aggregated-apiserver
发行版       k3s k0s talos microk8s k3d minikube kind kubeone rancher karmada kubevela openshift
中间件       postgres-operator mysql-operator redis-operator strimzi elastic-operator ...
运维工具     k9s kustomize velero metrics-server kube-bench kube-state-metrics chaos-mesh ...
现代平台     crossplane karpenter tetragon kubewarden kueue yunikorn
             envoy-gateway kgateway clusternet juicefs piraeus
             external-secrets sops kube-burner kwok kube-ovn
调试与成本   kubectx kubectl-tree kubectl-cost rbac-police
```

DevOps 分支按方向划分:

```
持续集成与交付   github-actions gitlab-ci jenkins gitlab-runner act drone buildkite-agent
                 buildkite circleci concourse dagger woodpecker gitea-actions tkn backstage
发布自动化       semantic-release release-please goreleaser renovate dependabot
代码质量         pre-commit lefthook commitlint ansible-lint molecule
云厂商 CLI       aws gcloud gsutil bq az aliyun doctl hcloud openstack oci
基础设施即代码   terraform opentofu terragrunt pulumi ansible-playbook ansible-vault
                 ansible-galaxy packer vagrant nomad helmfile cdk8s atlantis infracost tflint
容器与镜像       docker-compose docker-buildx buildctl crane regctl dive oras
安全与供应链     grype syft hadolint gitleaks semgrep tfsec kics terrascan
                 slsa-verifier in-toto
可观测性         promtool amtool logcli otel-cli
消息系统         kafka-topics nats pulsar
```

排障分支按故障域划分:

```
系统与进程       oom-killed too-many-open-files cpu-100 load-average-high
                 zombie-process process-stuck memory-leak boot-failure
                 jvm-gc-overhead metaspace-oom thread-deadlock goroutine-leak
                 node-heap-oom event-loop-blocked hung-task time-drift
磁盘与文件系统   no-space-left inode-exhausted read-only-filesystem disk-io-high
                 fsck-failed mount-failed disk-readonly
网络与 DNS       connection-refused connection-timeout dns-resolution-failed port-in-use
                 502-bad-gateway 504-gateway-timeout tls-handshake-failed packet-loss
                 mtu-blackhole nat-port-exhausted
权限与证书       permission-denied sudo-failed selinux-denied certificate-expired
                 certificate-untrusted ssh-permission-denied
Kubernetes       crashloopbackoff imagepullbackoff pod-pending pod-evicted probe-failed
                 node-notready k8s-dns-failed k8s-pvc-pending etcd-slow apiserver-429
                 kubelet-not-ready cni-plugin-failed csi-mount-failed terminating-stuck
服务与中间件     redis-connection-failed mysql-connection-failed postgres-connection-failed
                 kafka-consumer-lag postgres-lock-wait postgres-connection-exhausted
                 redis-hotkey elasticsearch-yellow rabbitmq-queue-backlog
```

指南分支共 13 个分类、231 页。下面按用途列出主要学习内容(43 个工具对比与替代、45 个速查/矩阵/索引页、15 个路线图/检查清单、46 个学习路径与心智模型、11 个主题入口、6 个术语与索引页):

```
工具对比   ansible-vs-puppet ansible-vs-terraform argocd-vs-flux
           btrfs-vs-zfs cgroup-v1-vs-v2 containerd-vs-cri-o curl-vs-wget
           docker-vs-podman envoy-vs-nginx ext4-vs-xfs grafana-vs-kibana
           grpc-vs-rest haproxy-vs-nginx helm-vs-kustomize
           iptables-vs-nftables kafka-vs-pulsar kafka-vs-rabbitmq
           loki-vs-elk mysql-vs-mariadb nats-vs-kafka nats-vs-rabbitmq
           nginx-vs-caddy podman-vs-containerd postgres-vs-mongodb
           prometheus-vs-victoriametrics prometheus-vs-zabbix psql-vs-mysql
           redis-vs-memcached systemd-vs-sysvinit
           terraform-vs-cloudformation traefik-vs-nginx ollama-vs-vllm
           vllm-vs-sglang qdrant-vs-milvus emqx-vs-mosquitto
           temporal-vs-airflow valkey-vs-redis crossplane-vs-terraform
           karpenter-vs-cluster-autoscaler envoy-gateway-vs-nginx-ingress
           pgvector-vs-qdrant deprecated-commands cloud-equivalence
速查与矩阵 ansible-cheatsheet awk-cheatsheet bash-cheatsheet
           curl-cheatsheet docker-cheatsheet find-cheatsheet git-cheatsheet
           grep-cheatsheet jq-cheatsheet k8s-troubleshooting-cheatsheet
           kafka-cheatsheet kubectl-cheatsheet linux-permission-cheatsheet
           logql-cheatsheet mysql-cheatsheet
           network-troubleshooting-cheatsheet nginx-cheatsheet
           openssl-cheatsheet postgres-cheatsheet promql-cheatsheet
           redis-cheatsheet sed-cheatsheet ssh-cheatsheet
           systemd-cheatsheet tcpdump-cheatsheet terraform-cheatsheet
           tmux-cheatsheet yq-cheatsheet helm-cheatsheet
           kustomize-cheatsheet dockerfile-cheatsheet argocd-cheatsheet
           gpu-cheatsheet kubectl-jsonpath-cheatsheet
           linux-signal-cheatsheet http-status-cheatsheet dns-cheatsheet
           tls-cheatsheet k8s-rbac-cheatsheet cron-cheatsheet
           regex-cheatsheet version-eol-matrix platform-lifecycle-matrix
           common-ports cheatsheet-index
路线图     k8s-production-checklist linux-performance-triage
           observability-roadmap database-selection-roadmap
           container-security-checklist cicd-maturity-roadmap
           sre-oncall-checklist migration-readiness-checklist
           cost-optimization-checklist incident-response-playbook
           ai-infra-roadmap rag-production-checklist gpu-cluster-checklist
           platform-engineering-roadmap k8s-upgrade-checklist
学习路径   k8s-learning-path linux-learning-path devops-learning-path
           troubleshoot-learning-path middleware-learning-path
           ai-learning-path security-learning-path
           observability-learning-path database-learning-path
           network-learning-path lab-learning-path learning-paths
           windows-learning-path macos-learning-path sql-learning-path
           office-learning-path network-engineering-learning-path
           virtualization-learning-path testing-learning-path
           role-sre-onboarding role-backend-oncall role-data-platform
           role-ai-infra-oncall
心智模型   linux-mental-model k8s-mental-model devops-mental-model
           troubleshoot-mental-model middleware-mental-model ai-mental-model
           security-mental-model observability-mental-model
           database-mental-model network-mental-model windows-mental-model
           macos-mental-model sql-mental-model network-engineering-mental-model
           virtualization-mental-model testing-mental-model
主题入口   nginx-hub kafka-hub postgres-hub mysql-hub redis-hub security-hub cloud-hub data-engineering-hub programming-hub observability-hub
术语与索引 build-index migration-index error-code-index linux-command-map
           linux-long-tail-index glossary-index
```

另有入口页:`technology-selection-map` 用七条决策树把 43 篇工具对比与替代页分流,`public-postmortem-index` 按根因把 12 篇公开复盘和 12 篇 Runbook 串起来,`cheatsheet-index` 汇总 43 张速查表,`shortcuts-overview` 汇总 7 个平台的快捷键页,`glossary-index` 汇总 122 条术语与缩写。`nginx-hub`、`kafka-hub`、`postgres-hub`、`mysql-hub`、`redis-hub`、`security-hub`、`cloud-hub`、`data-engineering-hub`、`programming-hub`、`observability-hub` 是十个跨分支主题入口,`cloud-equivalence` 做六家云服务对照,`common-ports` 收常用端口。

中间件分支按服务划分:

```
日志与搜索     elasticsearch opensearch logstash kibana filebeat vector
消息与协调     kafka kafka-broker zookeeper schema-registry ksql rabbitmq
               kafka-connect mirrormaker debezium redpanda
网关与接入     nginx haproxy keepalived keycloak oauth2-proxy
               varnish openresty
物联网消息     emqx mosquitto vernemq nanomq
配置中心       nacos apollo
工作流与调度   temporal airflow prefect dagster
制品与仓库     nexus jfrog
数据与连接池   postgresql pgbouncer proxysql mysql-router
高可用与备份   patroni orchestrator redis-cluster mongodb-replica-set mysql-shell
               elasticsearch-cluster clickhouse-keeper tempo opensearch-dashboards
               pgbackrest wal-g percona-xtrabackup
缓存与云托管   memcached mongodb-atlas valkey keydb dragonfly garnet
向量检索       qdrant milvus weaviate chroma pgvector
全文搜索       meilisearch typesense solr
Java 生态      rocketmq dubbo shardingsphere seata canal arthas
```

教程分支分三类:

```
迁移与升级   migrate-docker-to-containerd migrate-iptables-to-nftables
             migrate-cgroup-v1-to-v2 migrate-mysql57-to-mysql8
             migrate-postgresql-major-version migrate-nginx-to-caddy
             migrate-helm-to-kustomize migrate-jenkins-to-github-actions
             migrate-elk-to-loki migrate-redis-to-valkey
             migrate-ingress-nginx-to-gateway-api migrate-mysql-to-postgresql
             migrate-elasticsearch-to-opensearch migrate-prometheus-to-victoriametrics
             migrate-nginx-ingress-to-traefik migrate-jenkins-to-gitlab-ci
             migrate-helm-to-argo-cd migrate-vm-to-kubernetes
             migrate-docker-compose-to-k8s
搭建与实战   build-k8s-cluster build-kafka-cluster build-postgresql-ha
             build-redis-cluster build-observability-stack build-cicd-pipeline
             build-argocd-gitops build-istio-mesh build-velero-backup
             build-vault build-keycloak-sso build-harbor build-prometheus-ha
             build-loki-ha build-cert-manager build-external-dns
             build-sealed-secrets build-argo-rollouts build-kyverno-policies
             build-cilium-network build-postgresql-pitr build-mysql-ha
             build-mongodb-replica-set build-kafka-connect build-argo-workflows
             build-tekton build-flux build-gatekeeper build-falco build-openbao
             build-temporal build-airflow build-clickhouse build-starrocks
             build-minio build-ceph
故障演练     lab-disk-full lab-inode-exhausted lab-cpu-100 lab-network-latency
             lab-pod-pending lab-crashloopbackoff lab-dns-failure lab-pvc-pending
             lab-mysql-deadlock lab-postgres-connection-exhausted
             lab-kafka-consumer-lag lab-redis-hotkey lab-oom-killed
             lab-imagepullbackoff lab-node-notready lab-certificate-expired
             lab-nginx-502 lab-helm-failed lab-kafka-rebalance
             lab-es-unassigned lab-etcd-quorum lab-mysql-replication-lag
             lab-k8s-upgrade lab-cert-rotation lab-db-failover lab-etcd-restore
             lab-regional-failure lab-redis-failover lab-kafka-broker-replace
             lab-backup-restore-verification lab-velero-restore lab-postgres-pitr
             lab-kafka-restore lab-es-restore lab-dns-failover
```

AI 与 MLOps 分支按方向划分:

```
GPU 与加速   nvidia-smi nvitop nvtop cuda nccl dcgm-exporter
             nvidia-container-toolkit hami gpu-burn bitsandbytes flash-attn transformers
             slurm gpu-xid nccl-hang gpu-node-lifecycle
推理与服务   ollama vllm sglang llama-server triton huggingface-cli
             tgi lmdeploy xinference openllm tensorrt-llm gpustack
             triton-inference-server ray-serve bentoml
             vllm-oom model-load-failed inference-latency
推理优化     vllm-tuning quantization speculative-decoding
训练与编排   torchrun deepspeed accelerate ray kubeflow llama-factory
             peft trl axolotl unsloth megatron-lm optuna ray-scheduling
             training-loss-anomaly checkpoint-corruption distributed-training-hang
             rag-retrieval-quality-incident embedding-model-migration
             agent-runtime-observability inference-autoscaling
RAG 与应用   langchain llamaindex ragflow dify fastgpt docling
RAG 运维     weaviate-ops chroma-ops milvus-ops graphrag reranker
评估与安全   ragas deepeval guardrails-ai llama-guard promptfoo
             inspect-ai garak langsmith
Agent 与编排 langgraph crewai autogen mcp dspy pydantic-ai
             smolagents openai-agents-sdk a2a
实验与数据   mlflow dvc wandb tensorboard label-studio lm-eval
             langfuse phoenix evidently clearml comet neptune model-registry
```

Office 分支按方向划分:

```
Excel 基础    excel-basics excel-shortcuts excel-sort-filter
              excel-conditional-formatting excel-data-validation
              excel-freeze-print excel-charts
Excel 函数    excel-functions excel-sumifs excel-if excel-vlookup
              excel-xlookup excel-index-match excel-countifs
              excel-text-functions excel-date-functions
数据分析      excel-pivot-table excel-dynamic-arrays excel-power-query
              excel-power-pivot excel-what-if excel-dashboard
宏与 VBA      excel-macro-recording vba-basics vba-range-cells
              vba-loops vba-workbook vba-error-handling
Word          word-shortcuts word-styles word-toc word-page-setup
              word-mail-merge word-track-changes word-fields word-find-replace
              word-headers-footers word-tables word-forms
PowerPoint    ppt-shortcuts ppt-master-slides ppt-create
              ppt-transitions-animations ppt-presenter-view ppt-export-templates
```

Office 页面按“适用场景 → 核心操作/语法 → 示例 → 易错点 → 相关条目 → 参考链接 → 读完自测”组织,并在涉及版本差异时标注 Excel 365/2021/2019、Word 与 PowerPoint 的桌面版/网页版边界。Excel 函数页统一说明错误值、引用方式和版本兼容;PowerPoint 页覆盖新建、母版、动画、演讲者视图与导出;Word 页补充页眉页脚、表格和表单;VBA 页默认使用 `.xlsm`,并强调宏安全、状态恢复与回滚。

其中 **`ecosystem-status`** 是一页专门的生态状态汇总:已退役/已归档的项目(含时间点与替代方案)、发生重大变更的项目(如 kube-proxy 的 IPVS 模式废弃、containerd 2.x 配置格式变更)、以及已从 CNCF 毕业的项目。写内容时如引用第三方工具,建议先对照该页确认其是否仍在维护。

2026-10 做过一次版本巡检,更新了 15 个高频页的版本号、安装清单和废弃声明(Kubernetes 1.37、Helm 3.22/4.3、Argo CD 3.5、KEDA 2.21、Karpenter 1.15、etcd 3.7、Kafka 4.x KRaft、RabbitMQ 4.x quorum 队列等),并在 `ecosystem-status` 增加了带日期的版本矩阵。版本会继续变化,升级前以官方 release notes 为准。

> 各页面的 `### 注意` 小节记录的是**经核实的真实坑点**与常见误传的纠正,而非泛泛的最佳实践。

## 内容与许可

本站内容（除另有标注外）采用 [LICENSE](LICENSE) 的 MIT 许可，Copyright © 2026 dos2un1x。

全站 2,870 页，按 21 个分支、186 个分类组织：

- Linux：874 页
- Windows：103 页
- macOS：71 页
- Kubernetes：282 页
- DevOps：129 页
- 排障：182 页
- 安全：80 页
- 云平台：80 页
- 数据工程：80 页
- 编程语言：80 页
- 可观测性：80 页
- 网络工程：36 页
- 虚拟化与私有云：36 页
- 指南：231 页
- 中间件：81 页
- 教程：102 页
- AI 与 MLOps：146 页
- AI 安全：88 页
- Office：45 页
- SQL：44 页
- 测试与质量：20 页

引用第三方工具或文档时，页面内保留官方来源链接；正文、示例取舍与排错说明由本站组织。分发或复用内容时请保留 LICENSE。

## 联系与支持

扫码添加微信、加入交流群，或赞赏支持。

需要 `command` 私有子模块权限以完整构建？请扫码添加作者微信或加入交流群，并附上你的 GitHub 账号与用途。

| 加我微信 | 加入交流群 | 赞赏支持 |
| :---: | :---: | :---: |
| <img src="images/wechat-user.jpg" width="220" alt="dos2unix 微信二维码"> | <img src="images/wechat-group.jpg" width="220" alt="command-hub 微信交流群二维码"> | <img src="images/wechat-reward.jpg" width="220" alt="dos2unix 赞赏码"> |
| 扫码添加作者微信 | 扫码加入交流群（7 天内有效） | 扫码赞赏支持 |
