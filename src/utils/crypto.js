// SHA-256 hex digest. Demo-grade only: a real backend would use a salted, slow hash (bcrypt/argon2) on the server.
export async function hashPassword(password) {
  const bytes = new TextEncoder().encode(password)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('')
}
