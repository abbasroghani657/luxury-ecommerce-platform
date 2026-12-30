"use client";

import React, { useEffect, useState } from "react";
import { Star, ThumbsUp, CheckCircle2, PenLine, X, Camera } from "lucide-react";
import { Product, ProductReview } from "@/types/store";

function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 640;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.75));
      };
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function ProductReviewsSection({
  product,
}: {
  product: Product;
}) {
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  const [author, setAuthor] = useState("");
  const [location, setLocation] = useState("Austin, TX");
  const [countryFlag, setCountryFlag] = useState("🇺🇸");
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [reviewBody, setReviewBody] = useState("");
  const [fitFeedback, setFitFeedback] = useState<
    "Runs Small" | "True to Size" | "Runs Large"
  >("True to Size");
  const [photos, setPhotos] = useState<string[]>([]);

  const loadReviews = async () => {
    const res = await fetch(
      `/api/reviews?productId=${encodeURIComponent(product.id)}`
    );
    const data = await res.json();
    setReviews(data.reviews || []);
  };

  useEffect(() => {
    loadReviews();
  }, [product.id]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 2 - photos.length);
    const converted = await Promise.all(files.map(resizeImageToDataUrl));
    setPhotos((prev) => [...prev, ...converted].slice(0, 2));
  };

  const handleUpvote = async (reviewId: string) => {
    await fetch("/api/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reviewId }),
    });
    loadReviews();
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: product.id,
        author,
        location,
        countryFlag,
        rating,
        title,
        reviewBody,
        fitFeedback,
        photos,
      }),
    });
    if (res.ok) {
      setAuthor("");
      setTitle("");
      setReviewBody("");
      setPhotos([]);
      setShowModal(false);
      loadReviews();
    }
  };

  const fitPct = product.fitTruePct || 94;

  return (
    <section id="reviews" className="mt-16 border-t border-gray-200 pt-12">
      <div className="grid lg:grid-cols-3 gap-8 mb-10">
        {/* Summary & Star Breakdown */}
        <div className="bg-gray-50 border border-gray-200 rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-3">
            <span className="text-4xl font-black text-gray-950">
              {product.rating}
            </span>
            <div>
              <div className="flex items-center text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400" />
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                Based on {product.reviewsCount + reviews.length} verified orders
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-gray-200">
            <div className="flex justify-between text-xs font-bold text-gray-800 mb-2">
              <span>Customer Fit Rating</span>
              <span className="text-emerald-700">{fitPct}% True to Size</span>
            </div>
            <div className="relative h-2 bg-gray-200 rounded-full">
              <div className="absolute left-1/2 -translate-x-1/2 -top-1 w-4 h-4 rounded-full bg-gray-950 border-2 border-white shadow-xs" />
            </div>
            <div className="flex justify-between text-[10px] text-gray-500 font-semibold mt-1.5">
              <span>Runs Small</span>
              <span className="text-gray-900 font-bold">True to Size</span>
              <span>Runs Large</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="w-full bg-gray-950 hover:bg-rose-500 text-white text-xs font-extrabold py-3 rounded-full flex items-center justify-center gap-2 transition"
          >
            <PenLine className="w-3.5 h-3.5" />
            Write a Photo Review
          </button>
        </div>

        {/* Review Cards */}
        <div className="lg:col-span-2 space-y-4">
          {reviews.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-3xl p-8 text-center">
              <p className="text-sm font-bold text-gray-800 mb-1">
                Verified 4.9★ Rated across US, UK, AU & CA
              </p>
              <p className="text-xs text-gray-500 mb-4">
                Be the first to share a photo review on this specific edition!
              </p>
              <button
                type="button"
                onClick={() => setShowModal(true)}
                className="px-5 py-2.5 rounded-full bg-gray-950 text-white text-xs font-bold"
              >
                Upload Photo & Review
              </button>
            </div>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-white border border-gray-200 rounded-2xl p-5 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center text-amber-400">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                      ))}
                    </div>
                    <span className="text-xs font-extrabold text-gray-950">
                      {rev.author}
                    </span>
                    <span className="text-xs text-gray-500">
                      {rev.countryFlag} {rev.location}
                    </span>
                    {rev.verified && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3" />
                        Verified Buyer
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-gray-400">
                    {new Date(rev.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <h4 className="text-sm font-black text-gray-950">{rev.title}</h4>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  {rev.body}
                </p>

                {rev.photos && rev.photos.length > 0 && (
                  <div className="flex gap-2 pt-1">
                    {rev.photos.map((src, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setLightboxSrc(src)}
                        className="w-16 h-16 rounded-xl overflow-hidden border border-gray-200 hover:border-gray-900 transition"
                      >
                        <img
                          src={src}
                          alt="Customer photo"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}

                <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-500">
                  <div className="flex items-center gap-3">
                    {rev.variantPurchased && (
                      <span>Purchased: {rev.variantPurchased}</span>
                    )}
                    {rev.fitFeedback && (
                      <span className="font-bold text-gray-700">
                        Fit: {rev.fitFeedback}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleUpvote(rev.id)}
                    className="inline-flex items-center gap-1 text-gray-600 hover:text-gray-950 font-semibold"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    Helpful ({rev.helpfulCount})
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Photo Lightbox */}
      {lightboxSrc && (
        <div
          onClick={() => setLightboxSrc(null)}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <img
            src={lightboxSrc}
            alt="Customer review photo"
            className="max-w-full max-h-[85vh] rounded-2xl shadow-2xl"
          />
        </div>
      )}

      {/* Write Review Modal */}
      {showModal && (
        <div
          onClick={() => setShowModal(false)}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSubmitReview}
            className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl animate-fade-in"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-gray-950">
                Write a Photo Review
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-full text-gray-400 hover:bg-gray-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <input
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Your Name (e.g. Liam T.) *"
                className="px-3 py-2 text-xs border border-gray-300 rounded-xl"
              />
              <div className="flex gap-1.5">
                <select
                  value={countryFlag}
                  onChange={(e) => setCountryFlag(e.target.value)}
                  className="px-2 py-2 text-xs border border-gray-300 rounded-xl bg-white"
                >
                  <option value="🇺🇸">🇺🇸 US</option>
                  <option value="🇬🇧">🇬🇧 UK</option>
                  <option value="🇦🇺">🇦🇺 AU</option>
                  <option value="🇨🇦">🇨🇦 CA</option>
                </select>
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="City"
                  className="w-full px-2.5 py-2 text-xs border border-gray-300 rounded-xl"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="px-3 py-2 text-xs border border-gray-300 rounded-xl bg-white font-bold"
              >
                <option value={5}>★★★★★ (5/5)</option>
                <option value={4}>★★★★☆ (4/5)</option>
                <option value={3}>★★★☆☆ (3/5)</option>
              </select>
              <select
                value={fitFeedback}
                onChange={(e) =>
                  setFitFeedback(
                    e.target.value as
                      | "Runs Small"
                      | "True to Size"
                      | "Runs Large"
                  )
                }
                className="px-3 py-2 text-xs border border-gray-300 rounded-xl bg-white"
              >
                <option value="True to Size">Fits True to Size</option>
                <option value="Runs Small">Runs Slightly Small</option>
                <option value="Runs Large">Runs Slightly Large</option>
              </select>
            </div>

            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Review Headline *"
              className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl"
            />
            <textarea
              required
              rows={3}
              value={reviewBody}
              onChange={(e) => setReviewBody(e.target.value)}
              placeholder="How is the quality, fit, and delivery? *"
              className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl"
            />

            {/* Loox-Style Photo Upload */}
            <div className="space-y-2">
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-dashed border-gray-300 hover:border-gray-900 cursor-pointer text-xs font-bold text-gray-700">
                <Camera className="w-4 h-4 text-rose-500" />
                <span>Add Customer Photos (Max 2)</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
              {photos.length > 0 && (
                <div className="flex gap-2">
                  {photos.map((src, i) => (
                    <div key={i} className="relative w-14 h-14">
                      <img
                        src={src}
                        alt=""
                        className="w-full h-full object-cover rounded-lg border border-gray-200"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setPhotos((prev) => prev.filter((_, idx) => idx !== i))
                        }
                        className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-gray-950 text-white text-[10px] flex items-center justify-center"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full bg-gray-950 hover:bg-rose-500 text-white text-xs font-extrabold py-3 rounded-full transition"
            >
              Submit Verified Review
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
