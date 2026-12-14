import { z } from "zod";

export const CreateBoard = z.object({
    title: z.string({ error: 'Title is required' }).min(3, {
        message: 'Title should be over 4 ltters'
    }),
    image: z.string({ error: 'Image is required' })
});