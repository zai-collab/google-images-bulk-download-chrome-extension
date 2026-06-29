class DownloadQueue {
  constructor() {
    this.queue = [];
    this.isRunning = false;
  }

  add(items) {
    this.queue.push(...items);
  }

  async run() {
    this.isRunning = true;

    while (this.queue.length > 0) {
      const item = this.queue.shift();
      await this.download(item);
      await this.delay(1000);
    }

    this.isRunning = false;
  }

  download(item) {
    return new Promise((resolve, reject) => {
      chrome.downloads.download({
        url: item.url,
        filename: item.filename,
        saveAs: false,
      }, (downloadId) => {
        if (chrome.runtime.lastError) {
          console.error('Download failed:', chrome.runtime.lastError);
          resolve();
          return;
        }
        
        chrome.downloads.onChanged.addListener(function listener(delta) {
          if (delta.id !== downloadId) return;

          if (delta.state?.current === 'complete') {
            chrome.downloads.onChanged.removeListener(listener);
            resolve();
          } else if (delta.state?.current === 'interrupted') {
            chrome.downloads.onChanged.removeListener(listener);
            console.warn('Download interrupted:', downloadId);
            resolve();
          }
        });
      });
    });
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}