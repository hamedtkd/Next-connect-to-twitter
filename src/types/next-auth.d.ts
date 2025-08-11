/* eslint-disable @typescript-eslint/no-unused-vars */
import NextAuth from "next-auth";
/* eslint-enable @typescript-eslint/no-unused-vars */
declare module "next-auth" {
  /**
   * Returned by `useSession`, `getSession` and received as a prop on the `SessionProvider` React Context
   */
  interface Session {
    accessToken: string;
    accessSecret?: string;
    user: {
      id: string;
    };
  }
  interface JWT {
    accessToken: string;
    accessSecret?: string;
    user: {
      id: string;
    };
  }
}
