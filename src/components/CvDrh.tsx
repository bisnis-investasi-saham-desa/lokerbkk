import React, { useState, useRef } from 'react';
import { jsPDF } from 'jspdf';

const empty = {
  nama: '', ttl: '', jk: '', agama: '', kewarganegaraan: 'Indonesia', status: '',
  alamat: '', telepon: '', email: '',
  pendidikanFormal: '', pendidikanNonFormal: '', kemampuan: '',
  pengalaman: '', prestasi: '', organisasi: '', sertifikasi: ''
};

export const CvDrh: React.FC = () => {
  const [tipe, setTipe] = useState<'fresh' | 'berpengalaman'>('fresh');
  const [f, setF] = useState({ ...empty });
  const [foto, setFoto] = useState('');
  const fotoRef = useRef<HTMLInputElement>(null);

  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));

  const onFoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const r = new FileReader();
    r.onload = () => setFoto(r.result as string);
    r.readAsDataURL(file);
  };
  const downloadPDF = () => {
    const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
    const M = 15; let y = 18;
    pdf.setFontSize(20); pdf.setFont('helvetica', 'bold');
    pdf.text('CURRICULUM VITAE', M, y);
    if (foto) { try { pdf.addImage(foto, 'JPEG', 160, 10, 35, 45); } catch {} }
    y += 12;
    pdf.setFontSize(10); pdf.setFont('helvetica', 'normal');
    const rows: [string, string][] = [
      ['Nama', f.nama], ['Tempat, Tgl Lahir', f.ttl], ['Jenis Kelamin', f.jk],
      ['Agama', f.agama], ['Kewarganegaraan', f.kewarganegaraan], ['Status', f.status],
      ['Alamat', f.alamat], ['Telepon', f.telepon], ['Email', f.email]
    ];
    rows.forEach(([k, v]) => {
      if (!v) return;
      pdf.setFont('helvetica', 'bold'); pdf.text(k, M, y);
      pdf.setFont('helvetica', 'normal');
      const vl = pdf.splitTextToSize(': ' + v, 130);
      pdf.text(vl, M + 40, y);
      y += 6 * vl.length;
    });
    const section = (title: string, content: string) => {
      if (!content) return;
      y += 4;
      if (y > 275) { pdf.addPage(); y = 18; }
      pdf.setFontSize(12); pdf.setFont('helvetica', 'bold');
      pdf.text(title, M, y);
      pdf.line(M, y + 1, 195, y + 1);
      y += 7;
      pdf.setFontSize(10); pdf.setFont('helvetica', 'normal');
      const lines = pdf.splitTextToSize(content, 175);
      lines.forEach((ln: string) => { if (y > 280) { pdf.addPage(); y = 18; } pdf.text(ln, M, y); y += 5; });
    };
    section('PENDIDIKAN FORMAL', f.pendidikanFormal);
    section('PENDIDIKAN NON FORMAL', f.pendidikanNonFormal);
    section('KEMAMPUAN', f.kemampuan);
    section('PENGALAMAN KERJA', f.pengalaman);
    section('PRESTASI', f.prestasi);
    section('ORGANISASI', f.organisasi);
    section('SERTIFIKASI', f.sertifikasi);
    pdf.save('cv-drh.pdf');
  };
  const downloadWord = () => {
    const esc = (s: string) => (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>');
    const fotoHtml = foto ? '<img src="' + foto + '" width="120" style="float:right;margin-left:20px" />' : '';
    const rows: [string, string][] = [
      ['Nama', f.nama], ['Tempat, Tgl Lahir', f.ttl], ['Jenis Kelamin', f.jk],
      ['Agama', f.agama], ['Kewarganegaraan', f.kewarganegaraan], ['Status', f.status],
      ['Alamat', f.alamat], ['Telepon', f.telepon], ['Email', f.email]
    ];
    const dataHtml = rows.filter(([, v]) => v).map(([k, v]) => '<tr><td style="font-weight:bold;width:150px;vertical-align:top">' + k + '</td><td>: ' + esc(v) + '</td></tr>').join('');
    const section = (title: string, content: string) => content ? '<h3 style="border-bottom:1px solid #333;padding-bottom:2px;margin-top:18px">' + title + '</h3><p style="margin:4px 0">' + esc(content) + '</p>' : '';
    const html = '<html><head><meta charset="utf-8"></head><body style="font-family:Arial;font-size:11pt">' +
      fotoHtml +
      '<h1 style="font-size:20pt">CURRICULUM VITAE</h1>' +
      '<table style="border-collapse:collapse">' + dataHtml + '</table>' +
      section('PENDIDIKAN FORMAL', f.pendidikanFormal) +
      section('PENDIDIKAN NON FORMAL', f.pendidikanNonFormal) +
      section('KEMAMPUAN', f.kemampuan) +
      section('PENGALAMAN KERJA', f.pengalaman) +
      section('PRESTASI', f.prestasi) +
      section('ORGANISASI', f.organisasi) +
      section('SERTIFIKASI', f.sertifikasi) +
      '</body></html>';
    const blob = new Blob([html], { type: 'application/msword' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'cv-drh.doc'; a.click();
  };
  const input = (k: string, label: string) => (
    <div>
      <label className="block text-xs font-semibold text-neutral-600 mb-1">{label}</label>
      <input value={(f as any)[k]} onChange={(e) => set(k, e.target.value)} className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-sm" />
    </div>
  );
  const area = (k: string, label: string, ph: string) => (
    <div className="sm:col-span-2">
      <label className="block text-xs font-semibold text-neutral-600 mb-1">{label}</label>
      <textarea value={(f as any)[k]} onChange={(e) => set(k, e.target.value)} placeholder={ph} rows={3} className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-sm" />
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">CV / DRH <span className="text-blue-600">Online</span></h1>
        <p className="text-sm text-neutral-700 mt-2">Buat Curriculum Vitae (CV) atau Daftar Riwayat Hidup (DRH) profesional secara gratis dan otomatis. Isi data diri, pendidikan, kemampuan, dan pengalaman kerja, lalu unduh dalam format PDF atau Word siap kirim.</p>
        <p className="text-sm text-neutral-700 mt-2">Tersedia untuk fresh graduate dan pelamar berpengalaman, lengkap dengan foto. Data diproses di perangkat Anda, aman dan tanpa biaya.</p>
      </div>

      <div className="flex gap-2">
        <button onClick={() => setTipe('fresh')} className={`px-4 py-2 rounded-xl font-bold text-sm border-2 ${tipe === 'fresh' ? 'bg-blue-600 text-white border-blue-600' : 'border-neutral-200 text-neutral-700'}`}>Fresh Graduate</button>
        <button onClick={() => setTipe('berpengalaman')} className={`px-4 py-2 rounded-xl font-bold text-sm border-2 ${tipe === 'berpengalaman' ? 'bg-blue-600 text-white border-blue-600' : 'border-neutral-200 text-neutral-700'}`}>Berpengalaman</button>
      </div>

      <div className="flex items-center gap-3">
        <div onClick={() => fotoRef.current?.click()} className="w-24 h-32 rounded-xl border-2 border-dashed border-blue-300 flex items-center justify-center cursor-pointer overflow-hidden bg-sky-50">
          {foto ? <img src={foto} className="w-full h-full object-cover" /> : <span className="text-xs text-neutral-500 text-center px-1">Upload Foto</span>}
        </div>
        <div>
          <p className="text-sm font-semibold">Foto (opsional)</p>
          <p className="text-xs text-neutral-500">Klik kotak untuk upload. Rasio 3×4.</p>
          <input ref={fotoRef} type="file" accept="image/*" onChange={onFoto} className="hidden" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {input('nama', 'Nama Lengkap')}
        {input('ttl', 'Tempat, Tanggal Lahir')}
        {input('jk', 'Jenis Kelamin')}
        {input('agama', 'Agama')}
        {input('kewarganegaraan', 'Kewarganegaraan')}
        {input('status', 'Status (Belum Kawin/Menikah)')}
        {input('alamat', 'Alamat Sekarang')}
        {input('telepon', 'Telepon / WhatsApp')}
        {input('email', 'Email')}
        {area('pendidikanFormal', 'Pendidikan Formal', 'Contoh: 2018-2021 | SMK Negeri 1 | Teknik Mesin')}
        {area('pendidikanNonFormal', 'Pendidikan Non Formal (opsional)', 'Contoh: 2022 | Kursus Bahasa Inggris')}
        {area('kemampuan', 'Kemampuan', 'Contoh: Microsoft Office, Autocad, Bahasa Inggris aktif')}
        {tipe === 'berpengalaman' && area('pengalaman', 'Pengalaman Kerja', 'Contoh: 2021-2023 | PT Contoh | Operator Produksi')}
        {tipe === 'fresh' && area('organisasi', 'Organisasi (opsional)', 'Contoh: 2019-2020 | Ketua OSIS')}
        {area('prestasi', 'Prestasi (opsional)', 'Contoh: Juara 1 LKS tingkat provinsi 2020')}
        {area('sertifikasi', 'Sertifikasi (opsional)', 'Contoh: Sertifikat K3, TOEFL 550')}
      </div>

      <div className="flex gap-2">
        <button onClick={downloadPDF} className="flex-1 py-3 rounded-xl bg-emerald-600 text-white font-bold">Download PDF</button>
        <button onClick={downloadWord} className="flex-1 py-3 rounded-xl bg-blue-700 text-white font-bold">Download Word</button>
      </div>
    </div>
  );
};
