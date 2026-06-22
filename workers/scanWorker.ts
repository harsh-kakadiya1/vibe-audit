import { Worker } from 'bullmq';
import IORedis from 'ioredis';
import { runScanJobDirect } from '../lib/scanner/workerService';

const redisUrl = process.env.REDIS_URL;

if (redisUrl) {
  console.log('Initializing BullMQ Scan Worker...');
  const connection = new IORedis(redisUrl, { maxRetriesPerRequest: null });

  const worker = new Worker(
    'scan-jobs',
    async (job) => {
      const { scanId, url, userId } = job.data;
      console.log(`BullMQ worker processing job ${job.id} for scan ${scanId}`);
      await runScanJobDirect({ scanId, url, userId });
    },
    {
      connection: connection as any,
      concurrency: 2, // run up to 2 crawls concurrently
    }
  );

  worker.on('completed', (job) => {
    console.log(`Job ${job.id} completed successfully`);
  });

  worker.on('failed', (job, err) => {
    console.error(`Job ${job?.id} failed with error:`, err);
  });
  
  console.log('BullMQ Scan Worker is running and waiting for jobs.');
} else {
  console.log('REDIS_URL is not set. BullMQ Worker will not start. Falling back to direct in-app execution.');
}
