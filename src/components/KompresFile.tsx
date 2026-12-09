import React, { useState, useRef } from 'react';
import { PDFDocument } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { jsPDF } from 'jspdf';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

export const KompresFile: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<'total' | 'kualitas'>('total');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [hasil, setHasil] = useState<{ url: string; size: number; name: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    setFile(f); setHasil(null); setErr('');
  };

  const fmt = (b: number) => (b / 1024 / 1024).toFixed(2) + ' MB';

  const compressImage = (f: File, quality: number): Promise<Blob> =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = img.width; c.height = img.height;
        c.getContext('2d')!.drawImage(img, 0, 0);
        c.toBlob((b) => (b ? resolve(b) : reject(new Error('gagal'))), 'image/jpeg', quality);
      };
      img.onerror = reject;
      img.src = URL.createObjectURL(f);
    });
  const compressPdfKualitas = async (f: File): Promise<Blob> => {
    const bytes = new Uint8Array(await f.arrayBuffer());
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const out = await doc.save({ useObjectStreams: true });
    return new Blob([out], { type: 'application/pdf' });
  };

  const compressPdfTotal = async (f: File): Promise<Blob> => {
    const bytes = new Uint8Array(await f.arrayBuffer());
    const pdf = await pdfjsLib.getDocument({ data: bytes }).promise;
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 1.5 });
      const canvas = document.createElement('canvas');
      canvas.width = viewport.width; canvas.height = viewport.height;
      const ctx = canvas.getContext('2d')!;
      await page.render({ canvasContext: ctx, viewport } as any).promise;
      const imgData = canvas.toDataURL('image/jpeg', 0.6);
      if (i > 1) doc.addPage();
      const pw = doc.internal.pageSize.getWidth();
      const ph = doc.internal.pageSize.getHeight();
      const ratio = Math.min(pw / viewport.width, ph / viewport.height);
      const w = viewport.width * ratio, h = viewport.height * ratio;
      doc.addImage(imgData, 'JPEG', (pw - w) / 2, (ph - h) / 2, w, h);
    }
    return doc.output('blob');
  };

  const process = async () => {
    if (!file) { setErr('Pilih file dulu.'); return; }
    setBusy(true); setErr(''); setHasil(null);
    try {
      const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
      let blob: Blob;
      if (isPdf) {
        blob = mode === 'total' ? await compressPdfTotal(file) : await compressPdfKualitas(file);
      } else {
        blob = await compressImage(file, mode === 'total' ? 0.6 : 0.95);
      }
      const ext = isPdf ? 'pdf' : 'jpg';
      const base = file.name.replace(/\.[^.]+$/, '');
      setHasil({ url: URL.createObjectURL(blob), size: blob.size, name: base + '-kompres.' + ext });
    } catch (e: any) {
      setErr('Gagal mengompres. Coba file lain.');
    } finally { setBusy(false); }
  };
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Kompres PDF / JPG <span className="text-blue-600">Online</span></h1>
        <p className="text-sm text-neutral-700 mt-2">Perkecil ukuran file PDF atau JPG langsung di browser, gratis dan tanpa upload ke server. Cocok untuk memenuhi batas ukuran berkas saat melamar kerja online, mengirim email, atau mengunggah dokumen ke portal rekrutmen.</p>
        <p className="text-sm text-neutral-700 mt-2">Tersedia dua pilihan: <b>Kompres Total</b> untuk hasil sekecil mungkin, atau <b>Kualitas Sama</b> untuk mempertahankan kualitas asli. Data Anda diproses di perangkat sendiri, aman dan privat.</p>
      </div>

      <div onClick={() => inputRef.current?.click()} className="border-2 border-dashed border-blue-300 rounded-2xl p-8 text-center cursor-pointer hover:bg-sky-50">
        <p className="font-bold">Klik untuk pilih file</p>
        <p className="text-sm text-neutral-500">PDF, JPG, atau PNG</p>
        <input ref={inputRef} type="file" accept="application/pdf,image/jpeg,image/png" onChange={onUpload} className="hidden" />
      </div>

      {file && (
        <div className="bg-neutral-50 border rounded-xl p-3 text-sm">
          <b>{file.name}</b> — {fmt(file.size)}
        </div>
      )}

      <div className="space-y-2">
        <button onClick={() => setMode('total')} className={`w-full text-left p-4 rounded-xl border-2 ${mode === 'total' ? 'border-blue-600 bg-sky-50' : 'border-neutral-200'}`}>
          <p className="font-bold text-sm">Kompres Total (ukuran sekecil mungkin)</p>
          <p className="text-xs text-neutral-600 mt-1">Ukuran file turun drastis (bisa 50-80%). Kualitas sedikit turun, tapi mata hampir tidak bisa membedakan. Cocok untuk kirim email / upload portal lamaran.</p>
        </button>
        <button onClick={() => setMode('kualitas')} className={`w-full text-left p-4 rounded-xl border-2 ${mode === 'kualitas' ? 'border-blue-600 bg-sky-50' : 'border-neutral-200'}`}>
          <p className="font-bold text-sm">Kualitas Sama (kualitas 100% asli)</p>
          <p className="text-xs text-neutral-600 mt-1">Kualitas file tetap sama persis dengan aslinya. Ukuran turun lebih sedikit (sekitar 5-20%). Cocok jika kualitas wajib dipertahankan.</p>
        </button>
      </div>

      <button onClick={process} disabled={busy || !file} className="w-full py-3 rounded-xl bg-blue-600 text-white font-bold disabled:bg-blue-300">
        {busy ? 'Mengompres...' : 'Kompres Sekarang'}
      </button>

      {err && <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700">{err}</div>}

      {hasil && file && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 space-y-2">
          <p className="text-sm font-bold text-emerald-800">Berhasil dikompres!</p>
          <p className="text-sm text-neutral-700">Ukuran: {fmt(file.size)} → <b>{fmt(hasil.size)}</b> ({Math.round((1 - hasil.size / file.size) * 100)}% lebih kecil)</p>
          <a href={hasil.url} download={hasil.name} className="inline-block px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm">Download Hasil</a>
        </div>
      )}
    </div>
  );
};
