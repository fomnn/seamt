export default eventHandler(async (event) => {
  const { courseId } = getValidatedRouterParamsByNames(event, "courseId")

  return await requireVisibleCourse(event, courseId)
})
