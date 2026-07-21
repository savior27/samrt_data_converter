import React, { createContext, useContext, useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

const AppContext = createContext();

export const useAppContext = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('smart_converter_theme');
    return saved ? JSON.parse(saved) : false;
  });

  // datasets schema: [{ id, name, createdDate, timestamp, status, archivedAt, archivedBy, records: [] }]
  const [datasets, setDatasets] = useState(() => {
    const saved = localStorage.getItem('smart_converter_datasets_v2');
    return saved ? JSON.parse(saved) : [];
  });

  const [columns, setColumns] = useState(() => {
    const saved = localStorage.getItem('smart_converter_columns_v2');
    return saved ? JSON.parse(saved) : [];
  });

  const [files, setFiles] = useState([]);
  const [isAutoSave, setIsAutoSave] = useState(() => {
    const saved = localStorage.getItem('smart_converter_autosave');
    return saved !== null ? JSON.parse(saved) : true;
  });

  const [datasetViewMode, setDatasetViewMode] = useState({
    mode: 'pending', // 'pending', 'merge', 'separate', 'latest'
    selectedIds: []
  });

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('smart_converter_theme', JSON.stringify(isDarkMode));
  }, [isDarkMode]);

  useEffect(() => {
    localStorage.setItem('smart_converter_autosave', JSON.stringify(isAutoSave));
  }, [isAutoSave]);

  useEffect(() => {
    if (isAutoSave) {
      localStorage.setItem('smart_converter_datasets_v2', JSON.stringify(datasets));
      localStorage.setItem('smart_converter_columns_v2', JSON.stringify(columns));
    }
  }, [datasets, columns, isAutoSave]);

  const syncColumns = (newRecords) => {
    setColumns(prevCols => {
      const updatedCols = [...prevCols];
      const existingColIds = new Set(updatedCols.map(c => c.id));

      newRecords.forEach(record => {
        const namesMap = record._columnNames || {};
        Object.keys(record).forEach(key => {
          if (key.startsWith('_') || key === 'date') return;
          if (!existingColIds.has(key)) {
            const displayName = namesMap[key] || (key.charAt(0).toUpperCase() + key.slice(1));
            updatedCols.push({ id: key, name: displayName });
            existingColIds.add(key);
          }
        });
      });
      return updatedCols;
    });
  };

  const generateDatasetColumns = (records) => {
    const cols = [];
    const existingColIds = new Set();
    records.forEach(record => {
      const namesMap = record._columnNames || {};
      Object.keys(record).forEach(key => {
        if (key.startsWith('_') || key === 'date') return;
        if (!existingColIds.has(key)) {
          const displayName = namesMap[key] || (key.charAt(0).toUpperCase() + key.slice(1));
          cols.push({ id: key, name: displayName });
          existingColIds.add(key);
        }
      });
    });
    return cols;
  };

  const cleanRecords = (recordsArray) => {
    return recordsArray.map(r => {
      const cleaned = { ...r };
      delete cleaned._columnNames;
      return cleaned;
    });
  };

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const addMultipleRecords = (newRecords, datasetName = 'Unknown') => {
    let dName = datasetName;
    if (datasetName === 'Unknown') {
      const day = new Date().toLocaleDateString('en-US', { weekday: 'long' });
      dName = `${day} data`;
    }

    const newDatasetId = uuidv4();
    
    syncColumns(newRecords);
    
    const cleanedRecords = cleanRecords(newRecords).map(r => ({ 
      _id: uuidv4(),
      _datasetId: newDatasetId,
      date: dName,
      ...r 
    }));

    const newDataset = {
      id: newDatasetId,
      name: dName,
      createdDate: new Date().toLocaleDateString('en-US', { weekday: 'long' }),
      timestamp: Date.now(),
      createdAt: Date.now(),
      status: 'active',
      archivedAt: null,
      archivedBy: null,
      records: cleanedRecords,
      columns: generateDatasetColumns(newRecords)
    };
    
    setDatasets(prev => {
      const updatedDatasets = [...prev, newDataset];
      const activeCount = updatedDatasets.filter(ds => ds.status !== 'archived').length;
      
      if (activeCount > 1) {
        setDatasetViewMode({ mode: 'pending', selectedIds: [] });
      } else {
        setDatasetViewMode({ mode: 'latest', selectedIds: [newDatasetId] });
      }
      
      return updatedDatasets;
    });
  };

  const archiveDataset = (id) => {
    setDatasets(prev => prev.map(ds => ds.id === id ? { 
      ...ds, 
      status: 'archived', 
      archivedAt: Date.now(), 
      archivedBy: 'System User' 
    } : ds));
  };

  const restoreDataset = (id) => {
    setDatasets(prev => prev.map(ds => ds.id === id ? { 
      ...ds, 
      status: 'active', 
      archivedAt: null, 
      archivedBy: null 
    } : ds));
  };

  const deleteDataset = (id) => {
    setDatasets(prev => prev.filter(ds => ds.id !== id));
  };

  const updateRecord = (datasetId, recordId, field, value) => {
    setDatasets(prev => prev.map(ds => {
      if (ds.id !== datasetId) return ds;
      return {
        ...ds,
        records: ds.records.map(rec => rec._id === recordId ? { ...rec, [field]: value } : rec)
      };
    }));
  };

  const deleteRecord = (datasetId, recordId) => {
    setDatasets(prev => prev.map(ds => {
      if (ds.id !== datasetId) return ds;
      return {
        ...ds,
        records: ds.records.filter(rec => rec._id !== recordId)
      };
    }));
  };

  const clearRecords = () => {
    setDatasets([]);
    setColumns([]);
    setDatasetViewMode({ mode: 'pending', selectedIds: [] });
  };

  const addColumn = (colName) => {
    const colId = colName.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!columns.find(c => c.id === colId) && colId !== 'date' && colId !== 'id') {
      setColumns(prev => [...prev, { id: colId, name: colName }]);
    }
  };

  const renameColumn = (id, newName) => {
    setColumns(prev => prev.map(c => c.id === id ? { ...c, name: newName } : c));
  };

  const addFile = (fileObj) => {
    setFiles(prev => [...prev, fileObj]);
  };

  const removeFile = (id) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const value = {
    isDarkMode,
    toggleTheme,
    datasets,
    columns,
    files,
    isAutoSave,
    datasetViewMode,
    setDatasetViewMode,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    setIsAutoSave,
    addMultipleRecords,
    archiveDataset,
    restoreDataset,
    deleteDataset,
    updateRecord,
    deleteRecord,
    clearRecords,
    addColumn,
    renameColumn,
    addFile,
    removeFile
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};
