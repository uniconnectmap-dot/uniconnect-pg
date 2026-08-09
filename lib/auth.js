import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";

const JWT_SECRET = process.env.JWT_SECRET || "uniconnect-dev-secret";

export function signToken(user) {
  return jwt.sign({ sub: user._id, username: user.username }, JWT_SECRET, {
    expiresIn: "7d",
  });
}

// Returns the decoded user, or a NextResponse error to return directly
export function requireAuth(request) {
  const header = request.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) {
    return { error: NextResponse.json({ error: "Sign in required" }, { status: 401 }) };
  }
  try {
    return { user: jwt.verify(token, JWT_SECRET) };
  } catch {
    return {
      error: NextResponse.json({ error: "Session expired. Sign in again." }, { status: 401 }),
    };
  }
}
