import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createApp } from './app.ts'

const projectDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dataDir = path.join(projectDir, 'data')
const clientDir = path.join(projectDir, 'dist')
const port = Number(process.env.PORT ?? 3001)

createApp(dataDir, existsSync(path.join(clientDir, 'index.html')) ? clientDir : undefined).listen(port, () => {
  console.log(`Herizon server listening on http://localhost:${port} (data: ${dataDir})`)
})
