import { forward } from "@/lib/backend";

export async function POST(request: Request) {
  const body = await request.formData();
  return forward("/predict", { method: "POST", body });
}
