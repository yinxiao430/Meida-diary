/**
 * Simple helper to deploy cloud functions via the WeChat DevTools CLI.
 *
 * Usage:
 *   WX_DEVTOOLS_CLI="C:\\Program Files\\Tencent\\微信开发者工具\\cli.bat" \
 *   WX_CLOUD_ENV=cloud1-xxxx \
 *   node scripts/deploy-cloud-functions.js goodsRecommend uploadImage
 *
 * If no function names are passed, all folders inside /cloudfunctions will be deployed.
 */

const fs = require('fs')
const path = require('path')
const { spawnSync } = require('child_process')

const projectRoot = path.resolve(__dirname, '..')
const cloudDir = path.join(projectRoot, 'cloudfunctions')
const envId = process.env.WX_CLOUD_ENV || 'cloud1-4grzeevdcb8c561f'
const cliPath = process.env.WX_DEVTOOLS_CLI ||
  'C:\\\\Program Files\\\\Tencent\\\\微信开发者工具\\\\cli.bat'
const functionNames = process.argv.slice(2)

if (!fs.existsSync(cloudDir)) {
  console.error('[deploy] cloudfunctions directory not found:', cloudDir)
  process.exit(1)
}

const run = (cmd, args, options = {}) => {
  console.log(`[deploy] ${cmd} ${args.join(' ')}`)
  const result = spawnSync(cmd, args, {
    stdio: 'inherit',
    shell: process.platform === 'win32',
    ...options
  })
  if (result.status !== 0) {
    process.exit(result.status || 1)
  }
}

const allFunctions = fs.readdirSync(cloudDir)
  .filter(name => fs.statSync(path.join(cloudDir, name)).isDirectory())
  .filter(name => !name.startsWith('.'))

const targets = functionNames.length ? functionNames : allFunctions

if (!targets.length) {
  console.warn('[deploy] No cloud functions found to deploy.')
  process.exit(0)
}

targets.forEach(name => {
  const funcDir = path.join(cloudDir, name)
  if (!fs.existsSync(funcDir)) {
    console.warn(`[deploy] Skip ${name}: folder not found.`)
    return
  }

  console.log(`\n[deploy] === ${name} ===`)
  run('npm', ['install'], { cwd: funcDir })

  run(cliPath, [
    'cloud', 'functions', 'deploy',
    '-e', envId,
    '-r', name,
    '--project', projectRoot
  ])
})

console.log('\n[deploy] All done!')

