import React, { useState } from 'react';
import toast from 'react-hot-toast';
import FileUploader from '../components/ui/FileUploader';
import { parseUnstructuredText } from '../utils/parser';
import { useAppContext } from '../context/AppContext';

const UploadPage = () => {
  const [textInput, setTextInput] = useState('');
  const { addMultipleRecords, addFile } = useAppContext();

  const handleFilesAccepted = async (files) => {
    for (const fileObj of files) {
      addFile(fileObj);
      const file = fileObj.file;
      
      if (file.type.startsWith('text/') || file.type === 'application/json' || file.name.endsWith('.csv')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const content = e.target.result;
          const datasetName = file.name;
          
          if (file.type === 'application/json' || file.name.endsWith('.json')) {
            try {
              const parsed = JSON.parse(content);
              const dataArray = Array.isArray(parsed) ? parsed : [parsed];
              addMultipleRecords(dataArray, datasetName);
              toast.success(`Successfully parsed ${dataArray.length} records from JSON`);
            } catch (err) {
              toast.error('Invalid JSON file');
            }
          } else {
             const extractedRecords = parseUnstructuredText(content);
             if (extractedRecords.length > 0) {
                addMultipleRecords(extractedRecords, datasetName);
                toast.success(`Extracted ${extractedRecords.length} records from ${file.name}`);
             } else {
                toast.error(`No structured data found in ${file.name}`);
             }
          }
        };
        reader.readAsText(file);
      } else if (file.type.startsWith('image/')) {
        toast.error(`${file.name} is an image. Please use the OCR page to extract text from images.`);
      }
    }
  };

  const handleParseText = () => {
    if (!textInput.trim()) {
      toast.error('Please enter some text to parse');
      return;
    }
    
    const extractedRecords = parseUnstructuredText(textInput);
    if (extractedRecords.length > 0) {
      const day = new Date().toLocaleDateString('en-US', { weekday: 'long' });
      addMultipleRecords(extractedRecords, `${day} data`);
      toast.success(`Successfully extracted ${extractedRecords.length} records`);
      setTextInput(''); // Clear input on success
    } else {
      toast.error('Could not identify any structured data. Try checking the format.');
    }
  };

  return (
    <div className="animate-in fade-in duration-500 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Upload Data</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Upload files or paste raw text to extract structured data.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="card p-6 flex flex-col">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">File Upload</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
            Supported formats: TXT, CSV, JSON. For images (PNG, JPG), please use the OCR tool.
          </p>
          <div className="flex-grow">
            <FileUploader 
              onFilesAccepted={handleFilesAccepted} 
              accept=".txt,.csv,.json,text/plain,application/json" 
            />
          </div>
        </div>

        <div className="card p-6 flex flex-col">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Manual Text Entry</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
            Paste messy text, emails, or unstructured notes. The Smart Parser will find entities.
          </p>
          <textarea
            className="input-field flex-grow resize-none min-h-[300px] mb-4 font-mono text-sm"
            placeholder="Paste raw data here...&#10;&#10;Example:&#10;Employee Name: John Smith&#10;Age: 35&#10;Department: Finance&#10;Salary: 6500"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
          ></textarea>
          <button 
            onClick={handleParseText}
            className="btn-primary w-full"
          >
            Extract Data
          </button>
        </div>
      </div>
    </div>
  );
};

export default UploadPage;
