"use client";

import { useEffect } from "react";
import { registerNewsViewAction } from "@/app/actions/news";

export default function NewsViewBeacon({ newsId }) {
  useEffect(() => {
    if (!newsId) return;

    const key = `news_view_${newsId}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // sessionStorage indisponível (ex.: modo privado) — conta sem dedup
    }

    registerNewsViewAction(newsId);
  }, [newsId]);

  return null;
}
