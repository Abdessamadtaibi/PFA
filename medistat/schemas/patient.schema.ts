import { z } from "zod";

export const createPatientSchema = z.object({
    externalPatientId: z.string().min(2).max(50),
    fullName: z.string().min(2).max(150).nullable().optional(),
    sex: z.enum(["M", "F"]),
    age: z.number().int().min(0).max(120),
    phone: z.string().max(30).nullable().optional(),
    address: z.string().max(255).nullable().optional(),
    notes: z.string().max(1000).nullable().optional(),
});

export const updatePatientSchema = createPatientSchema.partial();