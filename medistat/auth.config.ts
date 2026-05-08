import type { NextAuthConfig } from "next-auth";

export const authConfig = {
    // The pages configuration needs to be here so the middleware knows where to redirect unauthenticated users
    pages: {
        signIn: "/login",
    },
    // We leave this empty here, and add Google in the heavy file
    providers: [],
} satisfies NextAuthConfig;