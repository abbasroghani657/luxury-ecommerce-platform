"use client";

import React, { useEffect } from "react";
import { Printer } from "lucide-react";
import { trackPixelEvent } from "@/components/AttributionAndPixels";

export default function PrintInvoiceButton({
  orderId,
  total,
}: {
  orderId: string;
  total?: number;
}) {
  useEffect(() => {
    if (total && total > 0) {
      trackPixelEvent("Purchase", {
        value: total,
        currency: "USD",
        order_id: orderId,
      });
    }
  }, [orderId, total]);

  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="border border-gray-300 hover:border-gray-950 text-gray-800 font-bold text-xs sm:text-sm px-5 py-3 rounded-full inline-flex items-center justify-center gap-2 transition print:hidden"
    >
      <Printer className="w-4 h-4" />
      Print / Save Invoice
    </button>
  );
}
