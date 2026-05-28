# 市场活动报名与线索转化系统 (MVP)

一个完整的 B2B 市场活动从报名到线索分配的增长闭环系统 MVP 版本。

---

## ⚡ 一键启动（只需 2 步）

### 环境要求
- Docker 20.10+
- Docker Compose 2.0+
- 空闲端口: 3000, 3001, 5432

### 方式一：使用一键脚本

```bash
# 1. 进入项目目录
cd next-prisma-mvp

# 2. 执行一键启动脚本
chmod +x init.sh
./init.sh
```

### 方式二：手动执行

```bash
# 1. 构建并启动所有服务
docker-compose up -d --build

# 2. 查看初始化进度（可选）
docker-compose logs -f api
```

---

## ✅ 启动完成后

### 等待初始化完成

首次启动需要等待 **1-2 分钟**，API 容器会自动执行：

```
✅ 数据库连接检查
✅ Prisma Client 生成
✅ 数据库表结构同步
✅ 种子数据导入（测试用户 + 示例活动）
🚀 启动 NestJS 开发服务器
```

### 查看初始化进度

```bash
# 查看 API 日志
docker-compose logs -f api
```

看到以下日志表示初始化完成：
```
========================================
✅ 初始化完成！
========================================
📍 服务信息:
   API 地址: http://localhost:3000
🔑 测试账号:
   邮箱: marketer@example.com
   密码: market123
```

---

## 📍 访问地址

| 服务 | 地址 | 说明 |
|------|------|------|
| 前端 | http://localhost:3000 | Web 应用 |
| API | http://localhost:3001 | API 服务 |
| 数据库 | localhost:5432 | PostgreSQL |

---

## 🔑 测试账号

| 字段 | 值 |
|------|-----|
| 邮箱 | `marketer@example.com` |
| 用户名 | `marketer` |
| 密码 | `market123` |

---

## 📊 预置示例数据

系统已预置一个已发布的活动：

| 字段 | 值 |
|------|-----|
| 活动名称 | **2024产品发布会** |
| 状态 | **已发布** |
| 场次 | 主会场 |
| 名额 | **2个名额** |
| 时间 | 启动后 7 天 |

登录后即可在活动列表中看到此活动，直接开始验收测试。

---

## 🧪 验收步骤

### 登录系统

1. 打开浏览器访问: http://localhost:3000
2. 使用测试账号登录:
   - 邮箱: `marketer@example.com`
   - 密码: `market123`
3. 登录后自动跳转到活动列表页
4. 应该能看到已发布的活动: **2024产品发布会**

---

### 步骤 1：公开页报名

**方式 A：通过前端页面**

1. 在活动列表页点击「2024产品发布会」进入详情页
2. 点击「查看报名页」按钮
3. 跳转到公开报名页 (`/register/:id`)
4. 填写报名信息：
   - 选择场次: `主会场`
   - 姓名: `张三`
   - 手机号: `13800138001`
   - 邮箱: `zhangsan@example.com`
   - 公司: `科技公司`
   - 职位: `技术总监`
5. 点击「立即报名」
6. **预期结果：显示「报名成功」**

**方式 B：通过 API（测试幂等性）

```bash
# 先获取活动 ID（从活动详情页 URL 中获取）
# 例如: /campaigns/abc123 → ID 是 abc123

# 获取活动详情获取 sessionId
curl http://localhost:3001/api/campaigns/public/<campaign-id>

# 报名
SESSION_ID="your-session-id"

curl -X POST http://localhost:3001/api/registrations/register \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "'"${SESSION_ID}"'",
    "name": "张三",
    "phone": "13800138001",
    "email": "zhangsan@example.com",
    "company": "科技公司",
    "jobTitle": "技术总监"
  }'
```

---

### 步骤 2：重复手机号报名被拒绝（幂等验证）

1. 在同一报名页再次报名
2. 使用相同手机号 `13800138001`
3. 修改姓名为「李四」
4. 点击「立即报名」
5. **预期结果：显示错误「您已报名此活动」**

---

### 步骤 3：名额防超卖验证

1. 报名第二个人，使用手机号 `13800138002`
2. **预期结果：显示「报名成功」（名额 2，已用 2）
3. 尝试报名第三个人，使用手机号 `13800138003`
4. **预期结果：显示错误「名额已满」**

---

### 步骤 4：签到核销

