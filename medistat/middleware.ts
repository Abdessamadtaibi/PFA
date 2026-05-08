export { auth as middleware } from "@/auth";

export const config = {
    matcher: [
        "/dashboard/:path*",
        "/patients/:path*",
        "/api/patients/:path*",
        "/api/analysis-results/:path*",
        "/api/dashboard/:path*",
    ],
};