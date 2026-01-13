import { useEffect, useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Stack,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import LinearProgress, { linearProgressClasses } from '@mui/material/LinearProgress';
import 'jspdf-autotable';
import { UserOptions } from 'jspdf-autotable';
// Add this type declaration to extend jsPDF
declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: UserOptions) => jsPDF;
  }
}

// Components
import Page from '../../components/Page';
import useResponsive from '../../hooks/useResponsive';

// Data
import citiesJson from '../../assets/data.json';
import countiesJson from '../../assets/counties_list.json';
import statesJson from '../../assets/states_json.json';

// API
import axiosInstance from '../../axios/axiosInstance';
import ResultTable from '../../sections/dashboard/handle-file/ResultTable';
import { RowData, RequestId } from '../../types/result-table';
import { LocationOption } from '../../types/result-table';
import FileAndDataUploadSection from '../../sections/dashboard/handle-file/FileAndDataUploadSection';

// Styled Components
const BorderLinearProgress = styled(LinearProgress)(({ theme }) => ({
  height: 10,
  borderRadius: 5,
  [`&.${linearProgressClasses.colorPrimary}`]: {
    backgroundColor: theme.palette.grey[200],
  },
  [`& .${linearProgressClasses.bar}`]: {
    borderRadius: 5,
    backgroundColor: theme.palette.primary.main,
  },
}));

const HandleFile = () => {
  const isMobile = useResponsive('down', 'sm');

  // State
  const [file, setFile] = useState<File | null>(null);
  const [state, setState] = useState<LocationOption | null>(null);
  const [county, setCounty] = useState<LocationOption | null>(null);
  const [city, setCity] = useState<LocationOption | null>(null);
  const [progress, setProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState<{
    correct: RowData[];
    error: RowData[];
  }>({ correct: [], error: [] });
  const [requestId, setRequestId] = useState<RequestId>(null);

  useEffect(() => {
    console.log({ file })
  }, [file])

  // Options for dropdowns
  const stateOptions = Object.entries(statesJson).map(([shortcode, longName]) => ({
    value: longName,
    label: shortcode,
  }));

  const countyOptions = state
    ? countiesJson
      .filter((item) => item.State.toLowerCase() === state.value.toLowerCase())
      .map((item) => ({ value: item.County, label: item.County }))
    : [];

  const cityOptions = state
    ? Object.entries(citiesJson)
      .filter(([stateName]) => stateName.toLowerCase() === state.value.toLowerCase())
      .flatMap(([, cities]) => cities.map((city) => ({ value: city, label: city })))
    : [];

  // Handlers
  const handleSubmit = async () => {
    if (!file) return;

    setIsLoading(true);

    // Reset all states
    setData({ correct: [], error: [] });
    setProgress(0);

    try {
      // Create form data
      const formData = new FormData();
      formData.append('file', file);
      if (state) formData.append('state', state.value);
      if (county) formData.append('county', county.value);
      if (city) formData.append('city', city.value);
      if (state) formData.append('stateShort', state.label);

      // Upload file
      const { data } = await axiosInstance.post('/api/upload/file/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      setRequestId(data.request_id);

      const abortController = new AbortController();

      const pollProgress = async () => {
        try {
          const response = await axiosInstance.get(`/api/progress/${data.request_id}`, {
            signal: abortController.signal,
            headers: {
              'Cache-Control': 'no-cache',
              'Pragma': 'no-cache'
            }
          });

          const progressData = response.data;
          console.log("Progress Response:", progressData);

          setProgress(progressData.progress);

          if (progressData.progress === 100) {
            await fetchProcessedData(data.request_id);
            setIsLoading(false);
            return true; // Polling complete
          }
          return false; // Continue polling
        } catch (error: any) {
          if (error.name === 'AbortError') {
            console.log('Progress polling aborted');
            return true;
          }
          console.error('Error polling progress:', error);
          return false;
        }
      };
      // Poll for progress
      const poll = async () => {
        while (!await pollProgress()) {
          await new Promise(resolve => setTimeout(resolve, 2500));
        }
      };

      // Start polling
      poll().catch(console.error);
      // Cleanup function
      return () => {
        abortController.abort();
      };
    } catch (error) {
      console.error('Error:', error);
      setIsLoading(false);
    }
  };

  const fetchProcessedData = async (request_id: RequestId) => {
    if (!request_id) return;

    try {
      const { data } = await axiosInstance.get(`/api/get_processed_data/${request_id}`);
      // const { data } = await axiosInstance.get(`/get_processed_data/${request_id}/${state}/${county}/${city}`);

      console.log("Processed Data:", data);

      const correctData = data.data.filter((item: RowData) => {
        const statusOk = item.status === 'true';

        const stateMatch =
          !state || item.state?.toLowerCase().trim() === state.label.toLowerCase().trim();
        const cityMatch =
          !city || item.city?.toLowerCase().trim() === city.label.toLowerCase().trim();
        const countyMatch =
          !county || item.county?.toLowerCase().trim() === county.label.toLowerCase().trim();

        return statusOk && stateMatch && cityMatch && countyMatch;
      });
      console.log("Correct Data", correctData);
      const errorData = data.data.filter((item: RowData) => {
        const statusOk = item.status === 'true';

        const stateMatch =
          !state || item.state?.toLowerCase().trim() === state.label.toLowerCase().trim();
        const cityMatch =
          !city || item.city?.toLowerCase().trim() === city.label.toLowerCase().trim();
        const countyMatch =
          !county || item.county?.toLowerCase().trim() === county.label.toLowerCase().trim();

        // Negate the correct condition
        return !(statusOk && stateMatch && cityMatch && countyMatch);
      });
      console.log("Error Data", errorData);
      setData({
        correct: correctData,
        error: errorData
      });
    } catch (error) {
      console.error('Error fetching processed data:', error);
    }
  };

  useEffect(() => {
    console.log("Data:", data)
  }, [data]);
  return (
    <Page title="Handle File">
      <Container
        data-aos={!isMobile ? 'fade-left' : 'fade-up'}
        className="!max-w-full !px-4 !h-full py-4"
      >
        <Stack spacing={3}>
          <Typography variant="h4">Address Parser</Typography>

          <FileAndDataUploadSection
            file={file}
            setFile={setFile}
            state={state}
            setState={setState}
            county={county}
            setCounty={setCounty}
            city={city}
            setCity={setCity}
            stateOptions={stateOptions}
            countyOptions={countyOptions}
            cityOptions={cityOptions}
            isLoading={isLoading}
            onSubmit={handleSubmit}
          />

          {progress > 0 && (
            <Box sx={{ width: '100%', marginTop: 2, position: 'relative' }}>
              {/* Progress Bar */}
              <BorderLinearProgress
                variant="determinate"
                color="secondary"
                value={progress}
                sx={{
                  height: 8,
                  borderRadius: 4,
                  '& .MuiLinearProgress-bar': {
                    borderRadius: 4,
                  }
                }}
              />

              {/* Progress Status */}
              <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}>
                <Typography variant="body2" color="text.secondary">
                  {progress}% Complete
                </Typography>
              </Box>
            </Box>
          )}

          {(data.correct.length > 0 || data.error.length > 0) && (
            <ResultTable
              data={data}
              requestId={requestId}
              fetchProcessedData={fetchProcessedData}
              setIsLoading={setIsLoading}
              isLoading={isLoading}
              state={state}
              city={city}
              county={county}
            />
          )}
        </Stack>
      </Container>
    </Page>
  );
}

export default HandleFile;