import type { CreateCourseInput } from "../utils/ai";
import Queue from "bee-queue";
import { CONCURRENT_JOBS } from "../constants/queue";
import { processCourseCreation } from "../utils/ai";

interface ResourceCreationJobData {
  type: "course" | "cheatsheet";
  topic: string;
  userId: string;
  resourceId: string;
}

const runtimeConfig = useRuntimeConfig();

const resourceCreationQueue = new Queue<ResourceCreationJobData>("resource-creation", {
  redis: {
    host: runtimeConfig.redisHost,
    port: runtimeConfig.redisPort,
  },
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

export async function createResourceCreationJob(data: ResourceCreationJobData) {
  await resourceCreationQueue.createJob(data).save();
}
