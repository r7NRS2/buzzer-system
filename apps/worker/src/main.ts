import IORedis from "ioredis";
import { Queue, Worker } from "bullmq";

const connection = new IORedis(process.env.REDIS_URL ?? "redis://127.0.0.1:6379", { maxRetriesPerRequest: null });
const queueName = "buzzer-background";
const queue = new Queue(queueName, { connection });
const worker = new Worker(queueName, async (job) => {
  switch (job.name) {
    case "room-cleanup":
    case "report-generation":
    case "audit-flush":
      // Placeholder only: durable handlers are added after DB/event migration.
      return { accepted: true, type: job.name };
    default:
      throw new Error(`Unsupported job: ${job.name}`);
  }
}, { connection });
worker.on("failed", (job, error) => console.error("Worker job failed", job?.id, error.message));
async function shutdown() { await worker.close(); await queue.close(); await connection.quit(); process.exit(0); }
process.on("SIGTERM", () => void shutdown());
process.on("SIGINT", () => void shutdown());
console.log("Buzzer worker started");
