# Vercel 部署指南

## 部署步骤

### 1. 准备代码

确保所有文件已提交到 Git 仓库（GitHub、GitLab 或 Bitbucket）。

### 2. 在 Vercel 部署

1. 访问 [Vercel](https://vercel.com) 并登录
2. 点击 "New Project"
3. 导入您的 Git 仓库
4. 配置项目：
   - **Framework Preset**: 选择 "Other" 或 "Static Site"
   - **Build Command**: `npm run build`
   - **Output Directory**: `.` (当前目录)
   - **Install Command**: `npm install` (如果需要)

### 3. 配置环境变量

在 Vercel 项目设置中添加以下环境变量：

#### 必需的环境变量：

- `SUPABASE_URL` - 您的 Supabase 项目 URL
  - 示例：`https://your-project.supabase.co`
  
- `SUPABASE_ANON_KEY` - 您的 Supabase Anon Key
  - 示例：`eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`

#### 如何添加环境变量：

1. 在 Vercel 项目页面，点击 **Settings**
2. 选择 **Environment Variables**
3. 添加上述两个环境变量
4. 确保为所有环境（Production、Preview、Development）都添加了变量
5. 点击 **Save**

### 4. 部署

1. 点击 **Deploy** 按钮
2. Vercel 会自动构建并部署您的项目
3. 构建完成后，您会获得一个部署 URL（例如：`your-project.vercel.app`）

### 5. 验证部署

访问部署后的 URL，确认应用正常工作。

## 环境变量说明

### 本地开发

如果您想在本地开发时使用环境变量：

1. 复制 `.env.example` 为 `.env`
2. 填入您的 Supabase 配置
3. 运行 `npm run build` 来构建项目

**注意**：由于这是纯前端应用，环境变量只在构建时注入。本地开发时，您也可以直接修改 `config.js` 文件。

### Vercel 环境变量

Vercel 支持以下环境变量名称（按优先级）：
- `NEXT_PUBLIC_SUPABASE_URL` / `SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` / `SUPABASE_ANON_KEY`

构建脚本会自动检测并使用这些变量。

## 故障排除

### 环境变量未生效

1. 确保环境变量名称正确
2. 确保为所有环境（Production、Preview、Development）都添加了变量
3. 重新部署项目（环境变量更改后需要重新部署）

### 构建失败

1. 检查构建日志中的错误信息
2. 确保 `package.json` 和 `build.js` 文件存在
3. 确保 Node.js 版本兼容（Vercel 默认使用 Node.js 18+）

### 应用无法连接数据库

1. 检查环境变量是否正确设置
2. 检查 Supabase 项目的 API 设置
3. 确保 Supabase 项目的 Row Level Security (RLS) 策略已正确配置

## 自定义域名

在 Vercel 项目设置中，您可以添加自定义域名：
1. 进入项目 **Settings** > **Domains**
2. 添加您的域名
3. 按照提示配置 DNS 记录

## 自动部署

Vercel 会自动：
- 监听 Git 仓库的推送
- 在每次推送时自动构建和部署
- 为每个 Pull Request 创建预览部署

## 更多信息

- [Vercel 文档](https://vercel.com/docs)
- [Supabase 文档](https://supabase.com/docs)

