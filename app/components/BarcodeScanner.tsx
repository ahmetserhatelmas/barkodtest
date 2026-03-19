"use client";

import { BrowserMultiFormatReader } from "@zxing/browser";
import { NotFoundException } from "@zxing/library";
import { useCallback, useEffect, useRef, useState } from "react";

type BarcodeScannerProps = {
  onScan: (text: string) => void;
};

export function BarcodeScanner({ onScan }: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsRef = useRef<{ stop: () => void } | null>(null);
  const lastTextRef = useRef("");
  const lastTimeRef = useRef(0);
  const [active, setActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stop = useCallback(() => {
    controlsRef.current?.stop();
    controlsRef.current = null;
    setActive(false);
  }, []);

  const start = useCallback(async () => {
    setError(null);
    const video = videoRef.current;
    if (!video) return;

    try {
      const reader = new BrowserMultiFormatReader();
      const controls = await reader.decodeFromVideoDevice(
        undefined,
        video,
        (result, err) => {
          if (err && !(err instanceof NotFoundException)) {
            return;
          }
          if (!result) return;

          const text = result.getText();
          const now = Date.now();
          if (text === lastTextRef.current && now - lastTimeRef.current < 2000) {
            return;
          }
          lastTextRef.current = text;
          lastTimeRef.current = now;
          onScan(text);
          if (typeof navigator !== "undefined" && navigator.vibrate) {
            navigator.vibrate(80);
          }
        }
      );
      controlsRef.current = controls;
      setActive(true);
    } catch (e) {
      const message =
        e instanceof Error
          ? e.message
          : "Kamera açılamadı. Tarayıcı iznini kontrol edin.";
      setError(message);
    }
  }, [onScan]);

  useEffect(() => {
    return () => {
      controlsRef.current?.stop();
    };
  }, []);

  return (
    <div className="flex w-full flex-col gap-3">
      <video
        ref={videoRef}
        className="aspect-video w-full rounded-xl bg-zinc-900 object-cover"
        muted
        playsInline
        autoPlay
      />
      {error ? (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      ) : null}
      {!active ? (
        <button
          type="button"
          onClick={start}
          className="rounded-xl bg-emerald-600 px-4 py-3 text-base font-medium text-white transition hover:bg-emerald-700 active:scale-[0.99]"
        >
          Kamerayı başlat
        </button>
      ) : (
        <button
          type="button"
          onClick={stop}
          className="rounded-xl border border-zinc-300 bg-zinc-100 px-4 py-3 text-base font-medium text-zinc-900 transition hover:bg-zinc-200 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
        >
          Kamerayı durdur
        </button>
      )}
      <p className="text-xs text-zinc-500 dark:text-zinc-400">
        Barkodu kameranın önünde tutun. Telefonda genelde arka kamera kullanılır.
      </p>
    </div>
  );
}
