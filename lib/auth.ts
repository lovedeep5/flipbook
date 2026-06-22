export function validatePassword(password: string): string | null {
  if (password.length < 8) return "Password must be at least 8 characters";
  if (!/[a-z]/.test(password)) return "Password must contain a lowercase letter";
  if (!/[A-Z]/.test(password)) return "Password must contain an uppercase letter";
  if (!/[0-9]/.test(password)) return "Password must contain a number";
  if (!/[^a-zA-Z0-9]/.test(password)) return "Password must contain a special character";
  return null;
}

export const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@thebuyingblockcompany.com";

export const BLOCK_WINDOW_MINUTES = 15;
export const MAX_ATTEMPTS = 4;