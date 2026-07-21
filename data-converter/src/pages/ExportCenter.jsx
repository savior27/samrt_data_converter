import React, { useState } from 'react';
import { Download, FileSpreadsheet, FileText, FileJson, Printer, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppContext } from '../context/AppContext';
import { exportToExcel, exportToCSV, exportToJSON, exportToPDF, printData } from '../services/exportService';
import DatasetActionModal from '../components/ui/DatasetActionModal';

const ExportCenter = () => {
  const { datasets, columns, datasetViewMode } = useAppContext();
  const [filename, setFilename] = useState('smart_data_export');

  const activeDatasets = datasets.filter(ds => ds.status !== 'archived');
  const { mode, selectedIds } = datasetViewMode;

  const executeExport = (type, dataToExport, colsToExport, fname) => {
    const cleanData = dataToExport.map(r => {
      const exportObj = { ID: r._auto_id };
      colsToExport.forEach(c => {
        // Use unique suffix if user has a column named "ID" to prevent collision with auto columns
        const isReserved = c.name.toUpperCase() === 'ID';
        const colKey = isReserved ? `${c.name} (Data)` : c.name;
        // Ensure valid falsy values like 0 are not stripped
        exportObj[colKey] = r[c.id] !== undefined && r[c.id] !== null ? r[c.id] : '';
      });
      return exportObj;
    });

    const exportCols = [
      { id: 'ID', name: 'ID' },
      ...colsToExport.map(c => {
        const isReserved = c.name.toUpperCase() === 'ID';
        const colKey = isReserved ? `${c.name} (Data)` : c.name;
        return { id: colKey, name: colKey };
      })
    ];

    switch (type) {
      case 'excel':
        exportToExcel(cleanData, exportCols, fname);
        break;
      case 'csv':
        exportToCSV(cleanData, exportCols, fname);
        break;
      case 'json':
        exportToJSON(cleanData, fname);
        break;
      case 'pdf':
        exportToPDF(cleanData, exportCols, fname);
        break;
      case 'print':
        printData(cleanData, exportCols);
        return;
    }
    if (type !== 'print') {
       toast.success(`Successfully exported ${fname} as ${type.toUpperCase()}`);
    }
  };

  const handleExport = (type) => {
    if (activeDatasets.length === 0) {
      toast.error('No active data to export. Please extract some records first.');
      return;
    }
    
    if (mode === 'pending' && activeDatasets.length > 1) {
       toast.error('Please select an export mode in the prompt.');
       return;
    }

    try {
      if (mode === 'separate') {
        const setsToExport = activeDatasets.filter(ds => selectedIds.includes(ds.id));
        setsToExport.forEach(ds => {
          const dsRecords = ds.records.map((r, i) => ({ ...r, _auto_id: i + 1 }));
          if (dsRecords.length > 0) {
            executeExport(type, dsRecords, ds.columns || columns, `${ds.name.replace(/\s+/g, '_')}`);
          }
        });
      } else if (mode === 'latest') {
        const latestDs = activeDatasets[activeDatasets.length - 1];
        if (!latestDs) return;
        const dsRecords = latestDs.records.map((r, i) => ({ ...r, _auto_id: i + 1 }));
        executeExport(type, dsRecords, latestDs.columns || columns, `${latestDs.name.replace(/\s+/g, '_')}`);
      } else {
        // Merge mode strictly on selected ones
        const setsToMerge = activeDatasets.filter(ds => selectedIds.includes(ds.id));
        const mergedRecords = setsToMerge.flatMap(ds => ds.records).map((r, i) => ({ ...r, _auto_id: i + 1 }));
        
        const mergedColsMap = new Map();
        setsToMerge.forEach(ds => {
           (ds.columns || columns).forEach(c => {
              if (!mergedColsMap.has(c.id)) {
                 mergedColsMap.set(c.id, c);
              }
           });
        });
        const mergedColumns = Array.from(mergedColsMap.values());

        if (mergedRecords.length > 0) {
          executeExport(type, mergedRecords, mergedColumns, filename);
        } else {
          toast.error("No data found in selected datasets.");
        }
      }
    } catch (err) {
      toast.error('Export failed. Please try again.');
      console.error(err);
    }
  };

  const exportOptions = [
    { id: 'excel', name: 'Excel Workbook', desc: 'Best for complex data analysis (.xlsx)', icon: <FileSpreadsheet className="text-green-600" size={32} /> },
    { id: 'csv', name: 'CSV Document', desc: 'Best for importing into other systems (.csv)', icon: <FileText className="text-blue-600" size={32} /> },
    { id: 'json', name: 'JSON Format', desc: 'Best for developers and APIs (.json)', icon: <FileJson className="text-yellow-600" size={32} /> },
    { id: 'pdf', name: 'PDF Report', desc: 'Best for sharing and printing (.pdf)', icon: <FileText className="text-red-600" size={32} /> }
  ];

  return (
    <div className="animate-in fade-in duration-500 max-w-4xl mx-auto relative">
      <DatasetActionModal />

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Export Center</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          {mode === 'separate' ? "Exporting datasets separately (Multiple Files)" : "Download your structured data in various formats."}
        </p>
      </div>

      <div className="card p-8 mb-8 bg-gradient-to-br from-primary-50 to-white dark:from-gray-800 dark:to-dark-card border-primary-100 dark:border-gray-700">
        <div className="flex flex-col md:flex-row items-center justify-between">
          <div className="mb-6 md:mb-0">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
              <CheckCircle className="text-green-500 mr-2" size={24} />
              {mode === 'pending' ? '0' : selectedIds.length || 1} Selected Dataset(s)
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Export strategy: <strong>{mode.toUpperCase()}</strong>
            </p>
          </div>
          {mode !== 'separate' && (
            <div className="w-full md:w-auto">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Base Filename</label>
              <input 
                type="text" 
                className="input-field w-full md:w-64"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
              />
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {exportOptions.map(option => (
          <div 
            key={option.id}
            onClick={() => handleExport(option.id)}
            className="card p-6 flex items-start space-x-4 cursor-pointer hover:border-primary-500 hover:shadow-md transition-all group"
          >
            <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-xl group-hover:scale-110 transition-transform">
              {option.icon}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                {option.name}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{option.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-center">
        <button 
          onClick={() => handleExport('print')}
          className="btn-secondary flex items-center"
        >
          <Printer size={18} className="mr-2" /> Print Data directly
        </button>
      </div>
    </div>
  );
};

export default ExportCenter;
