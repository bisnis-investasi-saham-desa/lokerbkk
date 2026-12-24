export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const ua = request.headers.get("user-agent") || "";
    const isBot = /googlebot|bingbot|slurp|duckduckbot|mediapartners-google|adsbot-google/i.test(ua);
    const API = "https://kemenaker.lokerbkk.com";

    if (isBot && (url.pathname === "/" || url.pathname === "")) {
      try {
        const res = await fetch(API + "/api/lowongan");
        const data = await res.json();
        const jobs = (data.lowongan || []).slice(0, 30);
        const listHtml = jobs.map(j => `<article><h2><a href="https://www.lokerbkk.com/lowongan/${j.id}">${j.judul}</a></h2><p>${j.perusahaan} — ${j.kota}</p></article>`).join("");
        const html = `<!doctype html><html lang="id"><head><meta charset="UTF-8">
<title>LokerBKK.com - Lowongan Kerja via BKK Sekolah Seluruh Indonesia</title>
<meta name="description" content="Pusat informasi lowongan kerja via BKK sekolah seluruh Indonesia untuk lulusan SMK/SMA. Lowongan terbaru dari industri manufaktur, otomotif, dan logistik.">
<link rel="canonical" href="https://www.lokerbkk.com/">
</head><body>
<h1>Lowongan Kerja via BKK Sekolah Seluruh Indonesia</h1>
<p>LokerBKK.com adalah portal informasi lowongan kerja resmi via Bursa Kerja Khusus (BKK) sekolah untuk lulusan SMK/SMA di seluruh Indonesia. Kami menyajikan lowongan terbaru dari industri manufaktur, otomotif, dan logistik di berbagai kota seperti Bekasi, Cikarang, Karawang, Jakarta, Tangerang, dan lainnya.</p>
<p>Setiap lowongan diperbarui secara berkala dan dapat dilamar langsung melalui perusahaan terkait. Tersedia juga alat bantu lamaran kerja: generator surat lamaran, pembuat CV/DRH, konversi JPG ke PDF, dan kompres file online.</p>
<h2>Lowongan Terbaru</h2>
${listHtml}
</body></html>`;
        return new Response(html, { headers: { "content-type": "text/html;charset=UTF-8" } });
      } catch (e) {}
    }

    if (isBot && (url.pathname === "/lowongan" || url.pathname === "/lowongan-kerja-di-bkk")) {
      const jenis = (url.searchParams.get("keywords") || "").toLowerCase();
      const kota = (url.searchParams.get("location") || "").toLowerCase();
      try {
        const q = new URLSearchParams();
        if (kota) q.set("kota", kota);
        if (jenis) q.set("jenis", jenis);
        const res = await fetch(API + "/api/lowongan?" + q.toString());
        const data = await res.json();
        const jobs = data.lowongan || [];
        const J = jenis ? jenis.charAt(0).toUpperCase()+jenis.slice(1) : "Kerja";
        const K = kota ? "di "+kota.charAt(0).toUpperCase()+kota.slice(1) : "Seluruh Indonesia";
        const judul = `Lowongan ${J} ${K} Terbaru | LOKERBKK.COM`;
        const h1 = `Lowongan ${J} ${K}`;
        const listHtml = jobs.slice(0, 50).map(j => `<article><h2><a href="https://www.lokerbkk.com/lowongan/${j.id}">${j.judul}</a></h2><p>${j.perusahaan} — ${j.kota}</p><p>${j.gaji || ""}</p></article>`).join("");
        const html = `<!doctype html><html lang="id"><head><meta charset="UTF-8">
<title>${judul}</title>
<meta name="description" content="Daftar lowongan ${jenis||"kerja"} ${kota?"di "+kota:""} terbaru via BKK sekolah resmi. ${jobs.length} lowongan tersedia, update setiap 3 hari.">
<link rel="canonical" href="https://www.lokerbkk.com/lowongan?keywords=${encodeURIComponent(jenis)}&location=${encodeURIComponent(kota)}">
</head><body><h1>${h1}</h1>
<p>Temukan lowongan ${jenis||"kerja"} terbaru ${kota?"di "+kota:""} melalui BKK sekolah resmi. Saat ini tersedia ${jobs.length} lowongan.</p>
${listHtml}</body></html>`;
        return new Response(html, { headers: { "content-type": "text/html;charset=UTF-8" } });
      } catch (e) {}
    }

    return env.ASSETS.fetch(request);
  }
};
