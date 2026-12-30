import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-5">
      <p className="text-xs font-extrabold uppercase tracking-widest text-rose-500">
        404 • Page Not Found
      </p>
      <h1 className="text-3xl sm:text-4xl font-black text-gray-950 tracking-tight">
        We Couldn&apos;t Find That Page
      </h1>
      <p className="text-sm text-gray-600 leading-relaxed">
        The item or page you&apos;re looking for may have moved or sold out. Explore our latest curated essentials below.
      </p>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Link
          href="/shop"
          className="bg-gray-950 hover:bg-rose-500 text-white text-xs font-extrabold px-6 py-3 rounded-full inline-flex items-center gap-2 transition"
        >
          Explore Collection
          <ArrowRight className="w-4 h-4" />
        </Link>
        <Link
          href="/"
          className="border border-gray-300 hover:border-gray-950 text-gray-800 text-xs font-extrabold px-6 py-3 rounded-full transition"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
