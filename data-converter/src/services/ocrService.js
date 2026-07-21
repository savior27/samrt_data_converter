import Tesseract from 'tesseract.js';

class OCRService {
  constructor() {
    this.worker = null;
    this.isReady = false;
  }

  /**
   * Initializes the Tesseract worker singleton if not already initialized.
   * @param {function} onProgress - Callback for OCR progress updates.
   */
  async init(onProgress) {
    if (this.worker && this.isReady) {
       // Worker already initialized
       return;
    }
    
    this.worker = await Tesseract.createWorker({
      logger: m => {
        if (m.status === 'recognizing text' && onProgress) {
          onProgress(m.progress * 100, 'Extracting Text...');
        } else if (onProgress) {
          onProgress(0, m.status);
        }
      }
    });

    await this.worker.loadLanguage('eng');
    await this.worker.initialize('eng');
    this.isReady = true;
  }

  /**
   * Compresses and resizes the image for faster OCR processing.
   * @param {File} file - The original image file.
   * @param {number} maxWidth - Maximum width of the resized image.
   * @returns {Promise<string>} - Base64 data URL of the resized image.
   */
  async optimizeImage(file, maxWidth = 1500) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          let width = img.width;
          let height = img.height;

          // Calculate new dimensions keeping aspect ratio
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          
          // Basic image enhancement for OCR (convert to grayscale/high contrast via filters if needed, 
          // but canvas smoothing is generally good enough for Tesseract downscaling)
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, width, height);

          // Use JPEG format with high quality to reduce size but keep text legible
          const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
          resolve(dataUrl);
        };
        img.onerror = reject;
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  /**
   * Processes the image and extracts text.
   * @param {File} file - The image file to process.
   * @param {function} onProgress - Callback for progress updates.
   * @returns {Promise<string>} - The extracted text.
   */
  async extractText(file, onProgress) {
    try {
      if (!this.worker || !this.isReady) {
         if (onProgress) onProgress(0, 'Initializing Tesseract...');
         await this.init(onProgress);
      }

      if (onProgress) onProgress(0, 'Optimizing Image...');
      const optimizedImage = await this.optimizeImage(file);

      if (onProgress) onProgress(0, 'Starting Extraction...');
      const { data: { text } } = await this.worker.recognize(optimizedImage);
      
      if (onProgress) onProgress(100, 'Extraction Complete');
      return text;
    } catch (error) {
      console.error('OCR Error:', error);
      throw error;
    }
  }

  /**
   * Terminates the worker. Call this when the component unmounts or app closes.
   */
  async terminate() {
    if (this.worker) {
      await this.worker.terminate();
      this.worker = null;
      this.isReady = false;
    }
  }
}

// Export as a singleton
const ocrService = new OCRService();
export default ocrService;
