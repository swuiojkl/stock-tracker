# 数据库设置指南

本应用使用 Supabase（免费的 PostgreSQL 数据库服务）来存储交易记录。

## 第一步：创建 Supabase 账户

1. 访问 [https://supabase.com](https://supabase.com)
2. 点击 "Start your project" 注册账户（可以使用 GitHub 账户快速注册）
3. 登录后，点击 "New Project" 创建新项目

## 第二步：创建项目

1. **项目名称**：输入项目名称（如：stock-tracker）
2. **数据库密码**：设置一个强密码（请记住这个密码）
3. **区域**：选择离您最近的区域（如：Southeast Asia (Singapore)）
4. **定价计划**：选择 **Free** 免费计划
5. 点击 "Create new project"

等待项目创建完成（通常需要 1-2 分钟）。

## 第三步：获取 API 密钥

1. 项目创建完成后，点击左侧菜单的 **Settings**（设置）
2. 点击 **API** 选项
3. 找到以下信息：
   - **Project URL**：复制这个 URL（例如：`https://xxxxx.supabase.co`）
   - **anon public** key：复制这个密钥（以 `eyJ` 开头）

## 第四步：配置应用

1. 打开项目中的 `config.js` 文件
2. 将 `YOUR_SUPABASE_URL` 替换为您复制的 Project URL
3. 将 `YOUR_SUPABASE_ANON_KEY` 替换为您复制的 anon public key

示例：
```javascript
const SUPABASE_CONFIG = {
    url: 'https://xxxxx.supabase.co',
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
};
```

## 第五步：创建数据库表

1. 在 Supabase Dashboard 中，点击左侧菜单的 **SQL Editor**
2. 点击 "New query"
3. 复制 `database.sql` 文件中的所有 SQL 代码
4. 粘贴到 SQL Editor 中
5. 点击 "Run" 执行 SQL 脚本

这将创建 `transactions` 表并设置必要的权限。

## 第六步：验证设置

1. 打开 `index.html` 文件
2. 如果配置正确，应用会自动连接到数据库
3. 尝试添加一条交易记录，如果成功保存，说明配置完成

## 故障排除

### 问题：无法连接到数据库

**解决方案**：
- 检查 `config.js` 中的 URL 和密钥是否正确
- 检查浏览器控制台是否有错误信息
- 确保 Supabase 项目已创建完成

### 问题：无法插入数据

**解决方案**：
- 检查是否已执行 `database.sql` 脚本创建表
- 检查 Supabase Dashboard 中的 Table Editor，确认表已创建
- 检查 RLS（Row Level Security）策略是否正确设置

### 问题：数据未保存

**解决方案**：
- 如果数据库连接失败，应用会自动回退到 localStorage
- 检查浏览器控制台的错误信息
- 确认 Supabase 项目状态正常（不是暂停状态）

## 免费配额说明

Supabase 免费计划包含：
- **数据库大小**：500 MB
- **带宽**：5 GB/月
- **API 请求**：50,000/月
- **存储空间**：1 GB

对于个人使用，这些配额通常足够。

## 数据备份

建议定期备份数据：
1. 在 Supabase Dashboard 中，点击 **Database** > **Backups**
2. 可以下载数据库备份文件

## 安全提示

- `config.js` 中的 anon key 是公开的，可以安全地放在前端代码中
- Supabase 的 RLS（Row Level Security）策略会保护您的数据
- 如果需要更严格的权限控制，可以修改 SQL 策略

