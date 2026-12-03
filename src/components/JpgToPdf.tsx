import React, { useState, useRef } from 'react';
import { jsPDF } from 'jspdf';
import { Upload, X, FileDown, Image as ImageIcon } from 'lucide-react';

const fileToDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const loadImage = (src: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

export const JpgToPdf: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState<'a4' | 'letter'>('a4');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []).filter(
      (f) => f.type === 'image/jpeg' || f.type === 'image/png'
    );
    if (selected.length === 0) return;
    const newPreviews = await Promise.all(selected.map((f) => fileToDataUrl(f)));
    setFiles((prev) => [...prev, ...selected]);
    setPreviews((prev) => [...prev, ...newPreviews]);
    if (inputRef.current) inputRef.current.value = '';
  };

  const removeFile = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
    setPreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  const convert = async () => {
    if (files.length === 0) return;
    setLoading(true);
    try {
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: pageSize });
      for (let i = 0; i < previews.length; i++) {
        const img = await loadImage(previews[i]);
        const pdfW = pdf.internal.pageSize.getWidth();
        const pdfH = pdf.internal.pageSize.getHeight();
        const ratio = Math.min(pdfW / img.width, pdfH / img.height);
        const w = img.width * ratio;
        const h = img.height * ratio;
        const x = (pdfW - w) / 2;
        const y = (pdfH - h) / 2;
        if (i > 0) pdf.addPage();
        pdf.addImage(previews[i], 'JPEG', x, y, w, h);
      }
      pdf.save('lokerbkk-dokumen.pdf');
    } catch (err) {
      alert('Gagal membuat PDF. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full bg-white text-neutral-900 py-10 font-sans">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
        <header className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900">
            JPG ke PDF <span className="text-blue-600">Gratis</span>
          </h1>
          <p className="text-sm sm:text-base text-neutral-700">
            Gabungkan foto/scan dokumen (JPG/PNG) menjadi satu file PDF. Diproses di perangkat Anda — file tidak diunggah ke server.
          </p>
        </header>

        <div
          onClick={() => inputRef.current?.click()}
          className="border-2 border-dashed border-blue-300 rounded-2xl p-8 text-center cursor-pointer hover:border-blue-500 hover:bg-sky-50/50 transition-colors"
        >
          <Upload className="w-10 h-10 text-blue-600 mx-auto mb-2" />
          <p className="font-bold text-neutral-900">Klik untuk pilih gambar</p>
          <p className="text-sm text-neutral-500 mt-1">JPG atau PNG, bisa lebih dari satu</p>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png"
            multiple
            onChange={handleFiles}
            className="hidden"
          />
        </div>

        {previews.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="font-semibold text-neutral-700">{previews.length} gambar dipilih</p>
              <button
                onClick={() => { setFiles([]); setPreviews([]); }}
                className="text-sm text-red-600 hover:underline font-semibold"
              >
                Hapus semua
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {previews.map((src, idx) => (
                <div key={idx} className="relative border border-neutral-200 rounded-xl overflow-hidden group">
                  <img src={src} alt={`gambar ${idx + 1}`} className="w-full h-32 object-cover" />
                  <button
                    onClick={() => removeFile(idx)}
                    className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1 opacity-90 hover:opacity-100"
                    aria-label="Hapus"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                  <span className="absolute bottom-1 left-1 bg-black/60 text-white text-xs px-1.5 py-0.5 rounded">
                    {idx + 1}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {previews.length > 0 && (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <select
              value={pageSize}
              onChange={(e) => setPageSize(e.target.value as 'a4' | 'letter')}
              className="px-4 py-3 rounded-xl border border-neutral-300 font-semibold text-sm cursor-pointer"
            >
              <option value="a4">Ukuran A4</option>
              <option value="letter">Ukuran Letter</option>
            </select>
            <button
              onClick={convert}
              disabled={loading}
              className="flex-1 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold shadow-md flex items-center justify-center gap-2"
            >
              <FileDown className="w-5 h-5" />
              {loading ? 'Memproses...' : `Buat PDF (${previews.length} halaman)`}
            </button>
          </div>
        )}

        <div className="bg-sky-50 border border-sky-200 rounded-xl p-4 text-sm text-neutral-700 flex gap-2">
          <ImageIcon className="w-5 h-5 text-blue-600 shrink-0" />
          <p>Tips: Upload gambar atau foto berkas dengan posisi lurus dan simetris, usahakan foto terang dan berkas terbaca dengan jelas.</p>
        </div>
      </div>
    </div>
  );
};
