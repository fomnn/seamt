import { createResourceCreationJob as _ } from "../queues/resource-creation"; // sesuaikan path-nya

export default defineNitroPlugin(() => {
  // Just by importing the file, the code at the top level of the queue file will be executed
  // and the .process() process will start listening for jobs.
  console.log("🚀 Initializing Queues...");
});
