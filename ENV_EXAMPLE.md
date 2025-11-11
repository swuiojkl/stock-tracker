# 环境变量配置示例

## Supabase 配置

复制以下内容到 `.env` 文件（本地开发使用），或在 Vercel 项目设置中添加这些环境变量：

```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here
```

## 获取 Supabase 配置

1. 登录 [Supabase](https://supabase.com)
2. 创建或选择您的项目
3. 进入 **Settings** > **API**
4. 复制 **Project URL** 作为 `SUPABASE_URL`
5. 复制 **anon public** key 作为 `SUPABASE_ANON_KEY`

## Vercel 环境变量

在 Vercel 部署时，支持以下环境变量名称：
- `SUPABASE_URL` 或 `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_ANON_KEY` 或 `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## 注意事项

- ⚠️ **不要**将 `.env` 文件提交到 Git 仓库
- ✅ 使用 `.env.example` 作为模板（如果需要）
- ✅ 在 Vercel 中为所有环境（Production、Preview、Development）都添加环境变量

