import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Printer, Archive, RefreshCw, Trash2, Search, Filter } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { printData } from '../../services/exportService';
import toast from 'react-hot-toast';

const DatasetManagerTable = ({ status }) => {
  const { datasets, columns, archiveDataset, restoreDataset, deleteDataset, setDatasetViewMode } = useAppContext();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  // Default old datasets to 'active' if they don't have a status
  const filteredDatasets = datasets.filter(ds => {
    const dsStatus = ds.status || 'active';
    const matchesStatus = dsStatus === status;
    const matchesSearch = ds.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (ds.date && ds.date.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesStatus && matchesSearch;
  });

  const handleView = (ds) => {
    // Navigate to data table with only this dataset selected
    setDatasetViewMode({ mode: 'latest', selectedIds: [ds.id] });
    navigate('/data');
  };

  const handlePrint = (ds) => {
    const dsRecords = ds.records.map((r, i) => ({ ...r, _auto_id: i + 1 }));
    if (dsRecords.length === 0) {
      toast.error('No records found to print.');
      return;
    }

    const cleanData = dsRecords.map(r => {
      const exportObj = { ID: r._auto_id, Date: r.date };
      columns.forEach(c => {
        exportObj[c.name] = r[c.id] || '';
      });
      return exportObj;
    });

    const exportCols = [
      { id: 'ID', name: 'ID' },
      { id: 'Date', name: 'Date' },
      ...columns.map(c => ({ id: c.name, name: c.name }))
    ];

    printData(cleanData, exportCols);
  };

  return (
    <div className="w-full">
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="relative w-full sm:w-96">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="input-field pl-10 w-full"
            placeholder="Search datasets by name or date..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-dark-border shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-dark-border">
          <thead className="bg-gray-50 dark:bg-gray-800/50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Dataset Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Records</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
              {status === 'archived' && (
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Archive History</th>
              )}
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-dark-card divide-y divide-gray-200 dark:divide-dark-border">
            {filteredDatasets.length === 0 ? (
              <tr>
                <td colSpan={status === 'archived' ? 7 : 6} className="px-6 py-10 text-center text-gray-500 dark:text-gray-400">
                  No {status} datasets found.
                </td>
              </tr>
            ) : (
              filteredDatasets.map((ds, index) => {
                const recordCount = ds.records?.length || 0;
                const createdDate = new Date(ds.createdAt || ds.timestamp).toLocaleDateString();
                const archivedDate = ds.archivedAt ? new Date(ds.archivedAt).toLocaleDateString() : '';

                return (
                  <tr key={ds.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{index + 1}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{ds.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{createdDate}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{recordCount} records</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        status === 'active' 
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' 
                          : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                      }`}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </span>
                    </td>
                    
                    {status === 'archived' && (
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        <div>By: {ds.archivedBy}</div>
                        <div className="text-xs">On: {archivedDate}</div>
                      </td>
                    )}

                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-3">
                      <button onClick={() => handleView(ds)} className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300" title="View / Edit">
                        <Eye size={18} />
                      </button>
                      <button onClick={() => handlePrint(ds)} className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-300" title="Print PDF">
                        <Printer size={18} />
                      </button>
                      
                      {status === 'active' && (
                        <button onClick={() => archiveDataset(ds.id)} className="text-yellow-600 hover:text-yellow-900 dark:text-yellow-400 dark:hover:text-yellow-300" title="Archive">
                          <Archive size={18} />
                        </button>
                      )}
                      
                      {status === 'archived' && (
                        <>
                          <button onClick={() => restoreDataset(ds.id)} className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300" title="Restore to Active">
                            <RefreshCw size={18} />
                          </button>
                          <button onClick={() => deleteDataset(ds.id)} className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300" title="Permanently Delete">
                            <Trash2 size={18} />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DatasetManagerTable;
