import { z } from "zod";

export const createPatientSchema = z.object({
    externalPatientId: z.string().min(2).max(50),
    fullName: z.string().min(2).max(150).optional(),
    sex: z.enum(["M", "F"]),
    age: z.number().int().min(0).max(120),
    phone: z.string().max(30).optional(),
    address: z.string().max(255).optional(),
    notes: z.string().max(1000).optional(),
});

export const updatePatientSchema = createPatientSchema.partial();