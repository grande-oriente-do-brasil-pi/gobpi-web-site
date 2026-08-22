import { NextResponse } from "next/server";
import { withAuth } from "next-auth/middleware";

const CHANGE_PASSWORD_PATH = "/portal/trocar-senha";

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl;
    const mustChangePassword = req.nextauth.token?.mustChangePassword;

    if (mustChangePassword && pathname !== CHANGE_PASSWORD_PATH) {
      return NextResponse.redirect(new URL(CHANGE_PASSWORD_PATH, req.url));
    }
  },
  {
    pages: {
      signIn: "/login",
    },
  },
);

export const config = {
  matcher: ["/portal/:path*"],
};
