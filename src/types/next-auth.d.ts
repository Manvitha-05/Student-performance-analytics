import { DefaultSession, DefaultUser } from "next-auth";
import { JWT, DefaultJWT } from "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "ADMIN" | "STAFF";
      staffId: string | null;
      subjects: Array<{
        id: string;
        name: string;
        code: string;
      }>;
    } & DefaultSession["user"];
  }

  interface User extends DefaultUser {
    role: "ADMIN" | "STAFF";
    staffId: string | null;
    subjects: Array<{
      id: string;
      name: string;
      code: string;
    }>;
  }
}

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    id: string;
    role: "ADMIN" | "STAFF";
    staffId: string | null;
    subjects: Array<{
      id: string;
      name: string;
      code: string;
    }>;
  }
}
