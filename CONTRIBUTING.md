# 内容规范

写给「往本站加页面」的人(以及 AI agent)。遵守本规范,构建就不会失败。

> `command/` 是私有仓库 `dos2un1x/command` 的 git submodule。没有该仓库读取权限时，`npm test` 仍可运行，但 `npm run build` / `npm run verify` 会提示初始化子模块并停止。内容改动要提交到 `command` 子模块仓库，再在 `command-hub` 更新子模块指针，详见根目录 README。

## 新增一个命令页

在对应分支目录下新建 `command/<分支>/<slug>.md`:

```markdown
<slug>
===

一行中文描述

## 补充说明

**<slug>** 是……

### 语法

```shell
命令或 YAML 清单示例
```

### 注意

1. ……

### 相关命令

- `kubectl` — Kubernetes集群管理工具

### 参考链接

- [标题](https://example.com)
```

### 两条硬性规则

1. **第一行必须与文件名(去掉 `.md`)完全一致。**
   产物文件名取标题,而链接取文件名 —— 二者不一致必然 404。
   构建会拦截并报错（标题误写会让产物名与链接不一致，产生 404）。

2. **文件名必须是 ASCII slug**(`pod`、`kube-proxy`),不能有空格或中文。
   中文只能出现在描述与正文里。

### 描述怎么解析

描述取自 `===` 之后、**第一个 `##`** 之前的内容,会进入搜索索引与列表页。
`===` 后必须有一个空行。

### 命令页面的四种形态

| | Linux(紧凑速查) | Kubernetes(完整条目) | DevOps(工具速查) | 排障(故障排查) |
|---|---|---|---|---|
| 篇幅 | 20–120 行,中位约 56 | 180–280 行,中位约 244 | 30–70 行 | 30–60 行 |
| 说明 | `## 补充说明` | `## 补充说明` | `## 补充说明` | `## 现象` |
| 示例 | `### 常用示例` | `### 语法` | `### 常用示例` | `## 快速定位` |
| 坑点 | `## 易错点与排错` | `### 注意` | `## 易错点与排错` | `## 常见根因` + `## 修复` |
| 其他 | 可选 `### 相关命令` | `### 相关命令` + `### 参考链接` | 可选 `### 相关命令` | 可选 `### 相关命令` |

格式校验只强制**标题与文件名一致、ASCII slug、描述非空**;小节结构是内容约定,不参与校验(分类归属另由构建强制,见文末)。

- Linux 长尾/冷门工具页优先写“常用示例 + 易错点与排错”,不为凑篇幅复制通用说明。
- Kubernetes 页面保持完整四段式(`补充说明` / `注意` / `相关命令` / `参考链接`)。
- DevOps 页面保持工具速查风格:配置片段 + 真实坑点,命令与配置文件都用 ` ```shell ` 围栏。
- 排障页面按“现象 → 快速定位 → 常见根因 → 修复 → 相关命令”组织,面向**具体报错或故障现象**,而不是介绍某个工具。
- 中间件页面沿用 DevOps 工具速查风格:服务端启动/配置 + 真实坑点,命令与配置片段都用 ` ```shell ` 围栏。
- AI 与 MLOps 页面沿用工具速查风格:安装/启动/调用 + 显存、并发、版本差异等真实坑点。涉及 GPU 的页面要写明显存估算、可见设备和驱动兼容性;涉及推理服务的页面要写清上下文长度、并发和健康检查。
- SQL 页面沿用内容型写法:先给可执行示例,再讲易错点;示例默认 MySQL 8.0,PostgreSQL/SQLite 差异只放在“方言差异”或注释里。`UPDATE`/`DELETE` 要写“先 SELECT 验证 → 事务内执行 → 复核 → ROLLBACK/COMMIT”;`CREATE/ALTER/TRUNCATE/DROP` 必须说明 DDL 隐式提交、不能用 `ROLLBACK` 撤销。
- 测试与质量页面按“适用场景 → 核心概念/语法 → 常用示例 → 易错点 → 相关条目 → 参考链接 → 读完自测”组织,每页 80–150 行。示例要能复制执行,写清 CI 命令、断言/阈值和真实易错点,不要只贴工具介绍。
- 网络工程页面按“适用场景 → 核心概念/常用命令 → 易错点 → 相关条目 → 参考链接 → 读完自测”组织,每页 50–90 行。厂商命令要标注 Cisco/华为/H3C/Juniper/锐捷差异;改 VLAN/Trunk、路由、ACL、NAT、防火墙策略必须写影响范围与回滚命令。
- 虚拟化与私有云页面沿用内容型写法,标注 Proxmox VE、VMware vSphere、libvirt、OpenStack、Ceph 的版本差异;删除虚拟机、合并快照、迁移、扩容存储必须写备份、维护窗口与恢复方式。
- Linux 服务器硬件页面沿用 Linux 紧凑速查风格,涉及 RAID 重建、固件升级、拔盘/换盘、清盘的操作必须先写影响范围、备份和回滚;不要省略厂商/机型差异。
- Windows 页面沿用 Linux 紧凑速查风格(40–120 行),CMD 提示符写 `C:\>`,PowerShell 页写 `PS C:\>`;危险命令(`diskpart clean`、`bcdedit`、`reg delete`、`wbadmin`)必须在示例前写影响范围与恢复方式。
- macOS 页面沿用紧凑速查风格,提示符写 `%`;要标注 BSD 与 GNU 选项差异,以及 Apple Silicon/Intel、macOS 版本差异。危险命令(`csrutil disable`、`diskutil eraseDisk`、`launchctl unload -w`)必须在示例前写影响范围与恢复方式。
- PowerShell cmdlet 页面使用官方大小写作为文件名与标题(如 `Get-ChildItem.md`);示例默认兼容 Windows PowerShell 5.1,7.x 差异单独标注,不默认展示跳过证书校验或关闭执行策略的参数。

