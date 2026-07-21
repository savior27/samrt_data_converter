import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import Dashboard from './pages/Dashboard';
import UploadPage from './pages/Upload';
import OCRPage from './pages/OCRPage';
import DataTable from './pages/DataTable';
import ExportCenter from './pages/ExportCenter';
import Settings from './pages/Settings';
import { useAppContext } from './context/AppContext';

import ActiveDataPage from './pages/ActiveDataPage';
import ArchivePage from './pages/ArchivePage';

import ErrorBoundary from './components/ErrorBoundary';

function App() {
  const { isDarkMode } = useAppContext();

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  return (
    <Router>
      <ErrorBoundary>
        <div className={`flex h-screen overflow-hidden ${isDarkMode ? 'dark bg-dark-bg' : 'bg-gray-50'}`}>
          <Sidebar />
          <div className="relative flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
            <Header />
            <main className="w-full flex-grow p-6">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/active" element={<ActiveDataPage />} />
                <Route path="/archive" element={<ArchivePage />} />
                <Route path="/upload" element={<UploadPage />} />
                <Route path="/ocr" element={<OCRPage />} />
                <Route path="/data" element={<DataTable />} />
                <Route path="/export" element={<ExportCenter />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
          </div>
        </div>
      </ErrorBoundary>
      <Toaster 
        position="top-right" 
        toastOptions={{
          className: isDarkMode ? '!bg-gray-800 !text-white' : '',
          duration: 3000,
        }} 
      />
    </Router>
  );
}

export default App;
