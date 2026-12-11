import { z } from 'zod';

// Validation rules for login (DummyJSON username + password)
export const loginSchema = z.object({
  username: z.string().min(1, 'Please enter your username'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

// Validation rules for registration
export const registerSchema = z.object({
  name: z.string().min(2, 'Please enter your name'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

// TypeScript types inferred automatically
export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
