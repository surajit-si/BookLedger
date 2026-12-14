import argon2 from "argon2";

export default async function verifyPassword(password: string, hashed: string) {
  try {
    const ok = await argon2.verify(password, hashed);
    return ok;
  } catch (error) {
    return console.log("Error: ", error);
  }
}
