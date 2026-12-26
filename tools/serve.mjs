// Sobe o build em dist/ para as ferramentas e devolve o endereço.
import { preview } from 'vite'

export async function serve() {
  const server = await preview({ preview: { port: 0, host: '127.0.0.1' }, logLevel: 'error' })
  return { url: server.resolvedUrls.local[0], close: () => server.close() }
}

/** Roda as tarefas em paralelo, sem passar de `limit` páginas abertas. */
export async function pool(jobs, work, limit = 6) {
  const queue = [...jobs]
  await Promise.all(Array.from({ length: limit }, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) await work(job)
  }))
}
