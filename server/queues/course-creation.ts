import Queue from "bee-queue";

const courseCreationQueue = new Queue("course-creation", {
	redis: {
		host: "127.0.0.1",
		port: 6380,
	},
});

courseCreationQueue.process(async ({ data }) => {
	console.log("Processing job");
	console.log(data);
});

export function createCourseCreationJob(data: any) {
	courseCreationQueue.createJob(data).save();
}
