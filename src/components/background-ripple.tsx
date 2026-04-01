"use client";
import { motion } from "framer-motion";

export function BackgroundRippleEffect() {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
      {[...Array(5)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full border border-blue-500/40 shadow-[0_0_50px_rgba(59,130,246,0.1)]"
          style={{
            width: 300 + i * 150,
            height: 300 + i * 150,
          }}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{
            scale: 2.5,
            opacity: [0, 0.4, 0],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            delay: i * 2,
            ease: "linear",
          }}
        />
      ))}
    </div>
  );
}