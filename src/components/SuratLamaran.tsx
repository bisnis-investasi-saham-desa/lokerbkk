import React, { useState, useRef } from 'react';
import { jsPDF } from 'jspdf';

const empty = {
  nama: '', ttl: '', alamat: '', telepon: '', email: '',
  posisi: '', perusahaan: '', alamatPerusahaan: '', tanggal: '',
  pendidikan: '', sekolah: '', jurusan: '', tahunLulus: '', ipk: '',
  keahlian: '', softskill: '', prestasi: '', magang: '',
  pengalaman: '', prestasiKerja: '', alasanPindah: ''
};

export const SuratLamaran: React.FC = () => {
  const [tipe, setTipe] = useState<'fresh' | 'berpengalaman'>('fresh');
  const [f, setF] = useState({ ...empty });
  const [hasil, setHasil] = useState('');
  const sigRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);

  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));

  const tglSurat = () => f.tanggal || new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

  const buildSurat = () => {
    const tgl = tglSurat();
    const kepala = tgl + "\n\nKepada Yth.\nHRD " + f.perusahaan + "\n" + f.alamatPerusahaan + "\n\nPerihal: Lamaran Pekerjaan sebagai " + f.posisi + "\n\nDengan hormat,\n\n";
    const dataDiri = "Berdasarkan informasi lowongan pekerjaan yang saya peroleh, saya yang bertanda tangan di bawah ini:\nNama: " + f.nama + "\n" + (f.ttl ? "Tempat/Tanggal Lahir: " + f.ttl + "\n" : "") + "Alamat: " + f.alamat + "\nTelepon: " + f.telepon + "\nEmail: " + f.email + "\n\n";
    let isi = "";
    if (tipe === 'fresh') {
      isi = "Dengan ini saya mengajukan lamaran untuk posisi " + f.posisi + " di " + f.perusahaan + ". Saya merupakan lulusan " + f.pendidikan + " " + f.sekolah + " jurusan " + f.jurusan + " tahun " + f.tahunLulus + (f.ipk ? " dengan IPK " + f.ipk : "") + "." + (f.magang ? " Saya juga memiliki pengalaman magang/PKL sebagai " + f.magang + "." : "") + "\n\n" + (f.keahlian ? "Keahlian yang saya kuasai antara lain: " + f.keahlian + ". " : "") + (f.softskill ? "Saya juga memiliki kemampuan " + f.softskill + ". " : "") + (f.prestasi ? "Selama menempuh pendidikan, saya " + f.prestasi + ". " : "") + "Sebagai fresh graduate, saya memiliki semangat belajar tinggi, mampu bekerja dalam tim, dan siap mengikuti pelatihan serta prosedur perusahaan. Saya yakin dapat berkembang dan memberikan kontribusi terbaik bagi " + f.perusahaan + ".\n\n";
    } else {
      isi = "Dengan ini saya mengajukan lamaran untuk posisi " + f.posisi + " di " + f.perusahaan + ". Saya memiliki pengalaman kerja sebagai " + f.pengalaman + "." + (f.keahlian ? " Keahlian utama saya meliputi " + f.keahlian + "." : "") + (f.prestasiKerja ? " Selama bekerja, saya " + f.prestasiKerja + "." : "") + "\n\n" + (f.alasanPindah ? f.alasanPindah + " " : "") + "Dengan pengalaman dan kemampuan yang saya miliki, saya yakin dapat langsung berkontribusi dan membantu mencapai target " + f.perusahaan + " secara efektif dan efisien.\n\n";
    }
    const penutup = "Demikian surat lamaran ini saya buat dengan sebenar-benarnya. Besar harapan saya untuk dapat bergabung. Atas perhatian Bapak/Ibu, saya ucapkan terima kasih.\n\nHormat saya,\n\n" + f.nama;
    return kepala + dataDiri + isi + penutup;
  };
  const startDraw = (e: any) => {
    drawing.current = true;
    const c = sigRef.current!; const ctx = c.getContext('2d')!;
    const r = c.getBoundingClientRect();
    const x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
    const y = (e.touches ? e.touches[0].clientY : e.clientY) - r.top;
    ctx.beginPath(); ctx.moveTo(x, y);
  };
  const moveDraw = (e: any) => {
    if (!drawing.current) return;
    e.preventDefault();
    const c = sigRef.current!; const ctx = c.getContext('2d')!;
    const r = c.getBoundingClientRect();
    const x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
    const y = (e.touches ? e.touches[0].clientY : e.clientY) - r.top;
    ctx.lineTo(x, y); ctx.stroke();
  };
  const endDraw = () => { drawing.current = false; };
  const clearSig = () => {
    const c = sigRef.current!; c.getContext('2d')!.clearRect(0, 0, c.width, c.height);
  };
  const generate = () => setHasil(buildSurat());

    const downloadPDF = () => {
    const text = hasil || buildSurat();
    const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
    const margin = 20; const maxW = 170; let y = 20;
    pdf.setFontSize(11);
    const lines = pdf.splitTextToSize(text, maxW);
    lines.forEach((ln: string) => {
      if (y > 270) { pdf.addPage(); y = 20; }
      pdf.text(ln, margin, y); y += 6;
      if (ln.trim() === 'Hormat saya,') {
        const sig = sigRef.current;
        if (sig) {
          const data = sig.toDataURL('image/png');
          if (data.length > 100) {
            y += 2;
            pdf.addImage(data, 'PNG', margin, y, 50, 20);
            y += 24;
          }
        }
      }
    });
    pdf.save('surat-lamaran.pdf');
  };

  const downloadWord = () => {
    const text = hasil || buildSurat();
    const sig = sigRef.current ? sigRef.current.toDataURL('image/png') : '';
    const sigHtml = sig && sig.length > 100 ? '<br><img src="' + sig + '" width="150" /><br>' : '';
    const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const idx = text.indexOf('Hormat saya,');
    let body: string;
    if (idx >= 0) {
      const before = esc(text.slice(0, idx + 'Hormat saya,'.length));
      const after = esc(text.slice(idx + 'Hormat saya,'.length));
      body = before + sigHtml + after;
    } else {
      body = esc(text) + sigHtml;
    }
    const html = '<html><head><meta charset="utf-8"></head><body style="font-family:Arial;font-size:12pt;white-space:pre-wrap">' + body + '</body></html>';
    const blob = new Blob([html], { type: 'application/msword' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'surat-lamaran.doc'; a.click();
  };

  const input = (k: string, label: string, ph = '') => (
    <div>
      <label className="block text-xs font-semibold text-neutral-600 mb-1">{label}</label>
      <input value={(f as any)[k]} onChange={(e) => set(k, e.target.value)} placeholder={ph} className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-sm" />
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Surat Lamaran Kerja <span className="text-blue-600">Generator</span></h1>
        <p className="text-sm text-neutral-700 mt-2">Buat surat lamaran kerja profesional secara gratis dan otomatis. Cukup isi data diri, posisi yang dilamar, dan perusahaan tujuan, lalu klik generate untuk menghasilkan surat lamaran siap kirim.</p>
        <p className="text-sm text-neutral-700 mt-2">Tersedia dua jenis: surat lamaran untuk fresh graduate (lulusan baru) dan untuk pelamar berpengalaman. Hasil bisa diunduh dalam format PDF atau Word, lengkap dengan tanda tangan Anda sendiri.</p>
      </div>

      <div className="flex gap-2">
        <button onClick={() => setTipe('fresh')} className={`px-4 py-2 rounded-xl font-bold text-sm border-2 ${tipe === 'fresh' ? 'bg-blue-600 text-white border-blue-600' : 'border-neutral-200 text-neutral-700'}`}>Fresh Graduate</button>
        <button onClick={() => setTipe('berpengalaman')} className={`px-4 py-2 rounded-xl font-bold text-sm border-2 ${tipe === 'berpengalaman' ? 'bg-blue-600 text-white border-blue-600' : 'border-neutral-200 text-neutral-700'}`}>Berpengalaman</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {input('nama', 'Nama Lengkap')}
        {input('ttl', 'Tempat, Tanggal Lahir')}
        {input('alamat', 'Alamat')}
        {input('telepon', 'No. HP / WhatsApp')}
        {input('email', 'Email')}
        {input('posisi', 'Posisi yang Dilamar')}
        {input('perusahaan', 'Nama Perusahaan')}
        {input('alamatPerusahaan', 'Alamat Perusahaan')}
        {input('tanggal', 'Tanggal Surat')}
        {input('pendidikan', 'Pendidikan (SMA/SMK/D3/S1)')}
        {input('sekolah', 'Nama Sekolah/Kampus')}
        {input('jurusan', 'Jurusan')}
        {input('tahunLulus', 'Tahun Lulus')}
        {input('ipk', 'IPK (opsional)')}
        {tipe === 'fresh' && input('magang', 'Pengalaman Magang/PKL (opsional)')}
        {input('keahlian', 'Keahlian')}
        {tipe === 'fresh' && input('softskill', 'Soft Skill')}
        {tipe === 'fresh' && input('prestasi', 'Prestasi/Organisasi (opsional)')}
        {tipe === 'berpengalaman' && input('pengalaman', 'Pengalaman Kerja (jabatan, perusahaan, tahun)')}
        {tipe === 'berpengalaman' && input('prestasiKerja', 'Prestasi Kerja (opsional)')}
        {tipe === 'berpengalaman' && input('alasanPindah', 'Alasan Melamar (opsional)')}
      </div>

      <div>
        <p className="text-sm font-semibold mb-1">Tanda Tangan (gambar di kotak)</p>
        <canvas ref={sigRef} width={400} height={150} onMouseDown={startDraw} onMouseMove={moveDraw} onMouseUp={endDraw} onMouseLeave={endDraw} onTouchStart={startDraw} onTouchMove={moveDraw} onTouchEnd={endDraw} className="border-2 border-dashed border-neutral-300 rounded-xl w-full touch-none bg-white" />
        <button onClick={clearSig} className="text-sm text-red-600 mt-1">Hapus tanda tangan</button>
      </div>

      <button onClick={generate} className="w-full py-3 rounded-xl bg-blue-600 text-white font-bold">Generate Surat</button>

      {hasil && (
        <div className="space-y-3">
          <pre className="whitespace-pre-wrap bg-neutral-50 border rounded-xl p-4 text-sm">{hasil}</pre>
          <div className="flex gap-2">
            <button onClick={downloadPDF} className="flex-1 py-3 rounded-xl bg-emerald-600 text-white font-bold">Download PDF</button>
            <button onClick={downloadWord} className="flex-1 py-3 rounded-xl bg-blue-700 text-white font-bold">Download Word</button>
          </div>
        </div>
      )}
    </div>
  );
};
          
