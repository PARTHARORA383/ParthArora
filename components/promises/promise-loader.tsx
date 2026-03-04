"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Check, X } from "lucide-react";

type PromiseStatus = "pending" | "resolved" | "rejected";

interface PromiseLoaderProps {
  time: number; // delay in ms
  promiseStatus: "resolved" | "rejected";
}

export function PromiseLoader({
  time = 2000,
  promiseStatus,
}: PromiseLoaderProps) {
  const [status, setStatus] = useState<PromiseStatus>("pending");

  useEffect(() => {
    setStatus("pending");

    const timer = setTimeout(() => {
      setStatus(promiseStatus === "resolved" ? "resolved" : "rejected");
    }, time);

    return () => clearTimeout(timer);
  }, [time, promiseStatus]);

  return (
    <div className="flex items-center gap-2">
      {/* Pending */}
      {status === "pending" && (
        <>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{
              repeat: Infinity,
              duration: 1,
              ease: "linear",
            }}
            className="w-4 h-4 rounded-full border-2 border-amber-500 border-t-transparent"
          />
          <span className="text-sm text-amber-500">Pending</span>
        </>
      )}

      {/* Resolved */}
      {status === "resolved" && (
        <>
          <motion.div
            initial={{ opacity: 0, filter: "blur(2px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            transition={{ duration: 0.3, ease: "easeIn" }}
            className="flex items-end gap-1"
          >
            <Check size={16} className="text-green-500" />
            <span className="text-sm text-green-600">Resolved</span>
          </motion.div>
        </>
      )}

      {/* Rejected */}
      {status === "rejected" && (
        <>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.2 }}
          >
            <X size={16} className="text-red-500" />
          </motion.div>

          <motion.span
            className="text-sm text-red-600"
            initial={{ x: 0 }}
            animate={{ x: [0, -6, 6, -6, 6, 0] }}
            transition={{
              duration: 0.4,
              ease: "easeInOut",
            }}
          >
            Rejected
          </motion.span>
        </>
      )}
    </div>
  );
}
