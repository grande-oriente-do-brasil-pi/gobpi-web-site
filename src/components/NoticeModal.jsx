"use client";

import { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";

const STORAGE_KEY = "gobpi_dismissed_notices";

function readDismissedIds() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function dismiss(id) {
  try {
    const dismissed = readDismissedIds();
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([...dismissed, id]),
    );
  } catch {
    // localStorage indisponível (modo privado, quota etc.)
  }
}

export default function NoticeModal({ notices = [] }) {
  const [queue, setQueue] = useState(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const dismissed = readDismissedIds();
    setQueue(notices.filter((n) => !dismissed.includes(n.id)));
  }, [notices]);

  if (!queue || index >= queue.length) return null;

  const current = queue[index];

  function handleOpenChange(open) {
    if (open) return;
    dismiss(current.id);
    setIndex((i) => i + 1);
  }

  return (
    <Dialog.Root open onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50" />
        <Dialog.Content className="fixed z-50 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100%-2rem)] max-w-lg max-h-[85vh] overflow-y-auto bg-white rounded-2xl shadow-2xl p-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <Dialog.Title className="font-serif font-bold text-primary text-xl">
              {current.title}
            </Dialog.Title>
            <Dialog.Close className="text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0">
              <X size={20} />
            </Dialog.Close>
          </div>

          <Dialog.Description asChild>
            <div
              className="prose prose-sm max-w-none prose-headings:font-serif prose-headings:text-primary prose-a:text-gold"
              dangerouslySetInnerHTML={{ __html: current.body }}
            />
          </Dialog.Description>

          {queue.length > 1 && (
            <p className="mt-4 text-xs text-gray-400">
              {index + 1} de {queue.length} avisos
            </p>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
