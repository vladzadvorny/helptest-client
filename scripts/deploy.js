#!/usr/bin/env node

import { execFileSync, execSync } from 'node:child_process'
import { rmSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptPath = fileURLToPath(import.meta.url)
const scriptsDir = path.dirname(scriptPath)
const projectRoot = path.resolve(scriptsDir, '..')

const archiveName = 'package.tar.gz'
const archivePath = path.resolve(projectRoot, archiveName)
const sshHost = 'root@89.223.125.94'
const remoteDir = '/var/www/helptest.ru/public'
const remoteArchive = '~/client-package.tar.gz'
const nginxSite = '/etc/nginx/sites-available/helptest.ru'
const tarEnvironment = { ...process.env, COPYFILE_DISABLE: '1' }

const remoteCommands = [
  `mkdir -p ${remoteDir}`,
  `find ${remoteDir} -mindepth 1 -maxdepth 1 -exec rm -rf {} +`,
  `tar xf ${remoteArchive} -C ${remoteDir} --strip-components=1`,
  `rm -f ${remoteArchive}`,
  `find ${remoteDir} -type f -name "._*" -delete`,
  `chown -R root:root ${remoteDir}`,
  `perl -0pi -e 's#location / \\{ try_files \\$uri \\$uri/ =404; \\}#location / { try_files \\$uri \\$uri/ /index.html; }#' ${nginxSite}`,
  'nginx -t',
  'systemctl reload nginx',
].join(' && ')

try {
  execSync('npm run build', { cwd: projectRoot, stdio: 'inherit' })

  execSync(`tar --format ustar -czf ${archiveName} dist`, {
    cwd: projectRoot,
    env: tarEnvironment,
    stdio: 'inherit',
  })

  execFileSync('scp', [archiveName, `${sshHost}:${remoteArchive}`], {
    cwd: projectRoot,
    stdio: 'inherit',
  })

  execFileSync('ssh', [sshHost, remoteCommands], {
    cwd: projectRoot,
    stdio: 'inherit',
  })
} finally {
  rmSync(archivePath, { force: true })
}
