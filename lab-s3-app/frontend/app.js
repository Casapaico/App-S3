const API = '';  // mismo origen, backend sirve el frontend
const MAX_SIZE_MB = 5;
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

document.getElementById('uploadBtn').addEventListener('click', async () => {
  const file = document.getElementById('file').files[0];
  const status = document.getElementById('status');

  if (!file) return alert('Selecciona un archivo');
  if (!ALLOWED.includes(file.type)) return alert('Tipo no permitido. Solo JPG, PNG, WEBP');
  if (file.size > MAX_SIZE_MB * 1024 * 1024) return alert('Archivo demasiado grande (máx 5MB)');

  status.textContent = 'Solicitando URL...';

  // 1) Pedir presigned URL al backend
  const res = await fetch(`${API}/api/upload-url`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ filename: file.name, contentType: file.type, sizeBytes: file.size })
  });
  const { uploadUrl, error } = await res.json();
  if (error) return alert(error);

  status.textContent = 'Subiendo a S3...';

  // 2) PUT directo a S3
  await fetch(uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': file.type },
    body: file
  });

  status.textContent = '✅ Subida completa';
  loadGallery();
});

async function loadGallery() {
  const res = await fetch(`${API}/api/images`);
  const items = await res.json();
  document.getElementById('gallery').innerHTML = items.map(i =>
    `<div class="card">
      <img src="${i.url}" alt="imagen">
      <button onclick="del('${i.key}')">🗑️ Eliminar</button>
    </div>`
  ).join('');
}

async function del(key) {
  if (!confirm('¿Eliminar esta imagen?')) return;
  await fetch(`${API}/api/images/${encodeURIComponent(key)}`, { method: 'DELETE' });
  loadGallery();
}

loadGallery();
