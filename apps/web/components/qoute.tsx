"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";

type Quote = {
  text: string;
  author: string;
};

type QuoteProps = {
  quotes: Quote[];
  interval?: number;
};

export function Quote() {
  const [index, setIndex] = useState(0);
  const interval = 12000;

  const quotes = [
    {
      text: "Do so much work that it would be unreasonable for you not to be successful.",
      author: "Alex Hormozi ",
    },
    // {
    //   text: "You have a right to perform your prescribed duty, but you are not entitled to the fruits of actions.",
    //   author: "Bhagavad Gita",
    // },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % quotes.length);
    }, interval);
    return () => clearInterval(timer);
  }, [quotes.length, interval]);

  return (
    <div className="w-full py-10 px-4">
      <div className="max-w-2xl">
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ filter: "blur(2px)", opacity: 0 }}
            animate={{ filter: "blur(0px)", opacity: 1 }}
            exit={{ filter: "blur(2px)", opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
          >
            <p className="text-base md:text-base leading-relaxed font-medium text-foreground/50 italic">
              "{quotes[index].text}"
            </p>
            <p className="mt-3 text-right text-sm text-muted-foreground">
              — {quotes[index].author}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
