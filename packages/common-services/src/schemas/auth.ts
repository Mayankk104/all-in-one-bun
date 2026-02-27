import * as z from 'zod';

export const SignupSchema = z.object({
    email: z.email(),
    password: z.string().min(8).max(20),
    username: z.string().min(3),
});
