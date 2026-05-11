import Link from "next/link";
import { img } from "@/lib/images";
import { Calendar, Tag } from "lucide-react";

export default function NewsCard({
  title,
  excerpt,
  date,
  category,
  href,
  featured = false,
}) {
  return (
    <article
      className={`card group ${featured ? "md:col-span-2 md:flex" : ""}`}
    >
      {/* Image placeholder */}
      <div
        className={`bg-gradient-to-br from-primary to-primary-light flex flex-col items-center justify-center flex-shrink-0 ${
          featured ? "md:w-72 h-48 md:h-auto" : "h-48"
        }`}
      >
        <div className="w-28 h-28 rounded-full border-2 border-gold flex items-center justify-center">
          <img
            src={img("compass.png")}
            alt="compasso e esquadro"
            className="w-full h-full object-cover rounded-full"
          />
        </div>
        <span className="text-white/60 text-xs mt-2">GOB-PI</span>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col justify-between flex-1">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <span className="flex items-center gap-1 text-xs text-gold font-semibold uppercase tracking-wide">
              <Tag size={10} />
              {category}
            </span>
            <span className="flex items-center gap-1 text-xs text-gray-400">
              <Calendar size={10} />
              {date}
            </span>
          </div>
          <h3
            className={`font-serif font-bold text-primary mb-2 group-hover:text-gold transition-colors ${
              featured ? "text-xl" : "text-lg"
            }`}
          >
            <Link href={href}>{title}</Link>
          </h3>
          <p className="text-gray-600 text-sm leading-relaxed line-clamp-3">
            {excerpt}
          </p>
        </div>
        <Link
          href={href}
          className="inline-flex items-center gap-1 mt-4 text-sm font-semibold text-gold hover:text-gold-dark transition-colors"
        >
          Leia mais →
        </Link>
      </div>
    </article>
  );
}
