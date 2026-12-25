# 本地运行、配置与开发指南

本文收纳 **翎语（Lingyv）** 的详细配置、后端工程模式、测试命令与部署入口。只想快速跑起前端或产品闭环，请直接看 [README](../README.md#快速开始)。

## 环境要求

- **Python 3.12+**
- **Node.js 22+**

以下示例默认使用 Windows PowerShell。macOS / Linux 可将 `py -3.12` 改为 `python3`，`.venv\Scripts\python.exe` 改为 `.venv/bin/python`，环境变量改为 `VAR=value command` 形式。

## 配置说明

复制示例配置（根目录已有 `.env` 时请跳过，避免覆盖已有密钥）：

```powershell
Copy-Item .env.example .env
```

如需将离线评测报告输出到个人目录，可复制 `local.paths.example.json` 为 `local.paths.json`。`.env` 和 `local.paths.json` 均已被 `.gitignore` 忽略，请勿提交凭据。

| 环境变量 | 默认值 | 用途 |
|---|---|---|
| `DEEPSEEK_API_KEY` | 空 | DeepSeek 服务端 API Key（仅留在后端） |
| `DEEPSEEK_MODEL` | `deepseek-flash` | 对话与结构化模型名称 |
| `LLM_MAX_TOKENS` | `800` | 单次模型输出上限（运行结构化四字段支持建议设为 `1800`） |
| `PRODUCT_ORIGIN` | `http://localhost:3000` | 产品 API 允许的前端源（需与浏览器地址完全一致） |
| `PRODUCT_COOKIE_SECURE` | `true` | 是否仅通过 HTTPS 发送登录 Cookie（本地 HTTP 需显式设为 `false`） |
| `PRODUCT_DATA_DIR` | `data/product` | 产品账号与经历卡 SQLite 目录 |
| `PSYCHOLOGY_ENABLED` | `false` | 是否启用工程入口的结构化心理支持流程 |
| `PSYCHOLOGY_DEMO_MODE` | `false` | 是否启用固定脚本模拟演示（产品入口强制关闭） |
| `MEMORY_ENABLED` / `MEMORY_DB_PATH` | `true` / `data/memories.sqlite3` | 长期记忆 L2 开关与 SQLite 路径 |
| `CANVAS_ENABLED` / `CANVAS_ENCRYPTION` | `true` / `true` | 画布 M1 开关与内容列 AES-256-GCM 加密开关 |
| `ASR_PROVIDER` | `disabled` | 语音识别供应商，设为 `tencent` 时需配置 `TENCENT_SECRET_ID` / `TENCENT_SECRET_KEY` |

完整配置项见 [app/config/settings.py](../app/config/settings.py)。

## 后端工程模式（CLI / API / 语音 / 画布与记忆）

`app.main:app` 用于本机工程联调（仅绑定 `127.0.0.1`，**不要直接代理到公网**），包含通用会话、草稿、语音转写 `/voice`、调用调度统计 `/runtime/calls`、画布 M1、长期记忆 L2 与离线评测：

```powershell
# 离线演示（不读取 .env，不调用真实模型）
.\.venv\Scripts\python.exe -B -m app.cli --demo
.\.venv\Scripts\python.exe -B -m app.cli --draft-demo
.\.venv\Scripts\python.exe -B -m app.cli --context-demo
.\.venv\Scripts\python.exe -B -m app.cli --archive-demo

# 启动本机工程 API
.\.venv\Scripts\python.exe -B -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

启动后可访问：

- API 文档：`http://127.0.0.1:8000/docs`
- 语音输入页：`http://127.0.0.1:8000/voice`（详见 [语音输入说明](voice-input.md)）
- 外部调用调度统计：`GET http://127.0.0.1:8000/runtime/calls`

如需在无 Key 时让前端连接工程模式体验持续支持闭环，可在后端设置 `PSYCHOLOGY_ENABLED=true`、`PSYCHOLOGY_DEMO_MODE=true`，并在前端设置 `LOVESTONE_AGENT_API_URL=http://127.0.0.1:8000`。

终端聊天中可输入 `/help` 查看全部指令（`/new`、`/sessions`、`/use`、`/history`、`/draft-*`、`/save`、`/restore`、`/clear` 等）。Windows 下也可用 `.\dev.ps1 -Mode demo / chat / api / test / eval / archive-demo / check / setup`。

## 开发与测试

```powershell
# 后端单元测试（使用模拟模型，不访问外部供应商）
.\.venv\Scripts\python.exe -B -m pytest -q -p no:cacheprovider

# 离线工程评测（报告默认写入 reports/）
.\.venv\Scripts\python.exe -B -m app.evaluation

# 前端检查与构建
cd frontend
npm run typecheck
npm test
npm run build
```

真实供应商联调脚本为 `python -m scripts.verify_live_product --live`（使用虚构材料与临时数据库；未配置 Key 时返回 `not_run`）。

## 部署

`deploy/` 目录包含单机部署所需的 `Dockerfile.api`、`Dockerfile.web`、`compose.yaml`、`Caddyfile` 与 `.env.server.example`。服务器准备、HTTPS 配置和域名切换步骤见 [腾讯云单机部署说明](tencent-product-deployment.md)。

> 当前产品入口（`app.product.main:create_app --factory`）的活跃对话与设备数据保存在进程内，必须以**单 worker** 运行；横向扩容需先引入共享状态方案。

## 当前模块边界

- 线上官网当前为 EdgeOne 静态演示，尚未部署后端服务或配置真实 DeepSeek API Key。
- 画布 M1 与长期记忆 L2 目前挂载在工程入口 `app/main.py`；画布自动起草、卡片导出与记忆自动提议等端点为 `501` 预留。
- 可穿戴 30 指标与 LifeSnaps 回放目前均为模拟或开发数据，未接入真实硬件。
- 心理策略与文案仍为 `unreviewed` 状态，工程测试不代表专业心理效果或安全审核通过。
