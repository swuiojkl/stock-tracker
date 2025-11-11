const fs = require('fs');
const path = require('path');

// 读取环境变量（支持多种命名方式）
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL 
  || process.env.SUPABASE_URL 
  || '';

const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY 
  || process.env.SUPABASE_ANON_KEY 
  || '';

// 读取原始 config.js
const configPath = path.join(__dirname, 'config.js');
let configContent = fs.readFileSync(configPath, 'utf8');

// 替换配置值
if (SUPABASE_URL && SUPABASE_ANON_KEY) {
  // 替换 URL
  configContent = configContent.replace(
    /url:\s*['"]YOUR_SUPABASE_URL['"]/,
    `url: '${SUPABASE_URL}'`
  );
  
  // 替换 Anon Key
  configContent = configContent.replace(
    /anonKey:\s*['"]YOUR_SUPABASE_ANON_KEY['"]/,
    `anonKey: '${SUPABASE_ANON_KEY}'`
  );
  
  console.log('✅ 环境变量已注入到 config.js');
  console.log(`   URL: ${SUPABASE_URL.substring(0, 30)}...`);
  console.log(`   Key: ${SUPABASE_ANON_KEY.substring(0, 20)}...`);
} else {
  console.warn('⚠️  未找到环境变量，使用默认占位符');
  console.warn('   请在 Vercel 项目设置中添加以下环境变量：');
  console.warn('   - SUPABASE_URL 或 NEXT_PUBLIC_SUPABASE_URL');
  console.warn('   - SUPABASE_ANON_KEY 或 NEXT_PUBLIC_SUPABASE_ANON_KEY');
}

// 写入更新后的 config.js
fs.writeFileSync(configPath, configContent, 'utf8');

