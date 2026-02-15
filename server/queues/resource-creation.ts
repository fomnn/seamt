import type { CreateCourseInput } from "../utils/ai";
import Queue from "bee-queue";
import Redis from "ioredis";
import { CONCURRENT_JOBS } from "../constants/queue";
import { processCourseCreation } from "../utils/ai";

interface ResourceCreationJobData {
  type: "course" | "cheatsheet";
  topic: string;
  userId: string;
  resourceId: string;
}

let resourceCreationQueue: Queue<ResourceCreationJobData> | null = null;

function getResourceCreationQueue() {
  if (resourceCreationQueue)
    return resourceCreationQueue;

  const runtimeConfig = useRuntimeConfig();

  const redisConfig = {
    host: runtimeConfig.redisHost || "queue",
    port: Number(runtimeConfig.redisPort) || 6379,
  };

  const redisClient = new Redis(redisConfig);

  resourceCreationQueue = new Queue<ResourceCreationJobData>("resource-creation", {
    redis: redisClient,
    isWorker: true,
    removeOnSuccess: true,
  });

  resourceCreationQueue.process(CONCURRENT_JOBS, async ({ data }) => {
    logger.start("Processing job");
    const transformedData: CreateCourseInput = {
      courseId: data.resourceId,
      topic: data.topic,
      userId: data.userId,
    };

    await processCourseCreation(transformedData);
    logger.success("Job processed successfully");
  });
  resourceCreationQueue.on("job progress", (jobId, progress) => {
    logger.info(`Job ${jobId} is ${progress}% done`);
  });

  resourceCreationQueue.on("job succeeded", (jobId) => {
    logger.info(`Job ${jobId} succeeded`);
  });

  resourceCreationQueue.on("error", (jobId) => {
    logger.info(`Job ${jobId} is failed`);
  });

  resourceCreationQueue.on("ready", () => {
    logger.info(`Job is ready`);
  });

  return resourceCreationQueue;
}

export async function createResourceCreationJob(data: ResourceCreationJobData) {
  const queue = getResourceCreationQueue();

  if (!queue.ready) {
    await new Promise(resolve => queue.once("ready", resolve));
  }

  try {
    return await queue.createJob(data).save();
  }
  catch {
    logger.error("❌ Save job failed, retrying once...");
    await new Promise(resolve => setTimeout(resolve, 1000));
    return await queue.createJob(data).save();
  }
}
