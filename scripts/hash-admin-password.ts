// Prints the ADMIN_PASSWORD_HASH line for a new admin password.
// Run: npm run admin:hash-password -- "your password"
import { hashPassword } from "../netlify/functions/lib/admin-auth.ts";

const password = process.argv[2] ?? "";
if (password.length < 12) {
  console.error('Use a password of at least 12 characters: npm run admin:hash-password -- "your password"');
  process.exit(1);
}
console.log(`ADMIN_PASSWORD_HASH=${await hashPassword(password)}`);
