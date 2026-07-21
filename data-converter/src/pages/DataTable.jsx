import React, { useState, useMemo } from 'react';
import EditableTable from '../components/table/EditableTable';
import DatasetActionModal from '../components/ui/DatasetActionModal';
import { useAppContext } from '../context/AppContext';

const DataTable = () => {
  const { datasets, datasetViewMode, clearRecords } = useAppContext();
  const [view, setView] = useState('table'); // table, json

  const resolvedRecords = useMemo(() => {
    const activeDatasets = datasets.filter(ds => ds.status !== 'archived');
    
    if (datasetViewMode.mode === 'pending' || activeDatasets.length === 0) return [];

    let filteredRecords = [];
    const { mode, selectedIds } = datasetViewMode;

    if (mode === 'latest') {
      const latestDs = activeDatasets[activeDatasets.length - 1];
      if (latestDs) filteredRecords = [...latestDs.records];
    } else {
      // Merge or separate mode uses the selectedIds
      const selectedSets = activeDatasets.filter(ds => selectedIds.includes(ds.id));
      filteredRecords = selectedSets.flatMap(ds => ds.records);
    }

    // Assign dynamic IDs strictly sequentially 1...N
    if (mode === 'separate') {
      // Reset ID per dataset
      const counters = {};
      return filteredRecords.map(r => {
        if (!counters[r._datasetId]) counters[r._datasetId] = 1;
        return { ...r, _auto_id: counters[r._datasetId]++ };
      });
    } else {
      // Merge or Latest: continuous IDs
      return filteredRecords.map((r, index) => ({ ...r, _auto_id: index + 1 }));
    }
  }, [datasets, datasetViewMode]);

  return (
    <div className="animate-in fade-in duration-500 h-full flex flex-col relative">
      <DatasetActionModal />

      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 flex-shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Data Table</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            {resolvedRecords.length} records in view.
            {datasetViewMode.mode === 'separate' && " (Showing selected datasets isolated)"}
            {datasetViewMode.mode === 'merge' && " (Showing selected datasets merged)"}
            {datasetViewMode.mode === 'latest' && " (Showing only latest dataset)"}
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="bg-gray-100 dark:bg-gray-800 p-1 rounded-lg inline-flex">
            <button 
              onClick={() => setView('table')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${view === 'table' ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}
            >
              Table
            </button>
            <button 
              onClick={() => setView('json')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${view === 'json' ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}
            >
              JSON
            </button>
          </div>
          <button 
            onClick={clearRecords}
            className="btn-secondary text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 dark:text-red-400 dark:hover:bg-red-900/30 dark:border-red-900/50"
          >
            Clear All
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col">
        {view === 'table' && (
          <div className="flex-1 overflow-y-auto pb-6">
             <EditableTable resolvedRecords={resolvedRecords} />
          </div>
        )}

        {view === 'json' && (
          <div className="flex-1 bg-gray-900 rounded-xl overflow-hidden shadow-inner flex flex-col">
            <div className="bg-gray-800 px-4 py-2 border-b border-gray-700 flex justify-between items-center flex-shrink-0">
              <span className="text-xs font-mono text-gray-400">data.json</span>
              <button 
                onClick={() => navigator.clipboard.writeText(JSON.stringify(resolvedRecords, null, 2))}
                className="text-xs text-primary-400 hover:text-primary-300 transition-colors"
              >
                Copy to clipboard
              </button>
            </div>
            <div className="p-4 flex-1 overflow-y-auto">
              <pre className="text-sm font-mono text-green-400 m-0">
                {JSON.stringify(resolvedRecords, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DataTable;