### 指南分支的九种写法

- **对比页**:`## 结论先行` → `## 核心差异`(表格)→ `## 怎么选` → `## 注意` → 可选 `## 相关命令`。结论要明确,差异要能指导选择,不写中立无用的“各有优劣”。
- **速查表**:`## 常用命令` / `## 场景速查`(或 `## 分层排查`)→ `## 易错点` → 可选 `## 相关命令`。命令按使用场景分组,每页控制在 40–60 行。
- **路线图/检查清单**:`## 使用方式` → `## 检查清单`(按阶段或维度分组,用 `- [ ]`)→ `## 常见误区` → `## 相关条目`。每项要可执行、可判断,不要写成泛泛的原则;相关条目指向站内已有页面,形成内链。
- **学习路径**:`## 使用方式` → 3–4 个阶段(每阶段含目标、阅读顺序、动手任务、过关标准)→ `## 常见误区` → `## 读完自测` → `## 相关条目`。阅读顺序只挑必要页面,用真实站内链接;每阶段必须有可执行的动手任务,不要写成“读完这些页面”的清单。
- **主题入口**:按“配置与命令 → 排障 → 搭建/演练 → 恢复与选型”分组,由 `assets/data/topic-hubs.json` 生成;新增主题时改 JSON,再跑 `npm run data-pages` 与 `npm run verify`。
- **Windows 系统操作**:`## 适用场景` → `## 前置条件` → `## 操作步骤` → `## 验证` → `## 回滚与风险` → `## 相关命令` → `## 参考链接` → `## 读完自测`。注册表、磁盘、恢复类操作必须写备份与不可逆风险。
- **PowerShell 概念**:`## 适用场景` → `## 核心概念` → `## 常用操作` → `## 易错点` → `## 相关命令` → `## 参考链接` → `## 读完自测`,并标注 5.1/7.x 差异。
- **Vim 系列**:基础页讲模式、移动、编辑、保存退出;进阶页讲搜索替换、文本对象、寄存器、宏、分屏与折叠;配置页讲 `.vimrc`、键位、插件管理与 LSP;对比页结论先行。
- **快捷键**:按场景分组的表格,列统一为“快捷键 | 作用 | 备注”;每页至少 25 组,标注平台差异与容易误按的组合。

### 教程分支的写法

教程页按“适用场景 → 前置条件 → 步骤 → 验证 → 回滚 → 常见坑 → 相关命令”组织,每页 60–100 行。步骤要可执行,验证和回滚必须写清楚;不要只贴命令而不说明前置条件和影响范围。

### 故障演练的写法

故障演练放在教程分支的 `lab` 类目,按“演练目标 → 环境准备 → 注入故障 → 观察现象 → 判断与定位 → 修复 → 复盘 → 延伸阅读 → 读完自测”组织,每页 80–140 行。要求:

- 只使用一次性虚拟机、kind/minikube 或本地 Docker Compose,并在页面开头写清隔离边界。
- 必须包含清理/回滚命令;磁盘、CPU、网络实验要明确禁止影响宿主机或生产。
- 至少指出一个“容易误判”的点,让读者先写假设再验证,而不是照着答案改。

目前有 12 个基础、10 个进阶、13 个变更/恢复演练和 12 个安全/云平台专项,共 47 个。新增或修改演练后,同步更新 `command/guide/lab-learning-path.md` 的总览表、阶段顺序和 `command/tutorial/categories.json` 的 `lab` 分类;同时必须在 `assets/data/lab-status.json` 登记状态、最后核对日期和环境,否则构建会因 Lab 状态校验失败。

