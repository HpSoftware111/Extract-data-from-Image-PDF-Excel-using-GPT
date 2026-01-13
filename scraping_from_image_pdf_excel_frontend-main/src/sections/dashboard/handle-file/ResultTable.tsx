import { TabContext, TabList, TabPanel } from '@mui/lab';
import { Tab, Button, Menu, MenuItem, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, Typography, Table, TextField, IconButton, Stack, Tooltip } from "@mui/material";
import { Box } from "@mui/material";
import { Paper } from "@mui/material";
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import TableViewIcon from '@mui/icons-material/TableView';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import PrintIcon from '@mui/icons-material/Print';
import SaveIcon from '@mui/icons-material/Save';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import RefreshIcon from '@mui/icons-material/Refresh';
import EditIcon from '@mui/icons-material/Edit';
import MapIcon from '@mui/icons-material/Map';
import { FC, useState } from 'react';
import { RowData, RequestId, LocationOption } from '../../../types/result-table';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable'; // Import autoTable function directly
import axiosInstance from '../../../axios/axiosInstance';
import { UserOptions } from 'jspdf-autotable';
import { toast } from 'react-toastify';
import { useLayout } from '../../../hooks/useLayout';
import MapDrawer from './MapDrawer';

interface ResultTableProps {
    data: {
        correct: any[];
        error: any[];
    };
    requestId: RequestId;
    fetchProcessedData: (requestId: RequestId) => Promise<void>;
    setIsLoading: (isLoading: boolean) => void;
    isLoading: boolean;
    state: LocationOption | null;
    city: LocationOption | null;
    county: LocationOption | null;
}

