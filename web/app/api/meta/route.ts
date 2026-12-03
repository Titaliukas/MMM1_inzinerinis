import { connection } from "next/server";
import { forward } from "@/lib/backend";

export async function GET() {
  // Always ask the model service at request time, never during the build.
  await connection();
  return forward("/meta");
}
