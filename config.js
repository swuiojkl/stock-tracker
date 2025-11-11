// Supabase 配置
// 在 Vercel 部署时，这些值会通过环境变量自动注入
// 本地开发时，请在 .env 文件中设置环境变量，或直接修改下面的值

const SUPABASE_CONFIG = {
    url: 'YOUR_SUPABASE_URL',  // 将通过环境变量 SUPABASE_URL 注入
    anonKey: 'YOUR_SUPABASE_ANON_KEY'  // 将通过环境变量 SUPABASE_ANON_KEY 注入
};

// 初始化 Supabase 客户端
const supabase = window.supabase ? window.supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey) : null;

