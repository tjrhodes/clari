/**
 * Who may see the admin page: the email addresses in ADMIN_EMAILS
 * (comma-separated), e.g. ADMIN_EMAILS=tom@example.com
 */

/** True if this email is one of the admins'. */
export function isAdmin(email: string | null | undefined): boolean {
  const admins = (process.env.ADMIN_EMAILS ?? "").split(",").map((address) => address.trim().toLowerCase());
  return Boolean(email) && admins.includes(email!.toLowerCase());
}
