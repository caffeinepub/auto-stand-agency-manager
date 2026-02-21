import type { CollectionRecord, Auto } from '../backend';

export function exportToExcel(reports: CollectionRecord[], autos: Auto[]) {
  // Create CSV content
  const headers = ['Auto Code', 'Driver Name', 'Auto Number', 'Amount (₹)', 'Date & Time', 'Marked By (Principal)'];
  
  const rows = reports.map(record => {
    const auto = autos.find(a => a.code === record.autoCode);
    const date = new Date(Number(record.timestamp) / 1000000);
    
    return [
      record.autoCode,
      auto?.driverName || 'N/A',
      auto?.autoNumber || 'N/A',
      record.amount.toFixed(2),
      date.toLocaleString(),
      record.markedBy.toString()
    ];
  });

  // Convert to CSV
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');

  // Create blob and download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `collection-report-${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
