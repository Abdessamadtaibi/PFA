import { auth } from "@/auth";
import { NextResponse } from "next/server";

export async function requireMedecin() {
    const session = await auth();

    if (!session?.user?.id) {
        return {
            session: null,
            error: NextResponse.json(
                { message: "Unauthorized" },
                { status: 401 }
            ),
        };
    }

    if (session.user.role !== "MEDECIN" && session.user.role !== "ADMIN") {
        return {
            session: null,
            error: NextResponse.json(
                { message: "Forbidden" },
                { status: 403 }
            ),
        };
    }

    return {
        session,
        error: null,
    };
}