import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function success(data: unknown, status = 200) {
    return NextResponse.json(
        {
            success: true,
            data,
        },
        { status }
    );
}

export function error(message: string, status = 500, details?: unknown) {
    return NextResponse.json(
        {
            success: false,
            message,
            details,
        },
        { status }
    );
}

export function handleApiError(err: unknown) {
    console.error(err);

    if (err instanceof ZodError) {
        return error("Validation error", 400, err.flatten());
    }

    if (err instanceof Error) {
        return error(err.message, 500);
    }

    return error("Internal server error", 500);
}