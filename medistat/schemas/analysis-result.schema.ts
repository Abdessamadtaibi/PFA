import { z } from "zod";

export const createAnalysisResultSchema = z.object({
    patientId: z.string().min(1),

    testName: z.string().min(1).max(150),
    resultValue: z.number(),

    service: z.string().max(150).optional(),
    pole: z.string().max(150).optional(),

    resultDate: z.string().datetime().or(z.string().date()),

    isAberrant: z.boolean().default(false),
});