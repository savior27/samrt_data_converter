import React from 'react';
import DatasetManagerTable from '../components/ui/DatasetManagerTable';

const ArchivePage = () => {
  return (
    <div className="animate-in fade-in duration-500 h-full flex flex-col relative">
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 flex-shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Archive</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            View and restore archived datasets.
          </p>
        </div>
      </div>
      
      <div className="flex-1">
        <DatasetManagerTable status="archived" />
      </div>
    </div>
  );
};

export default ArchivePage;
