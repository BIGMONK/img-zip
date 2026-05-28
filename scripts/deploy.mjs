import ssh2 from 'ssh2';
import archiver from 'archiver';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const { Client } = ssh2;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 服务器配置
const config = {
    host: '81.70.81.63',
    port: 22,
    username: 'nginx',
    password: 'HPzSBfok4zexjr6t',
    packageName: 'dist',
    serverPath: '/usr/share/nginx/html/img-zip/'
};

// 获取当前时间戳
function getTimestamp() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hour = String(now.getHours()).padStart(2, '0');
    const minute = String(now.getMinutes()).padStart(2, '0');
    const second = String(now.getSeconds()).padStart(2, '0');
    return `${year}${month}${day}_${hour}${minute}${second}`;
}

// 压缩文件夹
function compressDist() {
    return new Promise((resolve, reject) => {
        const distPath = path.join(__dirname, '..', config.packageName);
        const zipPath = path.join(__dirname, '..', `${config.packageName}.zip`);

        // 检查 dist 文件夹是否存在
        if (!fs.existsSync(distPath)) {
            reject(new Error(`文件夹 ${config.packageName} 不存在，请先运行 npm run build`));
            return;
        }

        const output = fs.createWriteStream(zipPath);
        const archive = archiver('zip', {
            zlib: { level: 9 }
        });

        output.on('close', () => {
            console.log(`✓ 压缩完成，大小: ${(archive.pointer() / 1024 / 1024).toFixed(2)} MB`);
            resolve(zipPath);
        });

        archive.on('error', (err) => {
            reject(err);
        });

        archive.pipe(output);
        archive.directory(distPath, false);
        archive.finalize();
    });
}

// SSH 连接并执行部署
function deploy(zipPath) {
    return new Promise((resolve, reject) => {
        const conn = new Client();
        const timestamp = getTimestamp();
        const remoteZipPath = `${config.serverPath}${config.packageName}_${timestamp}.zip`;
        const backupDir = `${config.serverPath}${config.packageName}_${timestamp}.bak`;

        conn.on('error', (err) => {
            reject(new Error(`SSH 连接失败: ${err.message}`));
        });


        // 连接成功后上传文件
        conn.on('ready', () => {
            console.log('连接服务器已连接...');
            console.log(getTimestamp());
            conn.sftp((err, sftp) => {
                if (err) {
                    conn.end();
                    reject(err);
                    return;
                }
                // 上传文件
                console.log('正在上传文件...');
                console.log(getTimestamp());

                const localZipPath = path.join(__dirname, '..', `${config.packageName}.zip`);
                sftp.fastPut(localZipPath, remoteZipPath, (err) => {
                    if (err) {
                        conn.end();
                        reject(new Error(`文件上传失败: ${err.message}`));
                        return;
                    }
                    console.log('✓ 文件上传成功');
                    console.log(getTimestamp());

                    // 上传完成后执行部署命令
                    const deployCommands = [
                        `cd ${config.serverPath}`,
                        `if [ -d "${config.packageName}" ]; then mv ${config.packageName} ${backupDir} && echo "✓ 已备份旧版本到 ${backupDir}"; else echo "✓ 无需备份"; fi`,
                        `mkdir -p ${config.packageName}`,
                        `unzip -o ${remoteZipPath} -d ${config.packageName}`,
                        // `rm -f ${remoteZipPath}`,
                        `echo "✓ 部署完成"`
                    ].join(' && ');

                    conn.exec(deployCommands, (err, stream) => {
                        if (err) {
                            conn.end();
                            reject(err);
                            return;
                        }

                        let output = '';
                        stream.on('close', (code, signal) => {
                            console.log(output);
                            console.log(getTimestamp());
                            conn.end();
                            if (code === 0) {
                                resolve();
                            } else {
                                reject(new Error(`部署命令执行失败，退出码: ${code}`));
                            }
                        }).on('data', (data) => {
                            output += data.toString();
                        }).stderr.on('data', (data) => {
                            console.error('STDERR:', data.toString());
                        });
                    });
                });
            });
        });

        conn.connect({
            host: config.host,
            port: config.port,
            username: config.username,
            password: config.password
        });
    });
}

// 清理临时文件
function cleanup() {
    const zipPath = path.join(__dirname, '..', `${config.packageName}.zip`);
    if (fs.existsSync(zipPath)) {
        fs.unlinkSync(zipPath);
        console.log('✓ 已清理临时文件');
    }
}

// 主函数
async function main() {
    console.log('========================================');
    console.log(getTimestamp());
    console.log('开始部署...');
    console.log('========================================');

    try {
        // 1. 压缩 dist 文件夹
        console.log('\n[1/3] 压缩项目文件...');
        console.log(getTimestamp());
        const zipPath = await compressDist();

        // 2. 上传并部署
        console.log('\n[2/3] 连接服务器并上传文件...');
        console.log(getTimestamp());
        await deploy(zipPath);

        // 3. 清理临时文件
        console.log('\n[3/3] 清理临时文件...');
        console.log(getTimestamp());
        cleanup();

        console.log('\n========================================');
        console.log('✓ 部署成功！');
        console.log('========================================');
    } catch (error) {
        console.error('\n✗ 部署失败:', error.message);
        cleanup();
        process.exit(1);
    }
}

main();
