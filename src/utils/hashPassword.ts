import argon2 from "argon2";

export async function hashPassword(
  password: string,
): Promise<string | undefined> {
  try {
    const hash = await argon2.hash(password);
    return hash;
  } catch (err) {
    console.error("Error hashing password:", err);
  }
}
