import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 获取项目根目录
const projectRoot = path.join(__dirname, '..');

// 获取当前时间
const now = new Date();
const buildTime = now.toISOString();
const buildTimeFormatted = now.toLocaleString('zh-CN', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  timeZone: 'Asia/Shanghai'
});

// 获取 package.json 信息
const packageJsonPath = path.join(projectRoot, 'package.json');
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));

// 获取 index.html 修改时间
const indexPath = path.join(projectRoot, 'index.html');
let indexModified = 'N/A';
try {
  const stats = fs.statSync(indexPath);
  indexModified = stats.mtime.toISOString();
} catch (err) {
  console.warn('无法获取 index.html 修改时间:', err.message);
}

// 创建构建信息对象
const buildInfo = {
  project: packageJson.name,
  version: packageJson.version,
  buildTime,
  buildTimeFormatted,
  nodeVersion: process.version,
};

// 生成 JavaScript 文件内容
const jsContent = `// 自动生成的构建信息
// 更新时间: ${new Date().toISOString()}

export const buildInfo = ${JSON.stringify(buildInfo, null, 2)};

// 在控制台显示构建信息
if (typeof window !== 'undefined') {
  console.log('%c───────🚀 NebulaCompress 部署信息───────', 'color: #6D5EF7; font-size: 16px; font-weight: bold;');
  console.log('%c项目名称:', 'color: #6D5EF7; font-weight: bold;', buildInfo.project);
  console.log('%c版本:', 'color: #6D5EF7; font-weight: bold;', buildInfo.version);
  console.log('%c构建时间:', 'color: #6D5EF7; font-weight: bold;', buildInfo.buildTimeFormatted);
  console.log('%cNode 版本:', 'color: #6D5EF7; font-weight: bold;', buildInfo.nodeVersion);
  console.log('%c────────────────────────────────', 'color: #6D5EF7;');
}
`;

// 写入构建信息文件
const outputPath = path.join(projectRoot, 'src', 'build-info.ts');
fs.writeFileSync(outputPath, jsContent, 'utf8');

console.log('✅ 构建信息文件已生成:', outputPath);
console.log('构建信息:', JSON.stringify(buildInfo, null, 2));
