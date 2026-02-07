export async function getUser() {
  return useEvent().context.user;
}
