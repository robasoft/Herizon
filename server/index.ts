import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createApp } from './app.ts'

const dataDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'data')
const port = Number(process.env.PORT ?? 3001)

createApp(dataDir).listen(port, () => {
  console.log(`Herizon API listening on http://localhost:${port} (data: ${dataDir})`)
})
