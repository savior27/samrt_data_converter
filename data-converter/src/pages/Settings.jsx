import React from 'react';
import { useAppContext } from '../context/AppContext';
import { Moon, Sun, Save, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

const Settings = () => {
  const { isDarkMode, toggleTheme, isAutoSave, setIsAutoSave, clearRecords } = useAppContext();

  const handleClearData = () => {
    if (window.confirm('Are you sure you want to delete all parsed records? This cannot be undone.')) {
      clearRecords();
      toast.success('All records have been cleared.');
    }
  };

  return (
    <div className="animate-in fade-in duration-500 max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your application preferences.</p>
      </div>

      <div className="space-y-6">
        <div className="card">
          <div className="p-6 border-b border-gray-200 dark:border-dark-border">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
              <Sun className="mr-2" size={20} /> Appearance
            </h3>
          </div>
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Dark Mode</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Switch between light and dark themes</p>
              </div>
              <button 
                onClick={toggleTheme}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${isDarkMode ? 'bg-primary-600' : 'bg-gray-200'}`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isDarkMode ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="p-6 border-b border-gray-200 dark:border-dark-border">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
              <Save className="mr-2" size={20} /> Data & Storage
            </h3>
          </div>
          <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Auto Save</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Automatically save parsed data to local storage</p>
              </div>
              <button 
                onClick={() => setIsAutoSave(!isAutoSave)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${isAutoSave ? 'bg-primary-600' : 'bg-gray-200'}`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isAutoSave ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>

            <div className="pt-6 border-t border-gray-200 dark:border-dark-border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-red-600 dark:text-red-400">Danger Zone</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Permanently delete all extracted data and reset columns</p>
                </div>
                <button 
                  onClick={handleClearData}
                  className="btn-secondary text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 dark:text-red-400 dark:border-red-900/50 dark:hover:bg-red-900/30"
                >
                  Clear Data
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="p-6 border-b border-gray-200 dark:border-dark-border">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
              <Shield className="mr-2" size={20} /> Privacy Notice
            </h3>
          </div>
          <div className="p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              Smart Data Converter operates entirely in your browser. All data extraction, parsing, and OCR processes occur locally on your device. We do not transmit your documents or parsed data to any external servers, ensuring complete privacy and security for your sensitive information.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
