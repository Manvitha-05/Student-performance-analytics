import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { prisma } from "./prisma";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        console.log("Auth attempt for:", credentials?.email);

        if (!credentials?.email || !credentials?.password) {
          console.log("Missing credentials");
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string },
          include: {
            staffProfile: {
              include: {
                subjects: {
                  include: {
                    subject: true,
                  },
                },
              },
            },
          },
        });

        console.log("User found:", user ? user.email : "null");

        if (!user || !user.isActive) {
          console.log("User not found or inactive");
          return null;
        }

        const isPasswordValid = await compare(
          credentials.password as string,
          user.password,
        );

        console.log("Password valid:", isPasswordValid);

        if (!isPasswordValid) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          staffId: user.staffProfile?.id || null,
          subjects:
            user.staffProfile?.subjects.map((s) => ({
              id: s.subject.id,
              name: s.subject.name,
              code: s.subject.code,
            })) || [],
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      console.log("JWT callback - user:", user ? "present" : "null");
      if (user) {
        token.id = user.id as string;
        token.role = user.role as "ADMIN" | "STAFF";
        token.staffId = user.staffId as string | null;
        token.subjects = user.subjects as Array<{
          id: string;
          name: string;
          code: string;
        }>;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as "ADMIN" | "STAFF";
        session.user.staffId = token.staffId as string | null;
        session.user.subjects = token.subjects as Array<{
          id: string;
          name: string;
          code: string;
        }>;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  debug: process.env.NODE_ENV === "development",
  trustHost: true,
});
