import { z } from 'zod';
// const mongoIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid ID format");

export const DeleteInterviewParamSchema = z.object({
  id: z.string().min(1, 'interview ID is required'),
  companyId: z.string().min(1, 'Company user ID is required'),
});

export type DeleteInterviewDTO = z.infer<typeof DeleteInterviewParamSchema>;
