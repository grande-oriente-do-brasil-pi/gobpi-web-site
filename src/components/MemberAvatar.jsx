"use client";

import { useState, useEffect, useRef } from "react";
import { img } from "@/lib/images";

const FALLBACK = img("gob/sem-foto.png");

export default function MemberAvatar({ src, alt, className }) {
  const [imgSrc, setImgSrc] = useState(src ?? FALLBACK);
  const imgRef = useRef(null);

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth === 0) {
      setImgSrc(FALLBACK);
    }
  }, []);

  return (
    <div className="w-full h-full bg-white">
      <img
        ref={imgRef}
        src={imgSrc}
        alt={alt}
        className={className}
        onError={() => setImgSrc(FALLBACK)}
      />
    </div>
  );
}
