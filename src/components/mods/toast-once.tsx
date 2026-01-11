"use client";

import { useEffect } from "react";
import { errorToast } from "@/lib/utils/clientUtils";

export default function ToastOnce({ message }: { message?: string }) {
  useEffect(() => {
    if (message) {
      errorToast(message);
    }
  }, [message]);

  return null;
}
