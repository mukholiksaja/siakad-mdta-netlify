export default async (request) => {
  const headers = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };
  const failure = (error, status, extraHeaders) => new Response(JSON.stringify({ ok: false, error }), {
    status,
    headers: { ...headers, ...extraHeaders }
  });

  if (request.method !== 'POST') {
    return failure('Method tidak diizinkan.', 405, { allow: 'POST' });
  }
  const gasUrl = process.env.GAS_WEB_APP_URL;
  if (!gasUrl) {
    return failure('Backend Google Apps Script belum dikonfigurasi.', 500);
  }
  const signal = AbortSignal.timeout(38000);
  try {
    const body = await request.text();
    const upstream = await fetch(gasUrl, {
      method: 'POST',
      headers: { 'content-type': 'text/plain;charset=utf-8' },
      body,
      redirect: 'follow',
      signal
    });
    const text = await upstream.text();
    let data;
    try { data = JSON.parse(text); }
    catch { return failure(`Respons backend bukan JSON (HTTP ${upstream.status}).`, 502); }
    return new Response(JSON.stringify(data), {
      status: upstream.ok ? 200 : upstream.status,
      headers
    });
  } catch {
    if (signal.aborted) return failure('Waktu tunggu backend habis. Periksa hasil sebelum mengulangi penyimpanan.', 504);
    return failure('Gagal menghubungi backend Google Apps Script.', 502);
  }
};
