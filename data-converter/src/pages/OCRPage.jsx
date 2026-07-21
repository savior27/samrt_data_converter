import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { UploadCloud, Image as ImageIcon, ScanText, ArrowRight } from 'lucide-react';
import ocrService from '../services/ocrService';
import { parseUnstructuredText } from '../utils/parser';
import { useAppContext } from '../context/AppContext';

const OCRPage = () => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('');
  const [extractedText, setExtractedText] = useState('');
  
  const { addMultipleRecords } = useAppContext();

  useEffect(() => {
    return () => {};
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedImage(file);
      setImagePreview(URL.createObjectURL(file));
      setExtractedText('');
    }
  };

  const handleProgress = (percent, status) => {
    setProgress(percent);
    setStatusText(status);
  };

  const handleExtract = async () => {
    if (!selectedImage) return;
    
    setIsProcessing(true);
    setProgress(0);
    setStatusText('Preparing...');
    setExtractedText('');

    try {
      const text = await ocrService.extractText(selectedImage, handleProgress);
      if (text) {
        setExtractedText(text);
        toast.success('OCR Complete!');
      }
    } catch (err) {
      toast.error('Failed to extract text from image.');
      setStatusText('Failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleParse = () => {
    if (!extractedText) return;
    
    const records = parseUnstructuredText(extractedText);
    if (records.length > 0) {
      const day = new Date().toLocaleDateString('en-US', { weekday: 'long' });
      addMultipleRecords(records, `${day} OCR data`);
      toast.success(`Successfully parsed ${records.length} records from image text.`);
    } else {
      toast.error('Could not identify structured data in the extracted text.');
    }
  };

  return (
    <div className="animate-in fade-in duration-500 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Optical Character Recognition</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Extract text from scanned forms, receipts, and screenshots (Optimized Pipeline).</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="card p-6 flex flex-col">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">1. Select Image</h3>
          
          {!imagePreview ? (
            <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-10 flex flex-col items-center justify-center flex-grow hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
              <input 
                type="file" 
                id="ocr-upload" 
                className="hidden" 
                accept="image/*"
                onChange={handleImageChange}
              />
              <label htmlFor="ocr-upload" className="cursor-pointer flex flex-col items-center">
                <ImageIcon className="w-16 h-16 text-gray-400 mb-4" />
                <span className="btn-secondary">Browse Image</span>
                <p className="text-sm text-gray-500 mt-4">JPG, PNG, JPEG</p>
              </label>
            </div>
          ) : (
            <div className="flex flex-col flex-grow">
              <div className="relative rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-900 flex-grow min-h-[300px] flex items-center justify-center">
                <img src={imagePreview} alt="Preview" className="max-h-[400px] object-contain" />
              </div>
              <div className="mt-4 flex space-x-3">
                <button 
                  className="btn-secondary flex-1"
                  onClick={() => { setSelectedImage(null); setImagePreview(null); }}
                  disabled={isProcessing}
                >
                  Change Image
                </button>
                <button 
                  className="btn-primary flex-1 flex items-center justify-center"
                  onClick={handleExtract}
                  disabled={isProcessing}
                >
                  {isProcessing ? 'Processing...' : <><ScanText size={18} className="mr-2" /> Start Fast OCR</>}
                </button>
              </div>
            </div>
          )}

          {isProcessing && (
            <div className="mt-6">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600 dark:text-gray-300">{statusText}</span>
                <span className="font-medium text-primary-600 dark:text-primary-400">{Math.round(progress)}%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                <div 
                  className="bg-primary-600 h-2.5 rounded-full transition-all duration-300" 
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>
          )}
        </div>

        <div className="card p-6 flex flex-col">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">2. Extracted Text</h3>
          
          <textarea
            className="input-field flex-grow resize-none min-h-[300px] font-mono text-sm mb-4"
            placeholder="Extracted text will appear here..."
            value={extractedText}
            readOnly
          ></textarea>
          
          <button 
            onClick={handleParse}
            disabled={!extractedText || isProcessing}
            className="btn-primary w-full flex items-center justify-center"
          >
            Smart Parse Data <ArrowRight size={18} className="ml-2" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default OCRPage;
