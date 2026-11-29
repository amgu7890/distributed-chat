import { z } from "zod";

export const signupSchema = z.object({
  username: z.string().trim().min(3, "Min 3 chars").max(30),
  email: z.string().trim().toLowerCase().pipe(z.email("Invalid email")),
  password: z.string().min(6, "Min 6 chars").max(100),
});

export const signinSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Invalid email")),
  password: z.string().min(6, "Passoword too small").max(100),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type SigninInput = z.infer<typeof signinSchema>;
