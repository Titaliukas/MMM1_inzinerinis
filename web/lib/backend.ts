const API_URL = process.env.API_URL ?? "http://127.0.0.1:8000";

/** Forwards a request to the Python model service and relays its answer. */
export async function forward(path: string, init?: RequestInit) {
  try {
    const response = await fetch(`${API_URL}${path}`, init);
    return new Response(response.body, {
      status: response.status,
      headers: {
        "Content-Type":
          response.headers.get("Content-Type") ?? "application/json",
      },
    });
  } catch {
    return Response.json(
      { detail: "The model service is not running. Start it on port 8000." },
      { status: 502 },
    );
  }
}
