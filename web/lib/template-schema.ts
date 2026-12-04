import { z } from "zod";
export const fieldSchema = z.object({
  key: z.string(),
  x: z.number(),
  y: z.number(),
  w: z.number(),
  size: z.number(),
  weight: z.number().default(400),
  color: z.enum(["primary", "text"]).default("text"),
  align: z.enum(["left", "center", "right"]).default("center"),
});
export const templateSchema = z.object({
  slug: z.string(),
  category: z.enum(["certificates", "planners", "timetables"]),
  tool: z.string(),
  type: z.enum(["free", "grid"]),
  style: z.string(),
  name: z.string(),
  page: z.object({
    size: z.enum(["A4", "Letter"]),
    orientation: z.enum(["landscape", "portrait"]),
  }),
  theme: z.object({ primary: z.string(), text: z.string() }),
  fields: z.array(fieldSchema),
  grid: z.object({ rows: z.number(), columns: z.number() }).optional(),
});
export type Template = z.infer<typeof templateSchema>;
