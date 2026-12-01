/** 
* 一键启动脚本（跨平台：Windows / Linux / macOS 通用）
* 
* 功能：
*    1.自动检测各模块依赖是否已安装；
*    2.缺少依赖则先自动npm install;
*    3.全部就绪后用concurrently并行启动4个服务。
* 
* 使用：在项目根目录执行 npm start 即可。
*/
const { spawn, spawnSync } = require('child_process')
const fs = require('fs')
const path = require('path')

const ROOT = __dirname
const IS_WIN = process.platform === 'win32'

//Windows下npm的可执行文件名是npm.cmd,Linux/Mac 是npm
const NPM = IS_WIN ? 'npm.cmd' : 'npm'

//需要检查依赖的4个子项目（根目录单独用hasConcurrently检查）
const PROJECTS = [
  { dir: 'front/serve', desc: '前台后端'},
  { dir: 'front/client', desc: '前台前端'},
  { dir: 'admin/serve', desc: '后台后端'},
  { dir: 'admin/client', desc: '后台前端'},
]
/** 判断某个目录是否已安装依赖（以node_modules 是否存在为准） */
function hasDeps(dir) {
  return fs.existsSync(path.join(ROOT, dir, 'node_modules'))
}
/** 判断根目录的concurrently是否已安装（查 .bin下的可执行文件，比只看node_modules更准确） */
function hasConcurrently() {
  const bin = path.join(ROOT, 'node_modules', '.bin', IS_WIN ? 'concurrently.cmd' : 'concurrently')
  return fs.existsSync(bin)
}
/** 在指定目录执行npm install （阻塞等待安装完成） */
function npmInstall(dir) {
  const cwd = path.join(ROOT, dir)
  console.log(`\n[依赖安装] ${dir}缺少依赖，开始安装，请稍后...`)
  const result = spawnSync(NPM, ['install', '--no-audit', '--no-fund'], {
    cwd,
    stdio: 'inherit',           //把安装进度直接打印到终端
    shell: IS_WIN,              //Windows下需要shell才能执行.cmd
  })
  if (result.status !== 0) {
    console.error(`[依赖安装] ${dir} 安装失败，请检查网络后重试。`)
    process.exit(1)
  }
  console.log(`[依赖安装] ${dir} 安装完成。 \n`)  
}

/** =========== 第一步：检查并安装依赖 =========== */
console.log('========== 开始检查项目依赖 ===========')

//1.根目录concurrently
if (hasConcurrently()) {
  console.log('[依赖检查]根目录concurrently已安装，跳过。')
} else {
  npmInstall('.')
}

//2.四个子项目
for (const p of PROJECTS) {
  if (hasDeps(p.dir)) {
    console.log(`[依赖检查]${p.desc}(${p.dir})依赖已存在，跳过。`)
  } else {
    npmInstall(p.dir)
  }
}

console.log('========== 项目依赖检查完成, 开始启动服务 ===========\n')

/** =========== 第二步：并行启动4个服务 =========== */
const args = [
  '-k',                                                        //任一服务退出时，自动结束其余服务
  '-n', 'front-serve,front-client,admin-serve,admin-client',   //日志前缀名称
  '-c', 'blue,green,yellow,magenta',                           //各服务日志颜色
  'node front/serve/index.js',                                //前台后端 -> 端口 3000
  'npm --prefix front/client run serve',                      //前台前端 -> 端口 8080
  'node admin/serve/index.js',                                //后台后端 -> 端口 3001
  'npm --prefix admin/client run serve',                      //后台前端 -> 端口 8081
]

//不能经 shell 调 .cmd：带空格的命令（如 "npm --prefix front/client run serve"）会被 shell
//按空格拆散，--prefix 等单词还会被 concurrently 当成自己的选项解析，导致启动崩溃。
//改为直接用 node 运行 concurrently 的入口文件，参数原样传递。
//入口路径从 concurrently 的 package.json 动态读取（v9 是 dist/bin/concurrently.js，v10 是 dist/bin/index.js，写死会在升级后失效）
const concurrentlyPkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules', 'concurrently', 'package.json'), 'utf8'))
const concurrentlyMain = path.join(ROOT, 'node_modules', 'concurrently', concurrentlyPkg.bin.concurrently || 'dist/bin/index.js')
const child = spawn(process.execPath, [concurrentlyMain, ...args], {
  cwd: ROOT,
  stdio: 'inherit',     //直接继承终端，日志实时可见
})
child.on('exit', (code, signal) => {
  //把concurrently的退出码透传给外层，方便判断是否正常退出
  process.exit(code != null ? code : 0)
})