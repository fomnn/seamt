import { z } from "zod"

export const SignupBodySchema = z.object({
  email: z.email("Email is required"),
  password: z.string().min(4),
  name: z.string().min(3),
})

export const LoginBodySchema = z.object({
  email: z.email("Email is required"),
  password: z.string().min(4),
})

export const CompleteProfileBodySchema = z.object({
  name: z.string().min(3),
})
