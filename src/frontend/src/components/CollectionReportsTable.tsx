import { useGetCollectionReports, useGetAutos } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Loader2, Download } from 'lucide-react';
import { exportToExcel } from '../utils/excelExport';
import { toast } from 'sonner';

export default function CollectionReportsTable() {
  const { data: reports, isLoading } = useGetCollectionReports();
  const { data: autos } = useGetAutos();

  const handleExport = () => {
    if (!reports || reports.length === 0) {
      toast.error('No data to export');
      return;
    }

    try {
      exportToExcel(reports, autos || []);
      toast.success('Report exported successfully!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to export report');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!reports || reports.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No collection records yet.</p>
      </div>
    );
  }

  const getAutoDetails = (autoCode: string) => {
    return autos?.find(a => a.code === autoCode);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={handleExport} className="bg-emerald-600 hover:bg-emerald-700">
          <Download className="h-4 w-4 mr-2" />
          Export to Excel
        </Button>
      </div>

      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Auto Code</TableHead>
              <TableHead>Driver Name</TableHead>
              <TableHead>Amount (₹)</TableHead>
              <TableHead>Date & Time</TableHead>
              <TableHead>Marked By</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reports.map((record, index) => {
              const auto = getAutoDetails(record.autoCode);
              const date = new Date(Number(record.timestamp) / 1000000);
              return (
                <TableRow key={index}>
                  <TableCell className="font-medium">{record.autoCode}</TableCell>
                  <TableCell>{auto?.driverName || 'N/A'}</TableCell>
                  <TableCell>₹{record.amount.toFixed(2)}</TableCell>
                  <TableCell>{date.toLocaleString()}</TableCell>
                  <TableCell className="text-xs font-mono">{record.markedBy.toString().slice(0, 10)}...</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
