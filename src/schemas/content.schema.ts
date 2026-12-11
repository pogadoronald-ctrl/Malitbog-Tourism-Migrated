
import { z } from "zod";

export const contentSchema = z.object({
    type: z.enum([
        "ATTRACTION",
        "ACCOMMODATION",
        "FOOD_BEVERAGE",
        "ARTS_PRODUCT",
        "FESTIVAL",
        "ARTICLE",
        "CULTURE",
    ]),

    title: z.string().trim().min(1, "Title is required"),

    description: z.string().trim().min(1, "Description is required"),

    address: z.string().trim().min(1, "Address is required"),

    backgroundImageUrl: z
        .string()
        .trim()
        .url("Invalid image URL")
        .optional()
        .or(z.literal("")),
});

export const updateContentSchema = contentSchema.partial();

export type CreateContentInput = z.infer<typeof contentSchema>;

export type UpdateContentInput = z.infer<typeof updateContentSchema>;
