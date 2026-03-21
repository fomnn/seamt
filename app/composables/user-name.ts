type UserNameState = {
  userId: string | null
  name: string | null
}

export function useUserName() {
  return useState<UserNameState>("user:name", () => ({
    userId: null,
    name: null,
  }))
}
