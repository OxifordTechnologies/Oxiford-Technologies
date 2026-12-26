import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_ADMIN_PATHS = ["/admin/login", "/admin/forgot-password", "/admin/reset-password"];

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isApi = pathname.startsWith("/api/admin");
  const isPublicAuthPage = PUBLIC_ADMIN_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  const applySecurityHeaders = (res: NextResponse) => {
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    res.headers.set("Cache-Control", "no-store");
    return res;
  };

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    if (isApi) {
      return applySecurityHeaders(
        NextResponse.json({ ok: false, error: "Supabase environment variables are not configured." }, { status: 503 }),
      );
    }
    if (isPublicAuthPage) {
      return applySecurityHeaders(NextResponse.next());
    }
    const loginUrl = new URL("/admin/login?error=not_configured", request.url);
    return applySecurityHeaders(NextResponse.redirect(loginUrl));
  }

  if (isApi || isPublicAuthPage) {
    return applySecurityHeaders(NextResponse.next());
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // Refresh session cookies when valid; for protected admin pages redirect if unauthenticated.
  const { data: { user } } = await supabase.auth.getUser();

  if (!isApi && !isPublicAuthPage && !user) {
    const loginUrl = new URL("/admin/login", request.url);
    const nextPath = `${pathname}${search}`;
    if (nextPath && nextPath !== "/admin") {
      loginUrl.searchParams.set("next", nextPath);
    }
    const redirectRes = NextResponse.redirect(loginUrl);
    response.cookies.getAll().forEach((cookie) => redirectRes.cookies.set(cookie));
    return applySecurityHeaders(redirectRes);
  }

  return applySecurityHeaders(response);
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
