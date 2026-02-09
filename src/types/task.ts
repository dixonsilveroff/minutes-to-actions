import { z } from 'zod';

export const PrioritySchema = z.enum(['P0', 'P1', 'P2', 'P3']);
export type Priority = z.infer<typeof PrioritySchema>;

export const TaskSchema = z.object({
  id: z.string(),
  title: z.string().min(1, 'Title is required'),
  assignee: z.string().optional(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format').optional(),
  priority: PrioritySchema.optional(),
  notes: z.string().optional(),
});

export type Task = z.infer<typeof TaskSchema>;

export interface ExtractionResult {
  tasks: Task[];
  originalText: string;
}
