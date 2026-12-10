export function validateRegister({ username, email, password }) {
  if (!/^[A-Za-z0-9_]{3,30}$/.test(username))
    return "Username must be 3 to 30 letters, numbers or underscores.";
  if (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return "Enter a valid email address.";
  if (password.length < 8 || Buffer.byteLength(password) > 72)
    return "Password must be 8 to 72 characters.";
  return null;
}
