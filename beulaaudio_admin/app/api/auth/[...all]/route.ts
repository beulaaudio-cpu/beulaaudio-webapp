import { NextRequest } from "next/server";
import { getAuth } from "@/lib/auth/better-auth";

export const runtime = "edge";

function extractPath(pathname: string): string[] {
  return pathname.split("/").filter(Boolean);
}

async function getAuthInstance() {
  return getAuth();
}

export async function GET(req: NextRequest) {
  const auth = await getAuthInstance();
  return auth.handler().GET(req, { params: Promise.resolve({ path: extractPath(req.nextUrl.pathname) }) } as any);
}

export async function POST(req: NextRequest) {
  const auth = await getAuthInstance();
  return auth.handler().POST(req, { params: Promise.resolve({ path: extractPath(req.nextUrl.pathname) }) } as any);
}

export async function PUT(req: NextRequest) {
  const auth = await getAuthInstance();
  return auth.handler().PUT(req, { params: Promise.resolve({ path: extractPath(req.nextUrl.pathname) }) } as any);
}

export async function PATCH(req: NextRequest) {
  const auth = await getAuthInstance();
  return auth.handler().PATCH(req, { params: Promise.resolve({ path: extractPath(req.nextUrl.pathname) }) } as any);
}

export async function DELETE(req: NextRequest) {
  const auth = await getAuthInstance();
  return auth.handler().DELETE(req, { params: Promise.resolve({ path: extractPath(req.nextUrl.pathname) }) } as any);
}
