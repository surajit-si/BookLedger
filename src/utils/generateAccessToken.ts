import * as jose from "jose";

export async function generateAccessToken(id: number) {
  const payload = {
    id: id,
  };

  const encodedKey = new TextEncoder().encode(
    process.env.ACCESS_TOKEN_KEY as string,
  );

  const h = await new jose.SignJWT(payload)
    .setExpirationTime(process.env.ACCESS_TOKEN_EXP as string)
    .setProtectedHeader({ alg: "HS256" })
    .sign(encodedKey);
  return h;
}
