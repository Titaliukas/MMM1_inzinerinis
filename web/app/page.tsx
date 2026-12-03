import { Dashboard } from "@/components/Dashboard";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 text-sm">
      <header className="mb-5">
        <h1 className="text-2xl font-medium">Costa del Sol price estimator</h1>
        <p className="text-muted">
          Random forest on property details, adjusted by CLIP analysis of
          photos.
        </p>
      </header>
      <Dashboard />
    </main>
  );
}
