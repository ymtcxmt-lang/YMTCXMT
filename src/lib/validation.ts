import { z } from 'zod';

export const signupSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name').max(120),
  email: z.string().trim().email('Enter a valid email address').max(180),
  country: z.string().trim().min(2, 'Please select or enter your country').max(80),
  countryCode: z
    .string()
    .trim()
    .regex(/^\+[0-9]{1,4}$/, 'Country code must look like +91 or +1'),
  mobile: z
    .string()
    .trim()
    .regex(/^[0-9\s-]{6,16}$/, 'Enter a valid mobile number'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(120),
  email: z.string().trim().email('Enter a valid email address').max(180),
  country: z.string().trim().max(80).optional().default(''),
  message: z.string().trim().min(5, 'Please write a short message').max(3000),
});

export function normalizeTxId(raw: string): string {
  return raw.trim().replace(/\s+/g, '').toLowerCase();
}