### 读完自测的写法

工具、概念和排查页可以在页尾加 `## 读完自测`,格式固定为 3 个问题 + 一个折叠答案块:

```
## 读完自测

合上页面，先回答，再展开对照。

1. 问题一
2. 问题二
3. 问题三

<details>
<summary>答案</summary>

1. 答案一
2. 答案二
3. 答案三

</details>
```

问题要考判断和易错点,答案必须能在本页找到依据。构建时会把所有自测抽成 `js/questions.json`,供 `/review.html` 抽题;复习页支持按分支筛选、只练错题、连续答对两次移出随机池和每日一题,因此答案保持单行、编号与问题一一对应。

### 诊断向导的写法

`/diagnose.html` 的决策树数据在 `assets/data/diagnose.json`,是一个数组。每棵树包含 `id`、`tag`、`title`、`desc`、`start` 和 `nodes`:

- `question` 节点:必须有 `question`、`hint` 和 `options`;每个选项有 `label` 和 `next`,指向同一棵树里的节点。
- `result` 节点:包含 `title`、`summary`、`commands`(可复制命令)和 `links`(站内相对链接,如 `troubleshoot/502-bad-gateway.html`)。

构建会校验 `start` 存在、选项指向有效节点、每棵树至少有一个结果、所有节点从 `start` 可达;`check-links` 会校验结果页链接。新增树后跑 `npm run verify`。

### AI 分支的写法

AI 页面按“补充说明 → 常用示例 → 易错点与排错”组织,每页 40–80 行。重点写清 GPU/显存、CUDA/NCCL 版本、模型格式、服务端并发和健康检查;不要只贴安装命令。

### 其他约定

| 项 | 约定 |
|---|---|
| 代码围栏 | 用正确语言标注:命令用 ` ```shell `,YAML 用 ` ```yaml `,SQL 用 ` ```sql `,Python 用 ` ```python `;不要把 YAML 清单塞进 shell 围栏 |
| 坑点小节 | 写**真实易踩的坑**,不写泛泛的最佳实践 |
| 参考资料 | 指向官方文档,不用第三方博客 |
| 站内链接 | 内容页优先用相对路径(`../k8s/kubectl.html`),这样 `file://` 预览、子路径部署和站点根部署都能用;根相对路径(`/k8s/kubectl.html`)仍受支持,`check-links` 会校验两者 |

## 内容质量要求

**准确性优先于篇幅。** 写入任何参数、CRD 名、chart 名之前先查官方文档或仓库源码。
本仓库的 `### 注意` 小节里记录了大量**对广泛流传的误传的纠正** —— 保持这个标准。

尤其注意**时效性**:凡是引用第三方项目,先确认它是否仍在维护。
已退役项目与重大变更统一记录在 `command/k8s/ecosystem-status.md`。
若某项目已归档或停止维护,在 `## 补充说明` 开头显著写明(含时间点与替代方案)。

## 内容与许可

本站新增页面默认采用仓库根目录 [LICENSE](LICENSE) 的 MIT 许可，并视为本站自有内容。

- 引用第三方工具或文档时，在页内保留官方来源链接，不整段复制他人内容。
- 命令语法、选项名和官方示例不受限制；说明、示例取舍和坑点应自行组织。
- 新增或修改内容后运行 `npm run verify`。

## 内容差异化

新增长尾页或改写存量页时，优先搜索量大、操作风险高的命令，写清“常用示例”与“易错点与排错”，而不是重复命令手册。每批改完运行 `npm run verify`。

## 新增一个分支

1. 建目录 `command/<分支id>/`,放入 `.md`
2. 在 `branches.json` 的 `branches` 数组加一条:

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

分支标签、搜索索引、总览页分组、计数全部自动更新,**无需改代码**。

`id` 必须与目录名一致;`"default": true` 只能有一个。
新分支不需要任何 `legacy` 标记。

## 页面迁移

页面可以在分支间迁移，更新 `categories.json` 与站内链接即可。

## 新增页面必须归类(Linux / Windows / macOS / Kubernetes / DevOps / 排障 / 安全 / 云平台 / 数据工程 / 编程语言 / 可观测性 / 网络工程 / 虚拟化与私有云 / 指南 / 中间件 / 教程 / AI 与 MLOps / AI 安全 / Office / SQL / 测试与质量)

二十一个分支都已接入二级分类,页面必须在对应文件里归类:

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

漏归类、分类 id 不存在、映射了不存在的页面,`npm run build` 都会直接失败。
新增分类时同时补 `categories` 数组(含 `desc` 与 `longDesc`)和该分类下的页面。
改完分类后运行 `npm run category-map`,重新生成分类映射表供人工审阅。
