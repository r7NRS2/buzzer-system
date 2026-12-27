import { Queue, Worker } from "bullmq";

const connection = { url: process.env.REDIS_URL ?? "redis://127.0.0.1:6379" };
const queueName = "buzzer-background";
const queue = new Queue(queueName, { connection });
const worker = new Worker(queueName, async (job) => {
  switch (job.name) {
    case "room-cleanup":
    case "report-generation":
    case "audit-flush":
      return { accepted: true, type: job.name };
    default: throw new Error(`Unsupported job: ${job.name}`);
  }
}, { connection });
worker.on("failed", (job, error) => console.error("Worker job failed", job?.id, error.message));
async function shutdown() { await worker.close(); await queue.close(); process.exit(0); }
process.on("SIGTERM", () => void shutdown());
process.on("SIGINT", () => void shutdown());
console.log("Buzzer worker started");
