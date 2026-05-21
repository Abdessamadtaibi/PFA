import { headers } from "next/headers";

function getBaseUrl(host: string): string {
    const proto = process.env.NODE_ENV === "development" ? "http" : "https";
    return `${proto}://${host}`;
}

export async function FetchApiData(endpoint : string) {
    const h = await headers();
    const host = h.get("host") ?? "localhost:3000";
    const baseUrl = getBaseUrl(host);
    const cookie = h.get("cookie") ?? "";

    const res = await fetch(`${baseUrl}/${endpoint}`, {
        cache: "no-store",
        headers: { cookie },
    });

    if (!res.ok) {
        throw new Error(`Failed to fetch Data: ${res.status}`);
    }

    const json = await res.json();
    const rows = json.data as Record<string, unknown>[];
    return rows;
}