1. 返回活动详情页
2. 在报名列表中看到「张三」的记录
3. 点击「生成码」按钮
4. 记录生成的核销码（如 `A1B2C3`）
5. 点击「签到核销」进入签到页
6. 输入核销码，点击「确认签到」
7. **预期结果：显示「签到成功」**

---

### 步骤 5：核销幂等验证

1. 在签到页再次输入相同的核销码
2. 点击「确认签到」
3. **预期结果：显示「已签到」（不重复生成事件，状态返回已签到）

---

### 步骤 6：转为销售线索

1. 返回活动详情页
2. 报名记录中的「张三」显示「已签到」
3. 点击「转线索」按钮
4. **预期结果：报名记录转为线索**

---

### 步骤 7：漏斗页查看统计

1. 在活动详情页点击「转化漏斗」按钮
2. 跳转到转化漏斗页
3. **预期结果：显示正确的转化漏斗数据**

   | 阶段 | 数量 | 转化率 |
   |------|------|--------|
   | 报名 | 2人 | 100% |
   | 签到 | 1人 | 50% |
   | 线索 | 1人 | 100% |

---

## 📋 常用命令

### 服务管理

```bash
# 查看服务状态
docker-compose ps

# 停止服务
docker-compose down

# 停止服务并删除所有数据（重置）
docker-compose down -v

# 重新构建并启动
docker-compose up -d --build

# 重启服务
docker-compose restart
```

### 查看日志

```bash
# 查看所有日志
docker-compose logs -f

# 只看 API 日志
docker-compose logs -f api

# 只看 Web 日志
docker-compose logs -f web

# 只看 PostgreSQL 日志
docker-compose logs -f postgres

# 查看最近 100 行日志
docker-compose logs --tail=100 -f api
```

### 数据库操作

```bash
# 进入 PostgreSQL 命令行
docker-compose exec postgres psql -U postgres -d campaign_db

# 查看所有表
\dt

# 退出
\q
```

### 手动执行迁移（一般不需要）

```bash
# 进入 API 容器
docker-compose exec api sh

# 运行迁移
cd apps/api
npx prisma migrate dev --name init

# 运行 seed
npx prisma db seed
```

---

## 🏗️ 项目结构

```
next-prisma-mvp/
├── apps/
│   ├── api/                          # NestJS 后端
│   │   ├── src/
│   │   │   ├── auth/               # 认证模块
│   │   │   ├── campaign/           # 活动模块
│   │   │   ├── registration/     # 报名模块
│   │   │   ├── checkin/          # 签到模块
│   │   │   ├── lead/             # 线索模块
│   │   │   ├── stats/            # 统计模块
│   │   │   └── prisma/           # Prisma 服务
│   │   ├── prisma/
│   │   │   ├── schema.prisma     # 数据模型
│   │   │   └── seed.ts            # 种子数据
│   │   └── start-dev.sh          # API 启动脚本（自动迁移+seed）
│   └── web/                       # Next.js 前端
│       └── src/
│           ├── app/
│           │   ├── login/        # 登录页
│           │   ├── campaigns/    # 活动列表/新建/详情
│           │   │   ├── [id]/
│           │   │   │   ├── checkin/   # 签到核销页
│           │   │   │   └── funnel/    # 转化漏斗页
│           │   └── register/     # 公开报名页
│           └── components/ui/      # shadcn/ui 组件
├── docker-compose.yml          # Docker 编排
├── Dockerfile.api             # API 镜像
├── Dockerfile.web             # Web 镜像
├── init.sh                    # 一键启动脚本
├── pnpm-workspace.yaml       # pnpm 工作区
└── README.md               # 本文档
```

---

## 🗄️ 数据表结构 (7张)

### user（用户表）
- `id` - UUID 主键
- `email` - 邮箱（唯一）
- `password` - 密码（加密存储）
- `name` - 姓名
- `role` - 角色

### campaign（活动表）
- `id` - UUID 主键
- `title` - 活动标题
- `description` - 活动描述
- `status` - 状态 (DRAFT/PUBLISHED/CLOSED)
- `organizerId` - 创建者 ID

### campaign_session（活动场次表）
- `id` - UUID 主键
- `campaignId` - 活动 ID
- `name` - 场次名称
- `startTime` - 开始时间
- `endTime` - 结束时间
- `capacity` - 总名额
- `usedCapacity` - 已用名额
- `location` - 地点

