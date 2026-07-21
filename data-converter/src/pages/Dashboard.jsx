import React from 'react';
import { Database, FileText, Image as ImageIcon, Download } from 'lucide-react';
import StatCard from '../components/ui/StatCard';
import { useAppContext } from '../context/AppContext';

const Dashboard = () => {
  const { datasets, columns, files } = useAppContext();

  const totalRecords = datasets.reduce((acc, ds) => acc + ds.records.length, 0);
  // Flatten records just for the recent activity feed
  const recentRecords = datasets.flatMap(ds => ds.records);

  return (
    <div className="animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Welcome to Smart Data Converter. Here's an overview of your data.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard 
          title="Total Records" 
          value={totalRecords} 
          icon={<Database size={24} />} 
          trend="up" 
          trendValue="+12%" 
        />
        <StatCard 
          title="Active Columns" 
          value={columns.length} 
          icon={<TableProperties size={24} />} 
        />
        <StatCard 
          title="Uploaded Files" 
          value={files.length} 
          icon={<FileText size={24} />} 
        />
        <StatCard 
          title="Ready to Export" 
          value={totalRecords > 0 ? "Yes" : "No"} 
          icon={<Download size={24} />} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Activity</h3>
          <div className="space-y-4">
            {recentRecords.slice(-5).reverse().map((record, i) => (
              <div key={record._id || i} className="flex items-center p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-green-600 dark:text-green-400 mr-4">
                  <Database size={18} />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">Record Extracted</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {record.name || record.email || 'Unknown Entry'} added
                  </p>
                </div>
              </div>
            ))}
            {recentRecords.length === 0 && (
              <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">No recent activity. Try uploading data!</p>
            )}
          </div>
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-4">
            <a href="/upload" className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group">
              <FileText size={32} className="text-gray-400 group-hover:text-primary-500 mb-3 transition-colors" />
              <span className="font-medium text-gray-700 dark:text-gray-300 group-hover:text-primary-600 dark:group-hover:text-primary-400">Parse Text/CSV</span>
            </a>
            <a href="/ocr" className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group">
              <ImageIcon size={32} className="text-gray-400 group-hover:text-primary-500 mb-3 transition-colors" />
              <span className="font-medium text-gray-700 dark:text-gray-300 group-hover:text-primary-600 dark:group-hover:text-primary-400">Extract from Image</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

// Need to import TableProperties for the stat card icon
import { TableProperties } from 'lucide-react';

export default Dashboard;
