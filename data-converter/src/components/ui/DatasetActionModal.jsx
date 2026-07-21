import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../context/AppContext';

const DatasetActionModal = ({ onAction }) => {
  const { datasets, datasetViewMode, setDatasetViewMode } = useAppContext();
  const [localSelected, setLocalSelected] = useState({});

  const activeDatasets = datasets.filter(ds => ds.status !== 'archived');

  // Initialize checkboxes dynamically
  useEffect(() => {
    const initial = {};
    activeDatasets.forEach(ds => {
      initial[ds.id] = true; // Select all by default to be helpful, but they can uncheck
    });
    setLocalSelected(initial);
  }, [activeDatasets.length]);

  if (activeDatasets.length <= 1 || datasetViewMode.mode !== 'pending') {
    return null;
  }

  const handleToggle = (id) => {
    setLocalSelected(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const getSelectedIds = () => {
    return Object.keys(localSelected).filter(id => localSelected[id]);
  };

  const handleSelection = (mode) => {
    const selectedIds = getSelectedIds();
    const finalMode = { mode, selectedIds };
    setDatasetViewMode(finalMode);
    if (onAction) onAction(finalMode);
  };

  const hasSelection = getSelectedIds().length > 0;

  return (
    <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-dark-card rounded-2xl shadow-xl max-w-lg w-full p-8 border border-gray-200 dark:border-gray-700 animate-in zoom-in-95 duration-200">
        
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          Multiple datasets detected:
        </h2>
        
        <div className="mb-6 space-y-2 text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg border border-gray-100 dark:border-gray-700 max-h-48 overflow-y-auto">
          {activeDatasets.map((ds, index) => (
            <label key={ds.id} className="flex items-center space-x-3 p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700/50 cursor-pointer">
              <input 
                type="checkbox" 
                className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                checked={!!localSelected[ds.id]}
                onChange={() => handleToggle(ds.id)}
              />
              <span className="font-medium">{index + 1}. {ds.name}</span>
            </label>
          ))}
        </div>

        <p className="text-gray-700 dark:text-gray-300 font-medium mb-4">Choose an option:</p>

        <div className="space-y-3">
          <button 
            disabled={!hasSelection}
            onClick={() => handleSelection('merge')}
            className="w-full text-left px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <span className="text-gray-800 dark:text-gray-200 font-medium">Merge selected datasets</span>
          </button>
          
          <button 
            disabled={!hasSelection}
            onClick={() => handleSelection('separate')}
            className="w-full text-left px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <span className="text-gray-800 dark:text-gray-200 font-medium">Export datasets separately</span>
          </button>

          <button 
            onClick={() => {
              const latestId = activeDatasets[activeDatasets.length - 1].id;
              setDatasetViewMode({ mode: 'latest', selectedIds: [latestId] });
              if (onAction) onAction({ mode: 'latest', selectedIds: [latestId] });
            }}
            className="w-full text-left px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
          >
            <span className="text-gray-800 dark:text-gray-200 font-medium">Export only the latest dataset</span>
          </button>
        </div>

      </div>
    </div>
  );
};

export default DatasetActionModal;
