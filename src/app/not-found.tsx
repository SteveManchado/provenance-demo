import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md space-y-4 py-16 text-center">
      <h1 className="font-display text-3xl">Not found</h1>
      <p className="text-muted">We couldn&apos;t find that page or artwork.</p>
      <Link href="/artworks" className="inline-block text-accent underline">
        Back to the catalogue
      </Link>
    </div>
  );
}
