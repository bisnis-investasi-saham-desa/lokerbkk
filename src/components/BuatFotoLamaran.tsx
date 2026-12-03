import React, { useState, useRef } from 'react';
import { removeBackground } from '@imgly/background-removal';

const COLORS = [
  { label: 'Merah', hex: '#D32F2F' },
  { label: 'Biru', hex: '#1565C0' },
  { label: 'Putih', hex: '#FFFFFF' },
];
const SIZES = [
  { label: '3×4', w: 300, h: 400 },
  { label: '4×6', w: 400, h: 600 },
];
const loadImg = (src: string) => new Promise<HTMLImageElement>((res, rej) => {
  const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src;
});

export const BuatFotoLamaran: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [result, setResult] = useState('');
  const [color, setColor] = useState(COLORS[0].hex);
  const [size, setSize] = useState(SIZES[0]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const onUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    setErr(''); setResult(''); setFile(f); setPreview(URL.createObjectURL(f));
  };

        const process = async () => {
    if (!file) { setErr('Upload foto dulu.'); return; }
    setBusy(true); setErr('');
    try {
      const src = await loadImg(URL.createObjectURL(file));
      const sc = Math.min(1, 1200 / Math.max(src.width, src.height));
      const rc = document.createElement('canvas');
      rc.width = src.width * sc; rc.height = src.height * sc;
      rc.getContext('2d')!.drawImage(src, 0, 0, rc.width, rc.height);
      const resized: Blob = await new Promise(r => rc.toBlob(b => r(b!), 'image/png'));
      const blob = await removeBackground(resized, { model: 'isnet_fp16', output: { format: 'image/png', quality: 1 } });
      const img = await loadImg(URL.createObjectURL(blob));
      const ac = document.createElement('canvas');
      ac.width = img.width; ac.height = img.height;
      const actx = ac.getContext('2d')!;
      actx.drawImage(img, 0, 0);
      const id = actx.getImageData(0, 0, ac.width, ac.height);
      for (let i = 3; i < id.data.length; i += 4) id.data[i] = id.data[i] > 220 ? 255 : 0;
      actx.putImageData(id, 0, 0);
      const clean = await loadImg(ac.toDataURL('image/png'));
      const c = document.createElement('canvas');
      c.width = size.w * 2; c.height = size.h * 2;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = color; ctx.fillRect(0, 0, c.width, c.height);
      const s = Math.min((c.width * 0.95) / clean.width, (c.height * 0.95) / clean.height);
      ctx.drawImage(clean, (c.width - clean.width * s) / 2, (c.height - clean.height * s) / 2, clean.width * s, clean.height * s);
      setResult(c.toDataURL('image/jpeg', 0.95));
    } catch {
      setErr('Gagal memproses. Coba foto dengan background rata & terang.');
    } finally { setBusy(false); }
  };

  const download = () => {
    if (!result) return;
    const a = document.createElement('a');
    a.href = result; a.download = `foto-selfie-${size.label}.jpg`; a.click();
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold">Buat Foto <span className="text-blue-600">Selfie</span></h1>
        <p className="text-sm text-neutral-700 mt-1">Silahkan foto setengah badan, dengan background rata, lalu upload foto tersebut dan dapatkan hasilnya untuk lamaran kerja Anda.</p>
      </div>

      <div onClick={() => inputRef.current?.click()} className="border-2 border-dashed border-blue-300 rounded-2xl p-8 text-center cursor-pointer hover:bg-sky-50">
        <p className="font-bold">Klik untuk upload foto</p>
        <p className="text-sm text-neutral-500">JPG/PNG, foto setengah badan</p>
        <input ref={inputRef} type="file" accept="image/jpeg,image/png" onChange={onUpload} className="hidden" />
      </div>

      {preview && (
        <div className="grid grid-cols-2 gap-3">
          <div><p className="text-sm font-semibold mb-1">Foto Asli</p><img src={preview} className="w-full rounded-xl border object-contain max-h-72" /></div>
          <div><p className="text-sm font-semibold mb-1">Hasil</p>{result ? <img src={result} className="w-full rounded-xl border object-contain max-h-72" /> : <div className="h-56 rounded-xl border border-dashed flex items-center justify-center text-neutral-400 text-sm">Hasil di sini</div>}</div>
        </div>
      )}

      {preview && (
        <div className="space-y-3">
          <div>
            <p className="text-sm font-semibold mb-1">Warna Background</p>
            <div className="flex gap-2">
              {COLORS.map((c) => (
                <button key={c.label} onClick={() => setColor(c.hex)} className={`px-3 py-2 rounded-xl border-2 text-sm font-semibold flex items-center gap-2 ${color === c.hex ? 'border-blue-600' : 'border-neutral-200'}`}>
                  <span className="w-4 h-4 rounded-full border" style={{ background: c.hex }} />{c.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold mb-1">Ukuran</p>
            <div className="flex gap-2">
              {SIZES.map((s) => (
                <button key={s.label} onClick={() => setSize(s)} className={`px-4 py-2 rounded-xl border-2 text-sm font-semibold ${size.label === s.label ? 'border-blue-600 bg-sky-50' : 'border-neutral-200'}`}>{s.label}</button>
              ))}
            </div>
          </div>
          <button onClick={process} disabled={busy} className="w-full py-3 rounded-xl bg-blue-600 text-white font-bold disabled:bg-blue-300">
            {busy ? 'Memproses... (pertama agak lama)' : 'Proses Foto'}
          </button>
          {result && <button onClick={download} className="w-full py-3 rounded-xl bg-emerald-600 text-white font-bold">Download Foto ({size.label})</button>}
        </div>
      )}

      {err && <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700">{err}</div>}

      <div className="bg-sky-50 border border-sky-200 rounded-xl p-3 text-sm text-neutral-700">
        <b>Tips:</b> foto setengah badan, background rata, cahaya terang. Proses pertama agak lama (unduh model AI), berikutnya cepat.
      </div>
    </div>
  );
};
