import React from "react";

interface BrandMarkProps {
  size?: "sm" | "md";
}

export const BrandMark: React.FC<BrandMarkProps> = ({ size = "md" }) => {
  return (
    <span className="inline-flex items-center whitespace-nowrap shrink-0">
      <span
        className={`inline-flex items-center justify-center bg-black rounded-lg overflow-hidden border border-[#1E1B4B]/15 shadow-xs ${
          size === "sm" ? "w-[112px] h-8" : "w-[128px] h-9"
        }`}
      >
        <img
          src="/assets/aistudio/file_000000005f6082118b5137e96348f8cc_ac78b672.png"
          alt="Ventory"
          className="w-full h-full object-cover object-[50%_46%] select-none"
        />
      </span>
    </span>
  );
};
