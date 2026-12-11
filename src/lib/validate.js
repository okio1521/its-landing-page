export function validateRegister({ username, email, password }) {
  if (!/^[A-Za-z0-9_]{3,30}$/.test(username))
    return "Username must be 3 to 30 letters, numbers or underscores.";
  if (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return "Enter a valid email address.";
  if (password.length < 8 || Buffer.byteLength(password) > 72)
    return "Password must be between 8 and 72 characters.";
  if (
    !/[A-Z]/.test(password) ||
    !/[a-z]/.test(password) ||
    !/[0-9]/.test(password) ||
    !/[^A-Za-z0-9]/.test(password)
  ) {
    return "Password must include uppercase, lowercase, a number, and a special character.";
  }
  return null;
}
