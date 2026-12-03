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
      const b64 = await new Promise<string>((res) => {
        const r = new FileReader();
        r.onload = () => res((r.result as string).split(',')[1]);
        r.readAsDataURL(file);
      });
      const bgName = color === '#D32F2F' ? 'red' : color === '#1565C0' ? 'blue' : 'white';
      const prompt = `professional headshot photo of a person, formal business attire, solid ${bgName} background, studio lighting, sharp focus, high quality, realistic`;
      const res = await fetch('https://kemenaker.lokerbkk.com/api/foto', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: b64, prompt, strength: 0.5 })
      });
      const data = await res.json();
      if (data.image) setResult(`data:image/png;base64,${data.image}`);
      else setErr(data.error || 'Gagal memproses.');
    } catch {
      setErr('Gagal memproses.');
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
