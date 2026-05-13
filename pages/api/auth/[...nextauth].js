import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { authenticateAppUser } from '../../../utils/notion';

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        username: { label: 'Username', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        // Admin Master Login
        if (credentials.username?.toLowerCase() === 'admin' && credentials.password === process.env.ADMIN_PASSWORD) {
          return { id: 'admin', name: 'Admin', role: 'admin' };
        }

        // Notion Database Employee Login
        const user = await authenticateAppUser(credentials.username, credentials.password);
        if (user) {
          return user; // returns { id, name, username, role, branches }
        }

        return null;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.email = user.email || token.email; // bind email if exists
        token.branches = user.branches || [];
      }
      return token;
    },
    async session({ session, token }) {
      session.user.role = token.role;
      session.user.email = token.email || session.user.email;
      session.user.branches = token.branches || [];
      return session;
    },
  },
  pages: {
    signIn: '/login',
  },
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: 'jwt',
    maxAge: 8 * 60 * 60, // 8 hours
  },
};

export default NextAuth(authOptions);
