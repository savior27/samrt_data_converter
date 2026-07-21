import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export const exportToExcel = (records, columns, filename = 'export') => {
  const worksheet = XLSX.utils.json_to_sheet(records, {
    header: columns.map(c => c.id)
  });
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Data");
  XLSX.writeFile(workbook, `${filename}.xlsx`);
};

export const exportToCSV = (records, columns, filename = 'export') => {
  const worksheet = XLSX.utils.json_to_sheet(records, {
    header: columns.map(c => c.id)
  });
  const csv = XLSX.utils.sheet_to_csv(worksheet);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.setAttribute('download', `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportToJSON = (records, filename = 'export') => {
  const dataStr = JSON.stringify(records, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.setAttribute('download', `${filename}.json`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportToPDF = (records, columns, filename = 'export') => {
  const doc = new jsPDF();
  
  const tableColumn = columns.map(c => c.name);
  const tableRows = records.map(record => {
    return columns.map(c => record[c.id] || '');
  });

  doc.autoTable({
    head: [tableColumn],
    body: tableRows,
    startY: 20,
    theme: 'grid',
    styles: { fontSize: 8 },
    headStyles: { fillColor: [14, 165, 233] }
  });

  doc.text("Smart Data Converter Report", 14, 15);
  doc.save(`${filename}.pdf`);
};

export const printData = (records, columns) => {
  const doc = new jsPDF();
  
  const tableColumn = columns.map(c => c.name);
  const tableRows = records.map(record => {
    return columns.map(c => record[c.id] || '');
  });

  doc.autoTable({
    head: [tableColumn],
    body: tableRows,
    startY: 20,
    theme: 'grid',
    styles: { fontSize: 8 },
    headStyles: { fillColor: [14, 165, 233] }
  });

  doc.text("Smart Data Converter Report", 14, 15);
  doc.autoPrint();
  window.open(doc.output('bloburl'), '_blank');
};
