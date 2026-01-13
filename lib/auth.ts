import { sign, verify } from "jsonwebtoken";
import { cookies } from "next/headers";

const JWT_SECRET = process.env.JWT_SECRET || "taskcloud-secret-key";

export interface TokenPayload {
  userId: number;
  email: string;
  userName: string;
  role: string;
}

export function generateToken(payload: TokenPayload): string {
  return sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    return verify(token, JWT_SECRET) as TokenPayload;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<TokenPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth-token")?.value;

  if (!token) {
    return null;
  }

  return verifyToken(token);
}

export async function isManager(): Promise<boolean> {
  const session = await getSession();
  return session?.role === "Manager";
}
