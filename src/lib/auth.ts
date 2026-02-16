import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

/* eslint-disable @typescript-eslint/no-explicit-any */

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Mot de passe", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string },
          include: {
            role: {
              include: {
                permissions: true,
              },
            },
          },
        });

        if (!user || !user.isActive) return null;

        const isValid = await bcrypt.compare(
          credentials.password as string,
          user.passwordHash
        );

        if (!isValid) return null;

        await prisma.user.update({
          where: { id: user.id },
          data: { lastLoginAt: new Date() },
        });

        return {
          id: user.id,
          email: user.email,
          name: `${user.firstName} ${user.lastName}`,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role.slug,
          roleName: user.role.name,
          permissions: user.role.permissions.map((p: any) => ({
            module: p.module,
            action: p.action,
          })),
        } as any;
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/auth/login",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        const u = user as any;
        token.id = u.id;
        token.firstName = u.firstName;
        token.lastName = u.lastName;
        token.role = u.role;
        token.roleName = u.roleName;
        token.permissions = u.permissions;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        const s = session as any;
        s.user.id = token.id;
        s.user.firstName = token.firstName;
        s.user.lastName = token.lastName;
        s.user.role = token.role;
        s.user.roleName = token.roleName;
        s.user.permissions = token.permissions;
      }
      return session;
    },
  },
});

export async function requireAuth() {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Non authentifie");
  }
  return session.user;
}

export async function requirePermission(module: string, action: string) {
  const user = await requireAuth();
  const permissions = (user as any).permissions as Array<{
    module: string;
    action: string;
  }>;
  const hasPermission = permissions?.some(
    (p) => p.module === module && p.action === action
  );
  if (!hasPermission) {
    throw new Error("Non autorise");
  }
  return user;
}
