"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";

const BarcodeScanner = dynamic(
  () =>
    import("@/app/components/BarcodeScanner").then((m) => m.BarcodeScanner),
  {
    ssr: false,
    loading: () => (
      <div className="flex aspect-video w-full items-center justify-center rounded-xl bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
        Kamera yükleniyor…
      </div>
    ),
  }
);

export function ScannerApp() {
  const [code, setCode] = useState("");

  const handleScan = useCallback((text: string) => {
    setCode(text);
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-10">
      <header className="text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Barkod okuma
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Kamerayı açıp barkodu okutun; sonuç aşağıdaki kutuya yazılır.
        </p>
      </header>

      <label className="flex flex-col gap-2">
        <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Okunan barkod
        </span>
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Buraya yazılacak veya elle girebilirsiniz"
          className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 font-mono text-base text-zinc-900 outline-none ring-emerald-500/40 placeholder:text-zinc-400 focus:border-emerald-500 focus:ring-4 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-50 dark:placeholder:text-zinc-500"
          autoComplete="off"
          spellCheck={false}
        />
      </label>

      <BarcodeScanner onScan={handleScan} />
    </div>
  );
}
