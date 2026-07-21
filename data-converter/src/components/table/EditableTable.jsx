import React, { useState } from 'react';
import { Trash2, Edit2, Check, X, Plus } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';

const EditableTable = ({ resolvedRecords }) => {
  const { columns, datasets, updateRecord, deleteRecord, addColumn, renameColumn } = useAppContext();
  const [editingCell, setEditingCell] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [editingCol, setEditingCol] = useState(null);
  const [colNameValue, setColNameValue] = useState('');
  const [newColName, setNewColName] = useState('');
  const [showAddCol, setShowAddCol] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const displayColumns = React.useMemo(() => {
    const usedColIds = new Set();
    resolvedRecords.forEach(r => {
      Object.keys(r).forEach(k => {
        if (r[k] !== undefined && r[k] !== null && r[k] !== '') {
          usedColIds.add(k);
        }
      });
    });

    const globallyUsedColIds = new Set();
    datasets.forEach(ds => {
      ds.records.forEach(r => {
        Object.keys(r).forEach(k => {
          if (r[k] !== undefined && r[k] !== null && r[k] !== '') {
            globallyUsedColIds.add(k);
          }
        });
      });
    });

    return [
      { id: '_auto_id', name: 'ID' },
      ...columns.filter(c => usedColIds.has(c.id) || !globallyUsedColIds.has(c.id))
    ];
  }, [resolvedRecords, datasets, columns]);

  const handleEditClick = (datasetId, id, colId, value) => {
    if (colId === '_auto_id' || colId === 'date') return; // Cannot edit auto ID or Dataset Date
    setEditingCell({ datasetId, id, colId });
    setEditValue(value || '');
  };

  const handleSaveCell = () => {
    if (editingCell) {
      updateRecord(editingCell.datasetId, editingCell.id, editingCell.colId, editValue);
      setEditingCell(null);
    }
  };

  const handleColEditClick = (colId, name) => {
    if (colId === '_auto_id' || colId === 'date') return;
    setEditingCol(colId);
    setColNameValue(name);
  };

  const handleSaveCol = () => {
    if (editingCol) {
      renameColumn(editingCol, colNameValue);
      setEditingCol(null);
    }
  };

  const handleAddCol = () => {
    if (newColName.trim()) {
      addColumn(newColName.trim());
      setNewColName('');
      setShowAddCol(false);
    }
  };

  const filteredRecords = resolvedRecords.filter(record => 
    Object.entries(record).some(([key, val]) => {
       if (key.startsWith('_') && key !== '_auto_id') return false;
       return String(val).toLowerCase().includes(searchQuery.toLowerCase());
    })
  );

  return (
    <div className="w-full">
      <div className="mb-4 flex justify-between items-center">
        <input 
          type="text" 
          placeholder="Search records..." 
          className="input-field w-64"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
        />
        <button 
          onClick={() => setShowAddCol(!showAddCol)}
          className="btn-secondary flex items-center"
        >
          <Plus size={16} className="mr-2" /> Add Column
        </button>
      </div>

      {showAddCol && (
        <div className="mb-4 flex items-center space-x-2 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
          <input 
            type="text" 
            placeholder="New Column Name" 
            className="input-field w-48"
            value={newColName}
            onChange={e => setNewColName(e.target.value)}
          />
          <button onClick={handleAddCol} className="btn-primary px-3 py-2">Add</button>
          <button onClick={() => setShowAddCol(false)} className="btn-secondary px-3 py-2">Cancel</button>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-dark-border shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-dark-border">
          <thead className="bg-gray-50 dark:bg-gray-800/50">
            <tr>
              {displayColumns.map(col => (
                <th key={col.id} className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider group relative">
                  {editingCol === col.id ? (
                    <div className="flex items-center space-x-2">
                      <input 
                        type="text" 
                        className="input-field py-1 px-2 text-xs" 
                        value={colNameValue} 
                        onChange={e => setColNameValue(e.target.value)} 
                        autoFocus
                      />
                      <button onClick={handleSaveCol} className="text-green-500 hover:text-green-700"><Check size={14} /></button>
                      <button onClick={() => setEditingCol(null)} className="text-red-500 hover:text-red-700"><X size={14} /></button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      {col.name}
                      {col.id !== '_auto_id' && col.id !== 'date' && (
                        <button 
                          onClick={() => handleColEditClick(col.id, col.name)}
                          className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-primary-500 ml-2"
                        >
                          <Edit2 size={12} />
                        </button>
                      )}
                    </div>
                  )}
                </th>
              ))}
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-dark-card divide-y divide-gray-200 dark:divide-dark-border">
            {filteredRecords.length === 0 ? (
              <tr>
                <td colSpan={displayColumns.length + 1} className="px-6 py-10 text-center text-gray-500 dark:text-gray-400">
                  No records found. Upload data or extract from images.
                </td>
              </tr>
            ) : (
              filteredRecords.map((record) => (
                <tr key={record._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  {displayColumns.map(col => {
                    const isEditing = editingCell?.id === record._id && editingCell?.colId === col.id;
                    return (
                      <td key={`${record._id}-${col.id}`} className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                        {isEditing ? (
                          <div className="flex items-center space-x-2">
                            <input 
                              type="text" 
                              className="input-field py-1 px-2" 
                              value={editValue} 
                              onChange={e => setEditValue(e.target.value)}
                              onKeyDown={(e) => e.key === 'Enter' && handleSaveCell()}
                              autoFocus
                            />
                            <button onClick={handleSaveCell} className="text-green-500"><Check size={16} /></button>
                            <button onClick={() => setEditingCell(null)} className="text-red-500"><X size={16} /></button>
                          </div>
                        ) : (
                          <div 
                            className={`min-h-[1.5rem] ${col.id !== '_auto_id' && col.id !== 'date' ? 'cursor-pointer border-b border-transparent hover:border-gray-300 dark:hover:border-gray-600' : ''}`}
                            onClick={() => handleEditClick(record._datasetId, record._id, col.id, record[col.id])}
                          >
                            {record[col.id] !== undefined && record[col.id] !== null && record[col.id] !== '' ? (
                              typeof record[col.id] === 'object' ? JSON.stringify(record[col.id]) : String(record[col.id])
                            ) : (
                              <span className="text-gray-300 dark:text-gray-600 italic">empty</span>
                            )}
                          </div>
                        )}
                      </td>
                    );
                  })}
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button 
                      onClick={() => deleteRecord(record._datasetId, record._id)}
                      className="text-red-500 hover:text-red-700 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default EditableTable;
