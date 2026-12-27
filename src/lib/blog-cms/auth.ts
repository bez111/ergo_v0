import "server-only"
import { requestHasSecret } from "@/lib/security/secrets"

export interface BlogAdminAuthResult {
  ok: boolean
  status?: number
  error?: string
  devBypass?: boolean
}

export function isBlogAdminConfigured(): boolean {
  return Boolean(process.env.BLOG_ADMIN_TOKEN)
}

export function checkBlogAdminAuth(request: Request): BlogAdminAuthResult {
  const expected = process.env.BLOG_ADMIN_TOKEN

  if (!expected) {
    if (process.env.NODE_ENV === "production") {
      return {
        ok: false,
        status: 503,
        error: "BLOG_ADMIN_TOKEN is not configured",
      }
    }
    return { ok: true, devBypass: true }
  }

  if (requestHasSecret(request, "x-blog-admin-token", expected)) return { ok: true }

  return {
    ok: false,
    status: 401,
    error: "Invalid blog admin token",
  }
}
