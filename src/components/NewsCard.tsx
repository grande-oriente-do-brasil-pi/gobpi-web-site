import Link from "next/link";
import { Calendar, Tag } from "lucide-react";

interface NewsCardProps {
  title: string;
  excerpt: string;
  date: string;
  category: string;
  href: string;
  featured?: boolean;
}

export default function NewsCard({
  title,
  excerpt,
  date,
  category,
  href,
  featured = false,
}: NewsCardProps) {
  return (
    <article
      className={`card group ${
        featured ? "md:col-span-2 md:flex" : ""
      }`}
    >
      {/* Image placeholder */}
      <div
        className={`bg-gradient-to-br from-primary to-primary-light flex items-center justify-center flex-shrink-0 ${
          featured ? "md:w-72 h-48 md:h-auto" : "h-48"
        }`}
      >
        <div className="text-center">
          <span className="text-gold font-serif text-4xl font-bold block">G</span>
          <span className="text-white/60 text-xs mt-1 block">GOB-PI</span>
        </div>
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
          <p className="text-gray-600 text-sm leading-relaxed line-clamp-3">{excerpt}</p>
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
