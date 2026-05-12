import { Worker, type Job } from 'bullmq'

const REDIS_URL = process.env.REDIS_URL ?? 'redis://redis:6379'
const parsed = new URL(REDIS_URL)

const connection = {
  host: parsed.hostname,
  port: parseInt(parsed.port || '6379'),
}

async function processJob(job: Job) {
  console.log(`[worker] Processing job ${job.id} — ${job.name}`, job.data)

  switch (job.name) {
    case 'send-email':
      // TODO: implement with Resend
      break
    case 'award-xp':
      // TODO: implement XP award + level up check
      break
    case 'generate-embedding':
      // TODO: implement OpenAI embedding generation
      break
    default:
      console.log(`[worker] Unknown job type: ${job.name}`)
  }
}

const worker = new Worker('brewhaus', processJob, { connection })

worker.on('completed', (job) => {
  console.log(`[worker] Job ${job.id} (${job.name}) completed`)
})

worker.on('failed', (job, err) => {
  console.error(`[worker] Job ${job?.id} (${job?.name}) failed:`, err.message)
})

worker.on('error', (err) => {
  console.error('[worker] Worker error:', err.message)
})

process.on('SIGTERM', async () => {
  console.log('[worker] SIGTERM received — shutting down gracefully')
  await worker.close()
  process.exit(0)
})

process.on('SIGINT', async () => {
  await worker.close()
  process.exit(0)
})

console.log('[worker] Brewhaus background worker started')
console.log(`[worker] Redis: ${parsed.hostname}:${parsed.port || 6379}`)
