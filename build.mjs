// Builds both apps side by side into one folder: the patient site at /, the staff panel at /admin.
import { spawn } from 'node:child_process'
import { cp, rm } from 'node:fs/promises'

const build = (dir) =>
  new Promise((resolve, reject) => {
    spawn('npm run build', { cwd: dir, stdio: 'inherit', shell: true })
      .on('error', reject)
      .on('exit', (code) => (code ? reject(new Error(`${dir} build failed`)) : resolve()))
  })

await Promise.all([build('frontend'), build('admin')])
await rm('dist', { recursive: true, force: true })
await cp('frontend/dist', 'dist', { recursive: true })
await cp('admin/dist', 'dist/admin', { recursive: true })
