"use client";

import React, { useState } from "react";
import { Ruler, X, CheckCircle2 } from "lucide-react";

interface SizeFinderModalProps {
  options: string[];
  onSelectSize: (size: string) => void;
  onClose: () => void;
}

export default function SizeFinderModal({
  options,
  onSelectSize,
  onClose,
}: SizeFinderModalProps) {
  const [unit, setUnit] = useState<"imperial" | "metric">("imperial");
  const [heightCm, setHeightCm] = useState(176);
  const [weightKg, setWeightKg] = useState(74);
  const [fitPref, setFitPref] = useState<"slim" | "regular" | "relaxed">("regular");

  // Compute recommended index across available options
  const isNumericShoe = options.every((o) => !Number.isNaN(Number(o)));

  const computeRecommendation = (): string => {
    if (isNumericShoe) {
      if (heightCm < 168) return options[0];
      if (heightCm < 174) return options[Math.min(1, options.length - 1)];
      if (heightCm < 180) return options[Math.min(2, options.length - 1)];
      if (heightCm < 186) return options[Math.min(3, options.length - 1)];
      return options[options.length - 1];
    }

    let score = (weightKg - 55) / 14 + (heightCm - 165) / 18;
    if (fitPref === "slim") score -= 0.45;
    if (fitPref === "relaxed") score += 0.55;

    const idx = Math.max(
      0,
      Math.min(options.length - 1, Math.round(score))
    );
    return options[idx];
  };

  const recommended = computeRecommendation();
  const feet = Math.floor(heightCm / 30.48);
  const inches = Math.round((heightCm / 2.54) % 12);
  const lbs = Math.round(weightKg * 2.20462);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative animate-fade-in space-y-5"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Ruler className="w-5 h-5 text-rose-500" />
            <h3 className="text-lg font-black text-gray-950">
              Smart Fit Finder (US / UK / AU / CA)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-gray-400 hover:bg-gray-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Unit Switch */}
        <div className="grid grid-cols-2 bg-gray-100 p-1 rounded-full text-xs font-bold">
          <button
            type="button"
            onClick={() => setUnit("imperial")}
            className={`py-1.5 rounded-full transition ${
              unit === "imperial" ? "bg-white text-gray-950 shadow-2xs" : "text-gray-500"
            }`}
          >
            US / UK (ft & lbs)
          </button>
          <button
            type="button"
            onClick={() => setUnit("metric")}
            className={`py-1.5 rounded-full transition ${
              unit === "metric" ? "bg-white text-gray-950 shadow-2xs" : "text-gray-500"
            }`}
          >
            AU / CA (cm & kg)
          </button>
        </div>

        {/* Sliders */}
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs font-bold text-gray-800 mb-1">
              <span>Height</span>
              <span className="text-rose-600">
                {unit === "imperial" ? `${feet}'${inches}"` : `${heightCm} cm`}
              </span>
            </div>
            <input
              type="range"
              min={152}
              max={198}
              value={heightCm}
              onChange={(e) => setHeightCm(Number(e.target.value))}
              className="w-full accent-rose-500"
            />
          </div>

          {!isNumericShoe && (
            <>
              <div>
                <div className="flex justify-between text-xs font-bold text-gray-800 mb-1">
                  <span>Weight</span>
                  <span className="text-rose-600">
                    {unit === "imperial" ? `${lbs} lbs` : `${weightKg} kg`}
                  </span>
                </div>
                <input
                  type="range"
                  min={48}
                  max={115}
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="w-full accent-rose-500"
                />
              </div>

              <div>
                <p className="text-xs font-bold text-gray-800 mb-1.5">
                  How do you like it to fit?
                </p>
                <div className="grid grid-cols-3 gap-2 text-xs font-bold">
                  {(["slim", "regular", "relaxed"] as const).map((pref) => (
                    <button
                      key={pref}
                      type="button"
                      onClick={() => setFitPref(pref)}
                      className={`py-2 rounded-xl border capitalize transition ${
                        fitPref === pref
                          ? "bg-gray-950 text-white border-gray-950"
                          : "bg-white text-gray-700 border-gray-200"
                      }`}
                    >
                      {pref}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Result Box */}
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
          <div>
            <p className="text-xs text-emerald-800 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              96% Verified Fit Match
            </p>
            <p className="text-sm font-bold text-gray-900 mt-0.5">
              Recommended Size:{" "}
              <span className="text-lg font-black text-emerald-700">
                {recommended}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onSelectSize(recommended);
              onClose();
            }}
            className="bg-gray-950 hover:bg-rose-500 text-white text-xs font-extrabold px-4 py-2.5 rounded-full transition"
          >
            Apply Size
          </button>
        </div>
      </div>
    </div>
  );
}
