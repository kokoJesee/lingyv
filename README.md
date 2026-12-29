# 翎语（Lingyv）

清华-腾讯 S-Makers 向善创客计划青少年心理平台 · 面向个人的 **Personal Emotional Agent**。

![Python 3.12+](https://img.shields.io/badge/Python-3.12+-3776AB?logo=python&logoColor=white) ![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white) ![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?logo=next.js&logoColor=white) ![DeepSeek](https://img.shields.io/badge/LLM-DeepSeek-4D6BFE)

[在线演示（静态前端）](https://qsinghua.lingozm.cn/) · [运行与配置](docs/getting-started.md) · [部署指南](docs/tencent-product-deployment.md) · [文档导航](#文档)

![翎语 · 心象宇宙封面](docs/assets/cover.png)

<p align="center">
  <img src="docs/assets/tsinghua-xlab-logo.png" alt="清华经管学院 · 清华 x-lab" width="420" />
  &nbsp;&nbsp;
  <img src="docs/assets/tencent-ssv-logo.png" alt="腾讯 SSV" width="330" />
</p>

> 这个世界从不缺少问题，缺少的是愿意用最好的工具去解决它们的优秀人才。

## 项目简介

**翎语**是一个关系优先的情绪支持 Agent，以「**一本装着四颗彩虹星球的心象手账本**」作为交互载体。用户可先漫游云岚星、橘尾屿、虹汐湾、苔月秘森，遇见拥有独立故事与性格的旅伴（**拾光**、**橘盐**、**浪仔**、**绒耳**及访客**未蓝**、**栖雨**），通过受控故事剧场与自然对话建立陪伴；需要整理经历时，再主动喊停打开**五色心象画布**（事实 / 解释 / 情绪 / 需要 / 留白）与视角实验室，以及 **Keep / Release / Next** 收藏卡、身心潮汐手账、2.5D 多星球成长档案与现实支持桥梁。

## 核心特性

- **关系先于报告**：旅伴拥有各自的世界观与故事，保持连续对话，不把每轮聊天变成分析表。
- **理解权在用户手里**：AI 理解只是待确认假设，支持逐栏修改、留空与按版本确认。
- **支持形成闭环**：通过 Keep / Release / Next 将理解转为记录、放下或小行动，`Release` 文本不写入经历卡。
- **记忆有边界**：默认内存运行，聊天不会自动变成长期记忆；保存与跨会话参考均需用户显式授权。
- **工程与隔离保障**：提供账号隔离、Origin/CSRF 校验与并发/超时/预算控制，并内置语音转写、画布、长期记忆与离线评测能力。

## 快速开始

环境要求：Python 3.12+、Node.js 22+（示例为 PowerShell，macOS / Linux 见 [运行与配置](docs/getting-started.md)）。

**仅运行前端演示（无需 Python / API Key）：**

```powershell
cd frontend
npm ci
npm run dev
```

打开 [http://127.0.0.1:3000](http://127.0.0.1:3000) 即可体验静态演示。

**启动完整产品模式（前端 + 后端）：**

```powershell
# 终端 1：产品后端（先复制 .env.example 为 .env 并填入 DEEPSEEK_API_KEY）
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
$env:PRODUCT_ORIGIN = 'http://127.0.0.1:3070'
$env:PRODUCT_COOKIE_SECURE = 'false'
$env:LLM_MAX_TOKENS = '1800'
.\.venv\Scripts\python.exe -B -m uvicorn app.product.main:create_app --factory --host 127.0.0.1 --port 8070 --workers 1

# 终端 2：前端代理到产品后端
cd frontend
npm ci
$env:LOVESTONE_PRODUCT_API_URL = 'http://127.0.0.1:8070'
npm run dev -- --port 3070
```

更多环境变量、后端工程模式（CLI / 语音 / 画布 / 记忆）、测试与部署说明见 [docs/getting-started.md](docs/getting-started.md)。

## 项目结构

```text
app/
├── product/      # 账号、CSRF、经历卡与旅伴聊天
├── agent/        # 会话编排、上下文与四字段反思
├── psychology/   # 结构化心理适配层与提示词
├── audio/        # 语音输入与腾讯云 ASR
├── calls/        # 外部调用统一调度
├── evaluation/   # 离线工程评测
├── wearables/    # 模拟可穿戴指标与 LifeSnaps 回放
├── services/     # 存档、长期记忆 L2 与画布 M1 服务
└── main.py       # 本机调试与评测 API（仅绑定 127.0.0.1）
frontend/         # Next.js + React + TypeScript 前端
deploy/           # Docker / Compose / Caddy 单机部署配置
docs/             # 设计、接口契约、运行与部署文档
tests/            # 后端自动化测试
```

## 文档

- **运行与部署**：[运行、配置与测试](docs/getting-started.md) · [产品闭环与 API](docs/product-loop.md) · [腾讯云部署](docs/tencent-product-deployment.md)
- **架构与设计**：[画布设计](docs/canvas-design.md) · [长期记忆设计](docs/long-term-memory.md) · [接口预留清单](docs/api-reservations.md) · [设计示意图](docs/assets/diagrams)
- **工程与契约**：[四字段理解契约](docs/structured-reflection-loop.md) · [运行契约](docs/runtime-contract.md) · [语音输入](docs/voice-input.md) · [调用调度](docs/call-scheduler.md) · [开发约定](AGENTS.md)

## 免责声明

- 本项目为比赛与工程原型，AI 输出仅供参考，**不构成心理诊断、治疗建议或危机干预替代**；心理策略仍处于 `unreviewed` 状态。
- 线上官网当前为静态演示；可穿戴趋势与 LifeSnaps 回放使用模拟或开发数据。
- 目前经历卡与记忆库为明文 SQLite，公网正式服务前仍需补齐加密运维、专业审核与未成年人隐私合规流程。

## 许可证

本项目基于 [MIT License](LICENSE) 开源。
