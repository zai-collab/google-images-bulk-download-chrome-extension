chrome.runtime.onMessage.addListener(msg => {
  if (msg.event === 'run') {
    downloadImages();
  }
});

const allowedExts = new Set(['jpg', 'png', 'gif', 'webp', 'svg', 'tiff', 'bmp', 'ico']);

const CONTENT_TYPE_MAP = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'image/svg+xml': 'svg',
  'image/tiff': 'tiff',
  'image/bmp': 'bmp',
  'image/x-icon': 'ico',
}

const normalizeFilename = (filename) => {
  return filename.replace(/[^a-zA-Z0-9]/g, '_');
}

const extensionFromBase64 = (base64) => {
  const mimeType = base64.split(';')[0].split(':')[1];
  return CONTENT_TYPE_MAP[mimeType] || '.png';
}

const extensionFromUrl = (url) => {
  const ext = url.split('.').pop();
  return allowedExts.has(ext) ? ext : '.jpg';
}

const downloadImages = async () => {
  const content = document.querySelector('#center_col');

  const images = content.querySelectorAll('img[id^="dimg_"]');

  const data = Array.from(images).map((image, index) => {
    const src = image.getAttribute('src');
    const alt = image.getAttribute('alt');
    const name = normalizeFilename(alt || `img_${index++}`);

    if (!src) return;

    const ext = src.startsWith('data:') ? extensionFromBase64(src) : extensionFromUrl(src);
    const filename = `${name}.${ext}`;

    return {
      filename: filename,
      url: src,
    };
  });

  await chrome.runtime.sendMessage({ event: 'download-images', data: data });

  chrome.runtime.sendMessage({ event: 'export-csv', data: data });
}
