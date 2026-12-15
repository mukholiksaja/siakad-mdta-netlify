export default async (request) => {
  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ ok: false, error: 'Method tidak diizinkan.' }), { status: 405, headers: { 'content-type': 'application/json; charset=utf-8', 'allow': 'POST' } });
  }
  const gasUrl = process.env.GAS_WEB_APP_URL;
  if (!gasUrl) {
    return new Response(JSON.stringify({ ok: false, error: 'GAS_WEB_APP_URL belum diatur pada Environment Variables Netlify.' }), { status: 500, headers: { 'content-type': 'application/json; charset=utf-8' } });
  }
  try {
    const body = await request.text();
    const upstream = await fetch(gasUrl, {
      method: 'POST',
      headers: { 'content-type': 'text/plain;charset=utf-8' },
      body,
      redirect: 'follow'
    });
    const text = await upstream.text();
    let data;
    try { data = JSON.parse(text); }
    catch { throw new Error(`Respons backend bukan JSON (HTTP ${upstream.status}). Pastikan URL Web App GAS benar dan deployment aktif.`); }
    return new Response(JSON.stringify(data), {
      status: upstream.ok ? 200 : upstream.status,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
    });
  } catch (error) {
    return new Response(JSON.stringify({ ok: false, error: error?.message || 'Gagal menghubungi backend Google Apps Script.' }), {
      status: 502,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
    });
  }
};
