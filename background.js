importScripts('./download.queue.js');

chrome.runtime.onMessage.addListener(async ( request, sender, sendResponse ) => {
  if (request.event === 'download-images') {
    const downloadQueue = new DownloadQueue();
    downloadQueue.add(request.data);
    await downloadQueue.run();
  }
  
  if (request.event === 'export-csv') {
    saveAsCSV(request.data);
  }

  return true;
});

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

const saveAsCSV = async (data, filename = 'export.csv') => {
  const csvContent = toCSV(data);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = await blobToDataUrl(blob);

  chrome.downloads.download({
    url: url,
    filename: filename,
    saveAs: true,
  }, () => {
    URL.revokeObjectURL(url);
  });
}

const blobToDataUrl = (blob) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onloadend = () => resolve(reader.result);
  reader.onerror = reject;
  reader.readAsDataURL(blob);
});

const toCSV = data => {
  const headers = Object.keys(data[0]).join(',');
  const rows = data.map(item => Object.values(item).join(','));
  return [headers, ...rows].join('\n');
}