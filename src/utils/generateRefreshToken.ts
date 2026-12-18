import * as jose from "jose";

export async function generateRefreshToken(id: number) {
  const payload = {
    id: id,
  };

  const encodedKey = new TextEncoder().encode(
    process.env.REFRESH_TOKEN_KEY as string,
  );

  const h = await new jose.SignJWT(payload)
    .setExpirationTime(process.env.REFRESH_TOKEN_EXP as string)
    .setProtectedHeader({ alg: "HS256" })
    .sign(encodedKey);
  return h;
}
