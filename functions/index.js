// Pratinjau link WhatsApp per mempelai (Cloudflare Pages Functions)
const SUPABASE = 'https://fzucnvolbnjwoaxnpxuy.supabase.co';
const KUNCI = 'sb_publishable_-7MRNAWpVM_yqCL_yxyjag_6leRdhL5'; // publishable key, sama dengan yang di index.html

export async function onRequest({ request, next }) {
  const halaman = await next();
  const url = new URL(request.url);
  const slug = url.searchParams.get('w');
  if (!slug || url.searchParams.has('pratinjau')) return halaman;
  try {
    const r = await fetch(SUPABASE + '/rest/v1/rpc/undangan_slug', {
      method: 'POST',
      headers: { apikey: KUNCI, 'Content-Type': 'application/json' },
      body: JSON.stringify({ s: slug })
    });
    const u = r.ok && (await r.json())[0];
    if (!u) return halaman;
    const aman = t => String(t).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
    const judul = 'The Wedding of ' + u.pria + ' & ' + u.wanita;
    const tanggal = new Date(u.waktu).toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const meta = { 'og:type': 'website', 'og:url': request.url, 'og:title': judul, 'og:description': tanggal + '. Ketuk untuk membuka undangan.' };
    if (u.foto) meta['og:image'] = 'https://wsrv.nl/?w=600&h=600&fit=cover&a=top&output=jpg&q=75&url=' + encodeURIComponent(u.foto);
    return new HTMLRewriter()
      .on('title', { element: e => { e.setInnerContent(judul); } })
      .on('head', { element: e => { e.append(Object.entries(meta).map(([k, v]) => '<meta property="' + k + '" content="' + aman(v) + '">').join(''), { html: true }); } })
      .transform(halaman);
  } catch {
    return halaman;
  }
}
