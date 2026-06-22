import { Queue, Worker } from 'bullmq';
import IORedis from 'ioredis';
import { runScanJobDirect } from './workerService';

const redisUrl = process.env.REDIS_URL;

// Declare global properties for TypeScript compilation and hot-reloading safety
declare global {
  var scanQueue: Queue | undefined;
  var scanWorker: Worker | undefined;
  var redisConnection: IORedis | undefined;
}

let scanQueue: Queue | null = null;

const isProd = process.env.NODE_ENV === 'production';
const useRedis = process.env.USE_REDIS === 'true';

if (redisUrl && (isProd || useRedis)) {
  try {
    if (!globalThis.redisConnection) {
      globalThis.redisConnection = new IORedis(redisUrl, { maxRetriesPerRequest: null });
      console.log('✓ Initialized global Redis connection.');
    }

    if (!globalThis.scanQueue) {
      globalThis.scanQueue = new Queue('scan-jobs', { connection: globalThis.redisConnection as any });
      console.log('✓ Initialized global BullMQ Queue.');
    }
    scanQueue = globalThis.scanQueue;

    // In production (Vercel serverless environment), do NOT instantiate the worker.
    // The worker is executed separately in workers/scanWorker.ts.
    if (!isProd) {
      if (!globalThis.scanWorker) {
        globalThis.scanWorker = new Worker(
          'scan-jobs',
          async (job) => {
            console.log(`Processing job ${job.id} from BullMQ queue:`, job.data);
            await runScanJobDirect(job.data);
          },
          { 
            connection: globalThis.redisConnection as any,
            concurrency: 2 // Max 2 parallel scans in local dev
          }
        );

        globalThis.scanWorker.on('error', (err) => {
          console.error('BullMQ Worker error:', err);
        });

        console.log('✓ Initialized global BullMQ Worker.');
      }
    }
  } catch (err) {
    console.error('Failed to initialize BullMQ Queue/Worker, falling back to direct background execution:', err);
  }
}

export async function addScanJob(payload: { scanId: string; url: string; userId: string }) {
  if (scanQueue) {
    await scanQueue.add('scan', payload, {
      attempts: 2,
      backoff: 5000,
    });
    console.log(`Scan job queued in BullMQ: ${payload.scanId}`);
  } else {
    // Fallback: run scan directly in a background promise so development doesn't require Redis
    console.log(`No Redis connection. Executing scan job directly in background: ${payload.scanId}`);
    runScanJobDirect(payload).catch(err => {
      console.error(`Direct scan job error for ${payload.scanId}:`, err);
    });
  }
}
