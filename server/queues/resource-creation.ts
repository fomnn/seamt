import { Queue, Worker } from "bullmq"

import { CONCURRENT_JOBS } from "../constants/queue"
import { processCourseCreation } from "../utils/ai"

interface ResourceCreationJobData {
  type: "course" | "cheatsheet"
  topic: string
  userId: string
  resourceId: string
}

let resourceCreationQueue: Queue<ResourceCreationJobData> | null = null
let resourceCreationWorker: Worker<ResourceCreationJobData> | null = null

async function processResourceCreation({ data }: { data: ResourceCreationJobData }) {
  logger.start("Processing job")
  const transformedData: CreateCourseInput = {
    courseId: data.resourceId,
    topic: data.topic,
    userId: data.userId,
  }

  await processCourseCreation(transformedData)
  logger.success("Job processed successfully")
}

function ensureResourceCreationQueue() {
  if (resourceCreationQueue) return resourceCreationQueue

  const runtimeConfig = useRuntimeConfig()

  const redisConfig = {
    host: runtimeConfig.redisHost || "queue",
    port: Number(runtimeConfig.redisPort) || 6379,
  }

  resourceCreationQueue = new Queue<ResourceCreationJobData>("resource-creation", {
    connection: redisConfig,
    defaultJobOptions: {
      removeOnComplete: true,
    },
  })

  resourceCreationWorker = new Worker<ResourceCreationJobData>(
    "resource-creation",
    processResourceCreation,
    {
      connection: redisConfig,
      concurrency: CONCURRENT_JOBS,
    },
  )

  resourceCreationWorker.on("progress", (job, progress) => {
    logger.info(`Job ${job.id} is ${progress}% done`)
  })

  resourceCreationWorker.on("completed", (job) => {
    logger.info(`Job ${job.id} succeeded`)
  })

  resourceCreationWorker.on("failed", (job, err) => {
    logger.error(`Job ${job?.id ?? "unknown"} failed`, err)
  })

  resourceCreationWorker.on("ready", () => {
    logger.info("Resource creation worker is ready")
  })

  process.on("SIGTERM", async () => {
    if (!resourceCreationWorker) return

    await resourceCreationWorker.close()
    logger.info("Resource creation worker is closed")
  })

  return resourceCreationQueue
}

export async function createResourceCreationJob(data: ResourceCreationJobData) {
  const queue = ensureResourceCreationQueue()

  try {
    return await queue.add(data.type, data)
  } catch {
    logger.error("❌ Save job failed, retrying once...")
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 1000)
    })
    return await queue.add(data.type, data)
  }
}
