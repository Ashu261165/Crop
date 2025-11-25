import React, { useState, useEffect } from 'react';
import { Database, Table2, RefreshCw, Search, Download, Eye, Filter, ChevronDown, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ScrollArea } from './ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { toast } from 'sonner@2.0.3';
import { apiRequest } from '../utils/api';

interface TableData {
  name: string;
  displayName: string;
  prefix: string;
  records: any[];
  columns: string[];
  count: number;
  description: string;
}

export function DatabaseViewer() {
  const [tables, setTables] = useState<TableData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTable, setSelectedTable] = useState<string>('users');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [showRecordDialog, setShowRecordDialog] = useState(false);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  // Table definitions with their prefixes and display info
  const tableDefinitions = [
    {
      name: 'users',
      displayName: 'Users',
      prefix: 'user:',
      description: 'All registered users in the system',
      excludeKeys: ['user_email:'],
      columns: ['id', 'email', 'fullName', 'role', 'status', 'phoneNumber', 'createdAt']
    },
    {
      name: 'sessions',
      displayName: 'Active Sessions',
      prefix: 'session:',
      description: 'User login sessions',
      columns: ['token', 'userId', 'createdAt', 'expiresAt', 'userAgent']
    },
    {
      name: 'warehouses',
      displayName: 'Warehouses',
      prefix: 'warehouse:',
      description: 'Warehouse facilities',
      columns: ['id', 'warehouseName', 'location', 'maxCapacity', 'currentStock', 'status', 'managerId']
    },
    {
      name: 'batches',
      displayName: 'Tobacco Batches',
      prefix: 'batch:',
      description: 'Procured tobacco batches',
      columns: ['id', 'batchId', 'farmerId', 'farmerName', 'tobaccoType', 'weight', 'status', 'procuredAt']
    },
    {
      name: 'procurement',
      displayName: 'Procurement Requests',
      prefix: 'procurement:',
      description: 'Farmer procurement requests',
      columns: ['id', 'farmerId', 'farmerName', 'tobaccoType', 'estimatedWeight', 'status', 'createdAt']
    },
    {
      name: 'pending_reg',
      displayName: 'Pending Registrations',
      prefix: 'pending_reg:',
      description: 'User registrations awaiting approval',
      columns: ['email', 'fullName', 'role', 'phoneNumber', 'status', 'createdAt']
    },
    {
      name: 'pending_warehouse',
      displayName: 'Pending Warehouses',
      prefix: 'pending_warehouse:',
      description: 'Warehouse registrations awaiting approval',
      columns: ['email', 'warehouseName', 'location', 'maxCapacity', 'status', 'createdAt']
    },
    {
      name: 'farmer_batch',
      displayName: 'Farmer Batches',
      prefix: 'farmer_batch:',
      description: 'Farmer-created batches',
      columns: ['id', 'userId', 'batchName', 'tobaccoType', 'quantity', 'status', 'createdAt']
    },
    {
      name: 'driver_delivery',
      displayName: 'Driver Deliveries',
      prefix: 'driver_delivery:',
      description: 'Driver delivery records',
      columns: ['id', 'userId', 'pickupLocation', 'destination', 'vehicleNumber', 'status', 'createdAt']
    },
    {
      name: 'farmer_verification',
      displayName: 'Farmer Verifications',
      prefix: 'farmer_verification:',
      description: 'Farmer document verifications',
      columns: ['id', 'userId', 'farmSize', 'farmLocation', 'status', 'submittedAt']
    },
    {
      name: 'activity',
      displayName: 'Activity Log',
      prefix: 'activity:',
      description: 'System activity feed',
      columns: ['id', 'userId', 'userName', 'userRole', 'action', 'description', 'timestamp']
    },
    {
      name: 'login_history',
      displayName: 'Login History',
      prefix: 'login_history:',
      description: 'User login history',
      columns: ['userId', 'timestamp', 'success', 'ipAddress', 'userAgent']
    }
  ];

  useEffect(() => {
    loadAllTables();
  }, []);

  const loadAllTables = async () => {
    setLoading(true);
    try {
      const response = await apiRequest('/database/all-data');
      
      const loadedTables: TableData[] = tableDefinitions.map(def => {
        let records: any[] = [];

        // Get data for this table based on prefix
        switch (def.name) {
          case 'users':
            records = (response.users || []).filter((r: any) => 
              r && r.id && r.email && !r.id.includes('_email:')
            );
            break;
          case 'sessions':
            records = response.sessions || [];
            break;
          case 'warehouses':
            records = response.warehouses || [];
            break;
          case 'batches':
            records = response.batches || [];
            break;
          case 'procurement':
            records = response.procurements || [];
            break;
          case 'pending_reg':
            records = response.pendingRegs || [];
            break;
          case 'pending_warehouse':
            records = response.pendingWarehouses || [];
            break;
          case 'farmer_batch':
            records = response.farmerBatches || [];
            break;
          case 'driver_delivery':
            records = response.driverDeliveries || [];
            break;
          case 'farmer_verification':
            records = response.farmerVerifications || [];
            break;
          case 'activity':
            records = response.activities || [];
            break;
          case 'login_history':
            records = response.loginHistory || [];
            break;
        }

        return {
          name: def.name,
          displayName: def.displayName,
          prefix: def.prefix,
          records: records,
          columns: def.columns,
          count: records.length,
          description: def.description
        };
      });

      setTables(loadedTables);
      toast.success('Database tables loaded successfully');
    } catch (error: any) {
      console.error('Error loading database tables:', error);
      toast.error('Failed to load database tables');
    } finally {
      setLoading(false);
    }
  };

  const exportTableToCSV = (table: TableData) => {
    if (table.records.length === 0) {
      toast.error('No records to export');
      return;
    }

    // Create CSV content
    const headers = table.columns.join(',');
    const rows = table.records.map(record => {
      return table.columns.map(col => {
        const value = record[col];
        if (value === null || value === undefined) return '';
        if (typeof value === 'object') return JSON.stringify(value);
        return `"${String(value).replace(/"/g, '""')}"`;
      }).join(',');
    });

    const csv = [headers, ...rows].join('\n');

    // Download CSV
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${table.name}_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);

    toast.success(`Exported ${table.records.length} records to CSV`);
  };

  const exportAllToJSON = () => {
    const allData: any = {};
    tables.forEach(table => {
      allData[table.name] = table.records;
    });

    const json = JSON.stringify(allData, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `database_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);

    toast.success('Database exported successfully');
  };

  const getValueDisplay = (value: any, key: string): string => {
    if (value === null || value === undefined) return '-';
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (typeof value === 'object') {
      if (Array.isArray(value)) return `[${value.length} items]`;
      return '{...}';
    }
    if (key.toLowerCase().includes('date') || key.toLowerCase().includes('at')) {
      try {
        return new Date(value).toLocaleString();
      } catch {
        return String(value);
      }
    }
    if (key.toLowerCase().includes('password') || key.toLowerCase().includes('hash')) {
      return '********';
    }
    return String(value);
  };

  const toggleRowExpansion = (recordId: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(recordId)) {
      newExpanded.delete(recordId);
    } else {
      newExpanded.add(recordId);
    }
    setExpandedRows(newExpanded);
  };

  const currentTable = tables.find(t => t.name === selectedTable);
  const filteredRecords = currentTable?.records.filter(record => {
    if (!searchTerm) return true;
    const searchLower = searchTerm.toLowerCase();
    return Object.values(record).some(value => {
      if (value === null || value === undefined) return false;
      return String(value).toLowerCase().includes(searchLower);
    });
  }) || [];

  if (loading) {
    return (
      <Card>
        <CardContent className="p-12">
          <div className="flex flex-col items-center gap-4">
            <RefreshCw className="h-8 w-8 animate-spin text-gray-400" />
            <p className="text-gray-500">Loading database tables...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-6 w-6" />
                Database Viewer
              </CardTitle>
              <CardDescription>
                Click any table below to view its data • {tables.reduce((sum, t) => sum + t.count, 0)} total records across {tables.length} tables
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={loadAllTables}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
              <Button variant="outline" onClick={exportAllToJSON}>
                <Download className="h-4 w-4 mr-2" />
                Export All (JSON)
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Database Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {tables.map(table => (
          <Card 
            key={table.name}
            className={`cursor-pointer transition-all hover:shadow-md ${
              selectedTable === table.name 
                ? 'ring-2 ring-blue-500 bg-blue-50' 
                : 'hover:ring-1 hover:ring-blue-300'
            }`}
            onClick={() => {
              setSelectedTable(table.name);
              setSearchTerm(''); // Clear search when switching tables
              setExpandedRows(new Set()); // Collapse all rows
              // Scroll to table view
              setTimeout(() => {
                const tableElement = document.getElementById('table-view');
                if (tableElement) {
                  tableElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
              }, 100);
            }}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <Table2 className={`h-5 w-5 ${
                  selectedTable === table.name ? 'text-blue-600' : 'text-gray-600'
                }`} />
                <Badge variant={selectedTable === table.name ? 'default' : 'secondary'}>
                  {table.count}
                </Badge>
              </div>
              <p className={`font-medium text-sm ${
                selectedTable === table.name ? 'text-blue-900' : 'text-gray-900'
              }`}>
                {table.displayName}
              </p>
              <p className="text-xs text-gray-500 mt-1">{table.count} rows</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Table Viewer */}
      {currentTable && (
        <Card id="table-view">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Table2 className="h-5 w-5" />
                  {currentTable.displayName}
                </CardTitle>
                <CardDescription>{currentTable.description}</CardDescription>
              </div>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => exportTableToCSV(currentTable)}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export CSV
                </Button>
              </div>
            </div>
            <div className="flex items-center gap-4 mt-4">
              <div className="flex-1">
                <Input
                  placeholder="Search in table..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="max-w-sm"
                />
              </div>
              <Badge variant="secondary">
                {filteredRecords.length} of {currentTable.count} rows
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            {filteredRecords.length === 0 ? (
              <div className="text-center py-12">
                <Table2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">
                  {searchTerm ? 'No records match your search' : 'No records in this table'}
                </p>
              </div>
            ) : (
              <ScrollArea className="h-[600px]">
                <div className="rounded-md border">
                  <table className="w-full">
                    <thead className="bg-gray-50 sticky top-0">
                      <tr>
                        <th className="w-10 px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          #
                        </th>
                        {currentTable.columns.map(col => (
                          <th 
                            key={col}
                            className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            {col}
                          </th>
                        ))}
                        <th className="w-20 px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredRecords.map((record, index) => {
                        const recordId = record.id || record.token || record.email || index;
                        const isExpanded = expandedRows.has(String(recordId));
                        
                        return (
                          <React.Fragment key={recordId}>
                            <tr className="hover:bg-gray-50">
                              <td className="px-4 py-3 text-sm text-gray-500">
                                {index + 1}
                              </td>
                              {currentTable.columns.map(col => (
                                <td 
                                  key={col}
                                  className="px-4 py-3 text-sm text-gray-900 max-w-xs truncate"
                                  title={getValueDisplay(record[col], col)}
                                >
                                  {getValueDisplay(record[col], col)}
                                </td>
                              ))}
                              <td className="px-4 py-3 text-sm">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => toggleRowExpansion(String(recordId))}
                                >
                                  {isExpanded ? (
                                    <ChevronDown className="h-4 w-4" />
                                  ) : (
                                    <ChevronRight className="h-4 w-4" />
                                  )}
                                </Button>
                              </td>
                            </tr>
                            {isExpanded && (
                              <tr className="bg-gray-50">
                                <td colSpan={currentTable.columns.length + 2} className="px-4 py-4">
                                  <div className="space-y-2">
                                    <p className="font-medium text-sm text-gray-700">Full Record Data:</p>
                                    <pre className="bg-gray-900 text-gray-100 p-4 rounded text-xs overflow-x-auto">
                                      {JSON.stringify(record, null, 2)}
                                    </pre>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      )}

      {/* Record Details Dialog */}
      <Dialog open={showRecordDialog} onOpenChange={setShowRecordDialog}>
        <DialogContent className="max-w-3xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Record Details</DialogTitle>
            <DialogDescription>
              Complete JSON data for this record
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="h-[60vh]">
            <pre className="bg-gray-900 text-gray-100 p-4 rounded text-sm overflow-x-auto">
              {JSON.stringify(selectedRecord, null, 2)}
            </pre>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}
