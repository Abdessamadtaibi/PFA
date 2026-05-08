import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import {PrismaAdapter} from "@auth/prisma-adapter";
import {prisma} from "@/lib/prisma";
import {adapter} from "next/dist/server/web/adapter";

export const {handlers, auth, signIn, signOut} = NextAuth({
    adapter: PrismaAdapter(prisma),
    providers: [
        Google({
            allowDangerousEmailAccountLinking: false,
        })
    ],
    session: {strategy: "database"},
    pages : {
        signIn: "/login",
    },
    callbacks: {
        async session ({session, user}) {
            if (session.user) {
                session.user.id = user.id;
                session.user.role = user.role
            }
            return session;
        }
    }
})