### registration（报名表）
- `id` - UUID 主键
- `campaignSessionId` - 场次 ID
- `phone` - 手机号
- `name` - 姓名
- `email` - 邮箱
- `company` - 公司
- `jobTitle` - 职位
- **唯一约束**: `(campaignSessionId, phone)` - 保证同一手机号同一场次只能报名一次

### checkin_code（核销码表）
- `id` - UUID 主键
- `registrationId` - 报名 ID（唯一）
- `campaignSessionId` - 场次 ID
- `code` - 核销码（唯一）
- `used` - 是否已使用
- `usedAt` - 使用时间

### lead（线索表）
- `id` - UUID 主键
- `campaignId` - 活动 ID
- `registrationId` - 报名 ID（唯一）
- `name` - 姓名
- `phone` - 手机号
- `email` - 邮箱
- `company` - 公司
- `jobTitle` - 职位
- `status` - 状态

### conversion_event（转化事件表）
- `id` - UUID 主键
- `campaignId` - 活动 ID
- `eventType` - 事件类型 (REGISTRATION/CHECKIN/LEAD_CONVERSION)
- `registrationId` - 报名 ID
- `checkinCodeId` - 核销码 ID
- `leadId` - 线索 ID

---

## 🔌 API 接口 (14个)

### 认证接口

| 方法 | 路径 | 认证 | 说明 |
|------|------|------|------|
| POST | `/api/auth/login` | 否 | 登录，返回 JWT token |
| GET | `/api/auth/me` | 是 | 获取当前用户信息 |

### 活动接口

| 方法 | 路径 | 认证 | 说明 |
|------|------|------|------|
| GET | `/api/campaigns` | 是 | 获取活动列表 |
| POST | `/api/campaigns` | 是 | 创建活动 |
| GET | `/api/campaigns/:id` | 是 | 获取活动详情 |
| GET | `/api/campaigns/public/:id` | 否 | 获取公开活动详情 |
| POST | `/api/campaigns/:id/publish` | 是 | 发布活动 |
| POST | `/api/campaigns/:id/close` | 是 | 关闭活动 |

### 报名接口

| 方法 | 路径 | 认证 | 说明 |
|------|------|------|------|
| GET | `/api/registrations/campaign/:id` | 是 | 获取报名列表 |
| POST | `/api/registrations/register` | 否 | 公开报名（幂等+防超卖） |

### 签到接口

| 方法 | 路径 | 认证 | 说明 |
|------|------|------|------|
| POST | `/api/checkin/generate/:id` | 是 | 生成核销码 |
| POST | `/api/checkin/verify` | 否 | 签到核销（幂等） |

### 线索接口

| 方法 | 路径 | 认证 | 说明 |
|------|------|------|------|
| GET | `/api/leads` | 是 | 获取线索列表 |
| GET | `/api/leads/campaign/:id` | 是 | 获取活动线索 |
| POST | `/api/leads/convert/:id` | 是 | 转为线索 |

### 统计接口

| 方法 | 路径 | 认证 | 说明 |
|------|------|------|------|
| GET | `/api/stats/campaign/:id` | 是 | 获取活动统计 |
| GET | `/api/stats/funnel/:id` | 是 | 获取转化漏斗 |

---

## 🏭 企业级特性实现

### 1. 名额防超卖

**实现位置**: `apps/api/src/registration/registration.service.ts`

**实现原理**:
- 使用 `prisma.$transaction` 数据库事务
- 先查询当前名额使用情况
- 再创建报名记录
- 最后扣减名额
- 所有操作在一个事务中，保证原子性

**关键代码**:
```typescript
return this.prisma.$transaction(async (tx) => {
  const currentSession = await tx.campaignSession.findUnique({
    where: { id: data.sessionId },
  });

  if (currentSession.usedCapacity >= currentSession.capacity) {
    throw new BadRequestException('名额已满');
  }

  const registration = await tx.registration.create({ ... });

  await tx.campaignSession.update({
    where: { id: data.sessionId },
    data: { usedCapacity: { increment: 1 } },
  });

  return registration;
});
```

### 2. 报名幂等

**实现位置**:
- 数据库约束: `apps/api/prisma/schema.prisma`
- 业务逻辑: `apps/api/src/registration/registration.service.ts`

