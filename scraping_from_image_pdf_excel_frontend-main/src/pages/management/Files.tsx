import { useState, useEffect, Fragment } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Stack,
  IconButton,
  Collapse,
  Menu,
  MenuItem,
} from '@mui/material';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import SortIcon from '@mui/icons-material/Sort';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import MoreVertIcon from '@mui/icons-material/MoreVert';

// Components
import Page from '../../components/Page';
import supabase from '../../utils/supabase';
import axiosInstance from '../../axios/axiosInstance';
import LoadingScreen from '../../components/LoadingScreen';

// Types
type DataItem = {
  request_id: string;
  filename: string;
  status: string;
  created_at: string;
  formatted_address: string;
  street_address: string;
  state: string;
  city: string;
  zip: string;
  county: string;
  [key: string]: any;
};

type GroupedData = {
  filename: string;
  correctData: DataItem[];
  errorData: DataItem[];
};

export default function Files() {
  const [dataByRequestId, setDataByRequestId] = useState<{ [key: string]: GroupedData }>({});
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [activeRequestId, setActiveRequestId] = useState<string | null>(null);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      await axiosInstance.get('get_all_data/')
        .then((res) => {
          setIsLoading(false);
          const groupedData = res.data.data.reduce((acc: { [key: string]: GroupedData }, item: DataItem) => {
            const { request_id, status, filename } = item;
            if (!acc[request_id]) acc[request_id] = { filename, correctData: [], errorData: [] };
            if (status === 'true') {
              acc[request_id].correctData.push(item);
            } else {
              acc[request_id].errorData.push(item);
            }
            return acc;
          }, {});
          setDataByRequestId(groupedData);
        })
        .catch((err) => {
          console.log(err);
        })
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadCsv = (data: DataItem[], filename: string) => {
    const headers = ['#', 'Address', 'Street address', 'State', 'City', 'ZIP', 'County'];
    const rows = data.map((row, index) => [
      index + 1,
      row.formatted_address,
      row.street_address,
      row.state,
      row.city,
      row.zip,
      row.county,
    ].map(value => `"${value || ''}"`));

    const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadSkipTrace = async (requestId: string) => {
    try {
      const { data, error } = await supabase
        .from('skip_trace_results')
        .select('url')
        .eq('request_id', requestId)
        .single();

      if (error) throw error;
      if (data?.url) {
        window.open(data.url, '_blank');
      } else {
        alert('Skip Trace file not found for this document.');
      }
    } catch (error) {
      console.error('Error fetching Skip Trace URL:', error);
      alert('An error occurred while fetching the Skip Trace file.');
    }
  };

  const handleDownloadPropertyAttributes = async (requestId: string) => {
    try {
      const { data, error } = await supabase
        .from('property_attributes')
        .select('url')
        .eq('request_id', requestId)
        .single();

      if (error) throw error;
      if (data?.url) {
        window.open(data.url, '_blank');
      } else {
        alert('Property Attributes file not found for this document.');
      }
    } catch (error) {
      console.error('Error fetching Property Attributes URL:', error);
      alert('An error occurred while fetching the Property Attributes file.');
    }
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, requestId: string) => {
    setAnchorEl(event.currentTarget);
    setActiveRequestId(requestId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setActiveRequestId(null);
  };

  const sortedData = Object.entries(dataByRequestId).sort(([, a], [, b]) => {
    const dateA = new Date(a.correctData[0]?.created_at || a.errorData[0]?.created_at).getTime();
    const dateB = new Date(b.correctData[0]?.created_at || b.errorData[0]?.created_at).getTime();
    return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
  });

  return (
    <Page title="Files">
      <Container maxWidth={false} sx={{ py: 3 }}>
        <Stack spacing={3}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h4">File History</Typography>
            <Button
              startIcon={<SortIcon />}
              onClick={() => setSortOrder(prev => prev === 'newest' ? 'oldest' : 'newest')}
            >
              Sort by {sortOrder === 'newest' ? 'Oldest' : 'Newest'}
            </Button>
          </Box>

          {isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
              <LoadingScreen isFullScreen={true} />
            </Box>
          ) : (
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell />
                    <TableCell>Filename</TableCell>
                    <TableCell>Upload Date</TableCell>
                    <TableCell>Correct Records</TableCell>
                    <TableCell>Error Records</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {sortedData.map(([requestId, data], index) => (
                    <Fragment key={index}>
                      <TableRow key={requestId}>
                        <TableCell>
                          <IconButton
                            size="small"
                            onClick={() => setExpandedId(expandedId === requestId ? null : requestId)}
                          >
                            {expandedId === requestId ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                          </IconButton>
                        </TableCell>
                        <TableCell>{data.filename}</TableCell>
                        <TableCell>
                          {data.correctData[0] && new Date(data.correctData[0].created_at).toLocaleString()}
                        </TableCell>
                        <TableCell>{data.correctData.length}</TableCell>
                        <TableCell>{data.errorData.length}</TableCell>
                        <TableCell align="right">
                          <IconButton
                            size="small"
                            onClick={(event) => handleMenuOpen(event, requestId)}
                          >
                            <MoreVertIcon />
                          </IconButton>
                          <Menu
                            anchorEl={anchorEl}
                            open={Boolean(anchorEl) && activeRequestId === requestId}
                            onClose={handleMenuClose}
                          >
                            <MenuItem 
                              onClick={() => {
                                handleDownloadCsv(data.correctData, `${data.filename}_correct.csv`);
                                handleMenuClose();
                              }}
                            >
                              <FileDownloadIcon sx={{ mr: 1 }} fontSize="small" />
                              Download Correct
                            </MenuItem>
                            <MenuItem 
                              onClick={() => {
                                handleDownloadCsv(data.errorData, `${data.filename}_error.csv`);
                                handleMenuClose();
                              }}
                            >
                              <FileDownloadIcon sx={{ mr: 1 }} fontSize="small" />
                              Download Errors
                            </MenuItem>
                            <MenuItem 
                              onClick={() => {
                                handleDownloadSkipTrace(requestId);
                                handleMenuClose();
                              }}
                            >
                              <FileDownloadIcon sx={{ mr: 1 }} fontSize="small" />
                              Download Skip Trace
                            </MenuItem>
                            <MenuItem 
                              onClick={() => {
                                handleDownloadPropertyAttributes(requestId);
                                handleMenuClose();
                              }}
                            >
                              <FileDownloadIcon sx={{ mr: 1 }} fontSize="small" />
                              Download Properties
                            </MenuItem>
                          </Menu>
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
                          <Collapse in={expandedId === requestId} timeout="auto" unmountOnExit>
                            <Box sx={{ margin: 2 }}>
                              <Typography variant="h6" gutterBottom>
                                Correct Records
                              </Typography>
                              <Table size="small">
                                <TableHead>
                                  <TableRow>
                                    <TableCell>#</TableCell>
                                    <TableCell>Address</TableCell>
                                    <TableCell>Street</TableCell>
                                    <TableCell>State</TableCell>
                                    <TableCell>City</TableCell>
                                    <TableCell>ZIP</TableCell>
                                    <TableCell>County</TableCell>
                                  </TableRow>
                                </TableHead>
                                <TableBody>
                                  {data.correctData.map((row, index) => (
                                    <TableRow key={row.id}>
                                      <TableCell>{index + 1}</TableCell>
                                      <TableCell>{row.formatted_address}</TableCell>
                                      <TableCell>{row.street_address}</TableCell>
                                      <TableCell>{row.state}</TableCell>
                                      <TableCell>{row.city}</TableCell>
                                      <TableCell>{row.zip}</TableCell>
                                      <TableCell>{row.county}</TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>

                              <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                                Error Records
                              </Typography>
                              <Table size="small">
                                <TableHead>
                                  <TableRow>
                                    <TableCell>#</TableCell>
                                    <TableCell>Address</TableCell>
                                    <TableCell>Street</TableCell>
                                    <TableCell>State</TableCell>
                                    <TableCell>City</TableCell>
                                    <TableCell>ZIP</TableCell>
                                    <TableCell>County</TableCell>
                                  </TableRow>
                                </TableHead>
                                <TableBody>
                                  {data.errorData.map((row, index) => (
                                    <TableRow key={row.id}>
                                      <TableCell>{index + 1}</TableCell>
                                      <TableCell>{row.formatted_address}</TableCell>
                                      <TableCell>{row.street_address}</TableCell>
                                      <TableCell>{row.state}</TableCell>
                                      <TableCell>{row.city}</TableCell>
                                      <TableCell>{row.zip}</TableCell>
                                      <TableCell>{row.county}</TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </Box>
                          </Collapse>
                        </TableCell>
                      </TableRow>
                    </Fragment>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Stack>
      </Container>
    </Page>
  );
}