const ResultTable: FC<ResultTableProps> = ({ data, requestId, fetchProcessedData, setIsLoading, state, city, county }) => {
    const { setOpenLeftSidebar } = useLayout();
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);
    const [tabValue, setTabValue] = useState('1');

    const [editingRowId, setEditingRowId] = useState<string | null>(null);
    const [editingRowData, setEditingRowData] = useState<RowData | null>(null);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [page, setPage] = useState(0);

    const [mapOpen, setMapOpen] = useState(false);
    const [selectedLocation, setSelectedLocation] = useState<{
        lat: number;
        lng: number;
        address: string;
    } | null>(null);

    const handleChangePage = (event: unknown, newPage: number) => {
        setPage(newPage);
    };

    const handleDownloadClick = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };


    const handleCancelEdit = () => {
        setEditingRowId(null);
        setEditingRowData(null);
    };


    const handleExcelExport = () => {
        try {
            const currentData = tabValue === '1' ? data.correct : data.error;
            const workbook = XLSX.utils.book_new();
            const worksheet = XLSX.utils.json_to_sheet(currentData.map(row => ({
                'Address': row.formatted_address,
                'Street': row.street_address,
                'State': row.state,
                'City': row.city,
                'ZIP': row.zip,
                'County': row.county
            })));

            XLSX.utils.book_append_sheet(workbook, worksheet, 'Addresses');
            const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
            const dataBlob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
            saveAs(dataBlob, `addresses_${tabValue === '1' ? 'matched' : 'unmatched'}.xlsx`);
        } catch (error) {
            console.error('Error exporting to Excel:', error);
        }
        handleDownloadClose();
    };

    const handlePdfExport = () => {
        try {
            const currentData = tabValue === '1' ? data.correct : data.error;
            
            if (!currentData || currentData.length === 0) {
                toast.error('No data to export');
                handleDownloadClose();
                return;
            }

            const doc = new jsPDF();

            // Add title first
            doc.setFontSize(16);
            doc.text(
                `${tabValue === '1' ? 'Matched' : 'Unmatched'} Locations`,
                14,
                15
            );

            // Use autoTable as a function (new API for jspdf-autotable v5.0+)
            autoTable(doc, {
                head: [['#', 'Address', 'Street', 'State', 'City', 'ZIP', 'County']],
                body: currentData.map((row, index) => [
                    index + 1,
                    row.formatted_address || '',
                    row.street_address || '',
                    row.state || '',
                    row.city || '',
                    row.zip || '',
                    row.county || ''
                ]),
                styles: { fontSize: 8 },
                headStyles: { fillColor: [66, 66, 66] },
                margin: { top: 25 },
                startY: 25,
            });

            doc.save(`addresses_${tabValue === '1' ? 'matched' : 'unmatched'}.pdf`);
            toast.success('PDF exported successfully');
        } catch (error) {
            console.error('Error exporting to PDF:', error);
            toast.error('Failed to export PDF. Please try again.');
        }
        handleDownloadClose();
    };

    const handlePrint = () => {
        try {
            const currentData = tabValue === '1' ? data.correct : data.error;
            const printContent = document.createElement('div');

            // Create a styled table for printing
            const table = `
        <style>
          table { border-collapse: collapse; width: 100%; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #f4f4f4; }
          @media print {
            body { margin: 0; }
            h1 { margin: 20px 0; }
          }
        </style>
        <h1>${tabValue === '1' ? 'Matched' : 'Unmatched'} Locations</h1>
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Address</th>
              <th>Street</th>
              <th>State</th>
              <th>City</th>
              <th>ZIP</th>
              <th>County</th>
            </tr>
          </thead>
          <tbody>
            ${currentData.map((row, index) => `
              <tr>
                <td>${index + 1}</td>
                <td>${row.formatted_address}</td>
                <td>${row.street_address}</td>
                <td>${row.state}</td>
                <td>${row.city}</td>
                <td>${row.zip}</td>
                <td>${row.county}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;

            printContent.innerHTML = table;

            // Create a new window for printing
            const printWindow = window.open('', '_blank');
            printWindow?.document.write(printContent.innerHTML);
            printWindow?.document.close();
            printWindow?.print();
        } catch (error) {
            console.error('Error printing:', error);
        }
        handleDownloadClose();
    };

    const handleCsvExport = () => {
        try {
            const currentData = tabValue === '1' ? data.correct : data.error;
            const headers = 'Address,Street,State,City,ZIP,County\n';

            const rows = currentData.map(row =>
                [
                    row.formatted_address,
                    row.street_address,
                    row.state,
                    row.city,
                    row.zip,
                    row.county
                ]
                    .map(field => `"${field || ''}"`)
                    .join(',')
            ).join('\n');

            const csvContent = headers + rows;

            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            saveAs(blob, `addresses_${tabValue === '1' ? 'matched' : 'unmatched'}.csv`);
        } catch (error) {
            console.error('Error exporting to CSV:', error);
        }
        handleDownloadClose();
    };

    const handleEditClick = (row: RowData) => {
        setEditingRowId(row.id);
        setEditingRowData({ ...row });
    };

    const handleSaveClick = async (id: string) => {
        try {
            if (!editingRowData) return;
            if (!requestId) return;

            const requestTosend = {
                'rowData': editingRowData,
            }

            console.log("Request to send:", requestTosend)

            const formData = new FormData();

            formData.append('state', editingRowData.state);
            formData.append('city', editingRowData.city);
            formData.append('zip', editingRowData.zip);
            formData.append('county', editingRowData.county);
            formData.append('street_address', editingRowData.street_address);
            formData.append('formatted_address', editingRowData.formatted_address);
            formData.append('row_id', id);

            await axiosInstance.post('/api/edit-row/', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            })

            await fetchProcessedData(requestId);
            setEditingRowId(null);
            setEditingRowData(null);

        } catch (error) {
            console.error('Error saving changes:', error);
        }
    };


    const handleTabChange = (event: React.SyntheticEvent, newValue: string) => {
        setTabValue(newValue);
    };



    const handleDownloadClose = () => {
        setAnchorEl(null);
    };

    const handleMarkAsUnmatched = async (id: string) => {
        try {
            await axiosInstance.get(`/api/set_status_false/${id}`)
            await fetchProcessedData(requestId);
        } catch (error) {
            console.error('Error marking as unmatched:', error);
        }
    }

    const handleRetry = async (id: string) => {
        console.log("Retrying:", id)
        try {
            setIsLoading(true);
            const stateLabel = state?.label || "None";
            const cityValue = city?.value || "None";
            const countyValue = county?.value || "None";
            await axiosInstance.get(`/api/update-address/${id}/${stateLabel}/${countyValue}/${cityValue}`)
            await fetchProcessedData(requestId);
        } catch (error) {
            console.error('Error retrying:', error);
        } finally {
            setIsLoading(false);
        }
    }

    const handleViewMap = async (address: string) => {
        try {
            // const response = await axiosInstance.get(`/geocode/${encodeURIComponent(address)}`);
            // const { lat, lng } = response.data;
            const mockLocation = { lat: 0, lng: 0, address };
            setSelectedLocation(mockLocation);
            setMapOpen(true);
            setOpenLeftSidebar(false);
        } catch (error) {
            console.error('Error getting coordinates:', error);
            toast.error('Failed to load map location');
        }
    };

    // Calculate paginated data
    const getPaginatedData = (dataArray: RowData[]) => {
        return dataArray.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
    };

    return (
        <Paper elevation={3} sx={{ p: 3 }}>
            <Box sx={{ width: '100%' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                    <Typography variant="h6">Processing Results</Typography>

                    <Button
                        variant="contained"
                        startIcon={<FileDownloadIcon />}
                        onClick={handleDownloadClick}
                    >
                        Download
                    </Button>
                    <Menu
                        anchorEl={anchorEl}
                        open={open}
                        onClose={handleDownloadClose}
                    >
                        <MenuItem onClick={handleExcelExport}>
                            <TableViewIcon sx={{ mr: 1 }} /> Export to Excel
                        </MenuItem>
                        <MenuItem onClick={handleCsvExport}>
                            <TableViewIcon sx={{ mr: 1 }} /> Export to CSV
                        </MenuItem>
                        <MenuItem onClick={handlePdfExport}>
                            <PictureAsPdfIcon sx={{ mr: 1 }} /> Export to PDF
                        </MenuItem>
                        <MenuItem onClick={handlePrint}>
                            <PrintIcon sx={{ mr: 1 }} /> Print
                        </MenuItem>
                    </Menu>
                </Box>

                <TabContext value={tabValue}>
                    <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                        <TabList onChange={handleTabChange}>
                            <Tab
                                label={`Matched Locations (${data.correct.length})`}
                                value="1"
                            />
                            <Tab
                                label={`Unmatched Locations (${data.error.length})`}
                                value="2"
                            />
                        </TabList>
                    </Box>

                    <TabPanel value="1">
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>#</TableCell>
                                        <TableCell>Address</TableCell>
                                        <TableCell>Street</TableCell>
                                        <TableCell>State</TableCell>
                                        <TableCell>City</TableCell>
                                        <TableCell>ZIP</TableCell>
                                        <TableCell>County</TableCell>
                                        <TableCell>Actions</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {getPaginatedData(data.correct).map((row, index) => (
                                        <TableRow key={row.id}>
                                            <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                                            <TableCell>
                                                {editingRowId === row.id ? (
                                                    <TextField
                                                        fullWidth
                                                        value={editingRowData?.formatted_address || ''}
                                                        onChange={(e) => setEditingRowData(prev =>
                                                            prev ? { ...prev, formatted_address: e.target.value } : null
                                                        )}
                                                    />
                                                ) : row.formatted_address}
                                            </TableCell>
                                            <TableCell>
                                                {editingRowId === row.id ? (
                                                    <TextField
                                                        fullWidth
                                                        value={editingRowData?.street_address || ''}
                                                        onChange={(e) => setEditingRowData(prev =>
                                                            prev ? { ...prev, street_address: e.target.value } : null
                                                        )}
                                                    />
                                                ) : row.street_address}
                                            </TableCell>
                                            <TableCell>
                                                {editingRowId === row.id ? (
                                                    <TextField
                                                        fullWidth
                                                        value={editingRowData?.state || ''}
                                                        onChange={(e) => setEditingRowData(prev =>
                                                            prev ? { ...prev, state: e.target.value } : null
                                                        )}
                                                    />
                                                ) : row.state}
                                            </TableCell>
                                            <TableCell>
                                                {editingRowId === row.id ? (
                                                    <TextField
                                                        fullWidth
                                                        value={editingRowData?.city || ''}
                                                        onChange={(e) => setEditingRowData(prev =>
                                                            prev ? { ...prev, city: e.target.value } : null
                                                        )}
                                                    />
                                                ) : row.city || ''}
                                            </TableCell>
                                            <TableCell>
                                                {editingRowId === row.id ? (
                                                    <TextField
                                                        fullWidth
                                                        value={editingRowData?.zip || ''}
                                                        onChange={(e) => setEditingRowData(prev =>
                                                            prev ? { ...prev, zip: e.target.value } : null
                                                        )}
                                                    />
                                                ) : row.zip || ''}
                                            </TableCell>
                                            <TableCell>
                                                {editingRowId === row.id ? (
                                                    <TextField
                                                        fullWidth
                                                        value={editingRowData?.county || ''}
                                                        onChange={(e) => setEditingRowData(prev =>
                                                            prev ? { ...prev, county: e.target.value } : null
                                                        )}
                                                    />
                                                ) : row.county || ''}
                                            </TableCell>
                                            <TableCell>
                                                <Stack direction="row" spacing={1}>
                                                    {editingRowId === row.id ? (
                                                        <>
                                                            <Tooltip title="Save">
                                                                <IconButton
                                                                    color="primary"
                                                                    onClick={() => handleSaveClick(row.id)}
                                                                >
                                                                    <SaveIcon />
                                                                </IconButton>
                                                            </Tooltip>
                                                            <Tooltip title="Cancel">
                                                                <IconButton
                                                                    color="error"
                                                                    onClick={handleCancelEdit}
                                                                >
                                                                    <ErrorOutlineIcon />
                                                                </IconButton>
                                                            </Tooltip>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Tooltip title="Mark as Unmatched">
                                                                <IconButton
                                                                    color="error"
                                                                    onClick={() => handleMarkAsUnmatched(row.id)}
                                                                >
                                                                    <ErrorOutlineIcon />
                                                                </IconButton>
                                                            </Tooltip>
                                                            <Tooltip title="Edit">
                                                                <IconButton
                                                                    color="primary"
                                                                    onClick={() => handleEditClick(row)}
                                                                >
                                                                    <EditIcon />
                                                                </IconButton>
                                                            </Tooltip>
                                                            <Tooltip title="View Map">
                                                                <IconButton
                                                                    color="primary"
                                                                    onClick={() => handleViewMap(row.formatted_address)}
                                                                >
                                                                    <MapIcon />
                                                                </IconButton>
                                                            </Tooltip>
                                                        </>
                                                    )}
                                                </Stack>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                            <TablePagination
                                component="div"
                                count={data.correct.length}
                                page={page}
                                onPageChange={handleChangePage}
                                rowsPerPage={rowsPerPage}
                                onRowsPerPageChange={handleChangeRowsPerPage}
                                rowsPerPageOptions={[5, 10, 25, 50]}
                                sx={{
                                    borderTop: '1px solid',
                                    borderColor: 'divider',
                                }}
                            />
                        </TableContainer>
                    </TabPanel>

                    <TabPanel value="2">
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>#</TableCell>
                                        <TableCell>Address</TableCell>
                                        <TableCell>Street</TableCell>
                                        <TableCell>State</TableCell>
                                        <TableCell>City</TableCell>
                                        <TableCell>ZIP</TableCell>
                                        <TableCell>County</TableCell>
                                        <TableCell>Actions</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {getPaginatedData(data.error).map((row, index) => (
                                        <TableRow key={row.id}>
                                            <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                                            <TableCell>{editingRowId === row.id ? (
                                                <TextField
                                                    fullWidth
                                                    value={editingRowData?.formatted_address || ''}
                                                    onChange={(e) => setEditingRowData(prev =>
                                                        prev ? { ...prev, formatted_address: e.target.value } : null
                                                    )}
                                                />
                                            ) : row.formatted_address}</TableCell>
                                            <TableCell>{editingRowId === row.id ? (
                                                <TextField
                                                    fullWidth
                                                    value={editingRowData?.street_address || ''}
                                                    onChange={(e) => setEditingRowData(prev =>
                                                        prev ? { ...prev, street_address: e.target.value } : null
                                                    )}
                                                />
                                            ) : row.street_address}</TableCell>
                                            <TableCell>{editingRowId === row.id ? (
                                                <TextField
                                                    fullWidth
                                                    value={editingRowData?.state || ''}
                                                    onChange={(e) => setEditingRowData(prev =>
                                                        prev ? { ...prev, state: e.target.value } : null
                                                    )}
                                                />
                                            ) : row.state}</TableCell>
                                            <TableCell>{editingRowId === row.id ? (
                                                <TextField
                                                    fullWidth
                                                    value={editingRowData?.city || ''}
                                                    onChange={(e) => setEditingRowData(prev =>
                                                        prev ? { ...prev, city: e.target.value } : null
                                                    )}
                                                />
                                            ) : row.city}</TableCell>
                                            <TableCell>{editingRowId === row.id ? (
                                                <TextField
                                                    fullWidth
                                                    value={editingRowData?.zip || ''}
                                                    onChange={(e) => setEditingRowData(prev =>
                                                        prev ? { ...prev, zip: e.target.value } : null
                                                    )}
                                                />
                                            ) : row.zip}</TableCell>
                                            <TableCell>{editingRowId === row.id ? (
                                                <TextField
                                                    fullWidth
                                                    value={editingRowData?.county || ''}
                                                    onChange={(e) => setEditingRowData(prev =>
                                                        prev ? { ...prev, county: e.target.value } : null
                                                    )}
                                                />
                                            ) : row.county}</TableCell>
                                            <TableCell>
                                                <Stack direction="row" spacing={1}>
                                                    {editingRowId === row.id ? (
                                                        <>
                                                            <Tooltip title="Save">
                                                                <IconButton
                                                                    color="primary"
                                                                    onClick={() => handleSaveClick(row.id)}
                                                                >
                                                                    <SaveIcon />
                                                                </IconButton>
                                                            </Tooltip>
                                                            <Tooltip title="Cancel">
                                                                <IconButton
                                                                    color="error"
                                                                    onClick={handleCancelEdit}
                                                                >
                                                                    <ErrorOutlineIcon />
                                                                </IconButton>
                                                            </Tooltip>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Tooltip title="Retry">
                                                                <IconButton
                                                                    color="primary"
                                                                    onClick={() => handleRetry(row.id)}
                                                                >
                                                                    <RefreshIcon />
                                                                </IconButton>
                                                            </Tooltip>
                                                            <Tooltip title="Edit">
                                                                <IconButton
                                                                    color="primary"
                                                                    onClick={() => handleEditClick(row)}
                                                                >
                                                                    <EditIcon />
                                                                </IconButton>
                                                            </Tooltip>
                                                            <Tooltip title="View Map">
                                                                <IconButton
                                                                    color="primary"
                                                                    onClick={() => handleViewMap(row.formatted_address)}
                                                                >
                                                                    <MapIcon />
                                                                </IconButton>
                                                            </Tooltip>
                                                        </>
                                                    )}
                                                </Stack>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                            <TablePagination
                                component="div"
                                count={data.error.length}
                                page={page}
                                onPageChange={handleChangePage}
                                rowsPerPage={rowsPerPage}
                                onRowsPerPageChange={handleChangeRowsPerPage}
                                rowsPerPageOptions={[5, 10, 25, 50]}
                                sx={{
                                    borderTop: '1px solid',
                                    borderColor: 'divider',
                                }}
                            />
                        </TableContainer>
                    </TabPanel>
                </TabContext>
            </Box>
            <MapDrawer mapOpen={mapOpen} setMapOpen={setMapOpen} selectedLocation={selectedLocation} />
        </Paper>
    )
}

export default ResultTable;