**实现原理**:
1. **数据库层**: 唯一约束 `@@unique([campaignSessionId, phone])`
2. **业务层**: 事务中先查询是否已存在报名
3. **双重保障**: 即使业务层有并发，数据库层也会拒绝重复插入

**关键代码**:
```typescript
// Prisma Schema
model Registration {
  ...
  @@unique([campaignSessionId, phone])
}

// 业务逻辑
const existing = await tx.registration.findUnique({
  where: {
    campaignSessionId_phone: {
      campaignSessionId: data.sessionId,
      phone: data.phone,
    },
  },
});

if (existing) {
  throw new BadRequestException('您已报名此活动');
}
```

### 3. 核销幂等

**实现位置**: `apps/api/src/checkin/checkin.service.ts`

**实现原理**:
- 先检查核销码状态
- 如果已使用，直接返回「已签到」状态
- 不更新数据库，不重复生成事件
- 只有未使用的码才执行签到操作

**关键代码**:
```typescript
// 检查是否已核销
if (checkinCode.used) {
  return {
    success: true,
    message: '已签到',
    registration: checkinCode.registration,
    alreadyCheckedIn: true,  // 标记为已签到
  };
}

// 只有未使用的码才执行签到
return this.prisma.$transaction(async (tx) => {
  const updatedCode = await tx.checkinCode.update({
    where: { id: checkinCode.id },
    data: { used: true, usedAt: new Date() },
    ...
  });
  ...
  return {
    success: true,
    message: '签到成功',
    registration: updatedCode.registration,
    alreadyCheckedIn: false,
  };
});
```

---

## 🔧 技术栈详情

### 前端
- **框架**: Next.js 14 (App Router)
- **语言**: TypeScript
- **样式**: Tailwind CSS
- **UI 组件**: shadcn/ui
- **状态管理**: React Context + useState
- **HTTP 客户端**: Fetch API

### 后端
- **框架**: NestJS 10
- **语言**: TypeScript
- **ORM**: Prisma 5
- **认证**: JWT (passport-jwt)
- **密码加密**: bcryptjs
- **验证**: class-validator + class-transformer

### 数据库
- **数据库**: PostgreSQL 15
- **迁移工具**: Prisma Migrate / Prisma db push

### 容器化
- **容器运行时**: Docker
- **编排工具**: Docker Compose

---

## ❓ 常见问题

### Q1: 服务启动后无法访问

**可能原因**:
1. API 容器还在初始化中（首次启动需要 1-2 分钟）
2. 端口被占用

**解决方案**:
```bash
# 查看 API 日志确认初始化进度
docker-compose logs -f api

# 检查端口占用
lsof -i :3000
lsof -i :3001
```

### Q2: 数据库连接失败

**可能原因**:
1. PostgreSQL 容器还未完全启动
2. 环境变量配置错误

**解决方案**:
```bash
# 查看 PostgreSQL 状态
docker-compose ps

# 重启所有服务
docker-compose down
docker-compose up -d

# 查看日志
docker-compose logs postgres
```

### Q3: 重置所有数据重新开始

```bash
# 停止服务并删除所有数据
docker-compose down -v

# 重新构建并启动
docker-compose up -d --build
```

### Q4: 如何查看数据库中的数据

```bash
# 进入 PostgreSQL 命令行
docker-compose exec postgres psql -U postgres -d campaign_db

# 查看所有表
\dt

# 查看用户表
SELECT * FROM "User";

# 查看活动表
SELECT * FROM "Campaign";

# 查看报名表
SELECT * FROM "Registration";

# 退出
\q
```

### Q5: 测试账号密码忘记了

预置的测试账号：
- 邮箱: `marketer@example.com`
- 密码: `market123`

---

## 📝 更新日志

### v1.0.0 (MVP)
- ✅ 完整的活动管理（创建、发布、关闭）
- ✅ 公开报名页面（支持多场次选择）
- ✅ 签到核销功能
- ✅ 销售线索转化
- ✅ 转化漏斗统计
- ✅ 名额防超卖（事务保障）
- ✅ 报名幂等（唯一约束）
- ✅ 核销幂等（状态检查）
- ✅ Docker Compose 一键启动
- ✅ 自动迁移和种子数据

---

## 📄 许可证

MIT

---

## 🤝 支持

如有问题，请查看日志或使用 `docker-compose logs -f api` 排查。
