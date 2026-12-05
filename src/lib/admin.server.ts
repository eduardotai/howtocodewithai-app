import { createHash, timingSafeEqual } from "node:crypto";
import { deleteCookie, getCookie, setCookie } from "@tanstack/react-start/server";
import { jwtVerify, SignJWT } from "jose";

// Single-owner admin: the only credential is the ADMIN_PASSWORD env var. Unset => nobody gets in.
const COOKIE = "hcwai_admin";
const MAX_AGE = 60 * 60 * 24 * 14;

function password() {
  const value = process.env.ADMIN_PASSWORD?.trim();
  return value && value.length >= 12 ? value : null;
}

export const adminConfigured = () => password() !== null;

// Key is derived from the password, so changing ADMIN_PASSWORD signs every session out.
const key = (pw: string) => createHash("sha256").update(`hcwai-admin-session:${pw}`).digest();
const digest = (value: string) => createHash("sha256").update(value).digest();

export function passwordMatches(candidate: string, expected: string | null = password()) {
  return expected !== null && timingSafeEqual(digest(candidate), digest(expected));
}

export async function isAdmin() {
  const pw = password();
  const token = getCookie(COOKIE);
  if (!pw || !token) return false;
  try {
    await jwtVerify(token, key(pw), { algorithms: ["HS256"], subject: "admin" });
    return true;
  } catch {
    return false;
  }
}

export async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("Não autorizado.");
}

export async function signIn(candidate: string) {
  const pw = password();
  if (!passwordMatches(candidate, pw)) {
    await new Promise((resolve) => setTimeout(resolve, 1000)); // slow down guessing
    return false;
  }
  const token = await new SignJWT({}).setProtectedHeader({ alg: "HS256" }).setSubject("admin").setIssuedAt().setExpirationTime(`${MAX_AGE}s`).sign(key(pw!));
  setCookie(COOKIE, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
  return true;
}

export function signOut() {
  deleteCookie(COOKIE, { path: "/" });
}

// Bearer check for machine clients (the future AI research pipeline).
export function bearerIsValid(header: string | null) {
  const token = process.env.INGEST_TOKEN?.trim();
  const given = header?.match(/^Bearer (.+)$/)?.[1] ?? "";
  return Boolean(token && token.length >= 24 && passwordMatches(given, token));
}
