import { useState, useCallback } from 'react';
import {
  Box,
  Paper,
  Stack,
  Typography,
  Autocomplete,
  TextField,
  IconButton,
  styled
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { LocationOption } from '../../../types/result-table';

const UploadCard = styled(Box)(({ theme }) => ({
  border: `2px dashed ${theme.palette.grey[300]}`,
  borderRadius: '12px',
  padding: theme.spacing(3),
  backgroundColor: theme.palette.background.paper,
  transition: 'all 0.3s ease-in-out',
  cursor: 'pointer',
  '&:hover': {
    borderColor: theme.palette.primary.main,
    backgroundColor: theme.palette.grey[50],
  },
}));

const PreviewBox = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(2),
  padding: theme.spacing(2),
  borderRadius: '8px',
  backgroundColor: theme.palette.grey[50],
  marginTop: theme.spacing(2),
}));

interface FileAndDataUploadSectionProps {
  file: File | null;
  setFile: (file: File | null) => void;
  state: LocationOption | null;
  setState: (state: LocationOption | null) => void;
  county: LocationOption | null;
  setCounty: (county: LocationOption | null) => void;
  city: LocationOption | null;
  setCity: (city: LocationOption | null) => void;
  stateOptions: LocationOption[];
  countyOptions: LocationOption[];
  cityOptions: LocationOption[];
  isLoading: boolean;
  onSubmit: () => void;
}

const FileAndDataUploadSection = ({
  file,
  setFile,
  state,
  setState,
  county,
  setCounty,
  city,
  setCity,
  stateOptions,
  countyOptions,
  cityOptions,
  isLoading,
  onSubmit
}: FileAndDataUploadSectionProps) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      setFile(droppedFile);
    }
  }, [setFile]);

  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files?.[0]) {
      setFile(event.target.files[0]);
    }
  }, [setFile]);

  const FileUploadCard = () => (
    <Stack spacing={2} className="flex-1">
      <input
        type="file"
        onChange={handleFileChange}
        accept=".csv,.xlsx,.xls,.jpg,.png,.JPG,.PNG,.pdf"
        style={{ display: 'none' }}
        id="file-upload"
      />
      <label htmlFor="file-upload" style={{ width: '100%' }}>
        <UploadCard
          onDragEnter={handleDragEnter}
          onDragOver={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          sx={{
            backgroundColor: isDragging ? 'grey.100' : 'background.paper',
            borderColor: isDragging ? 'primary.main' : 'grey.300'
          }}
        >
          <Stack spacing={2} alignItems="center">
            <CloudUploadIcon sx={{ fontSize: 48, color: 'primary.main' }} />
            <Typography variant="h6" color="textSecondary" align="center">
              Drop your file here or click to browse
            </Typography>
            <Typography variant="body2" color="textSecondary" align="center">
              Supports: CSV, Excel, JPG, PNG, PDF
            </Typography>
          </Stack>
        </UploadCard>
      </label>

      {file && (
        <PreviewBox>
          <InsertDriveFileIcon color="primary" />
          <Box sx={{ flex: 1 }}>
            <Typography variant="body2" noWrap>
              {file.name}
            </Typography>
            <Typography variant="caption" color="textSecondary">
              {file.size < 1024 * 1024
                ? `${(file.size / 1024).toFixed(2)} KB`
                : `${(file.size / 1024 / 1024).toFixed(2)} MB`
              }
            </Typography>
          </Box>
          <IconButton
            size="small"
            onClick={() => setFile(null)}
            sx={{ color: 'error.main' }}
          >
            <DeleteOutlineIcon />
          </IconButton>
        </PreviewBox>
      )}
    </Stack>
  );

  return (
    <Paper elevation={3} sx={{ p: 3 }}>
      <Stack>
        <Stack spacing={3} direction="row">
          <FileUploadCard />
          <Stack spacing={2} className="flex-1">
            <Autocomplete
              options={stateOptions}
              value={state}
              onChange={(_, newValue) => setState(newValue)}
              renderInput={(params) => <TextField {...params} label="State" />}
            />

            <Autocomplete
              options={countyOptions}
              value={county}
              onChange={(_, newValue) => { setCounty(newValue); console.log(county) }}
              disabled={!state}
              renderInput={(params) => <TextField {...params} label="County" />}
            />

            <Autocomplete
              options={cityOptions}
              value={city}
              onChange={(_, newValue) => setCity(newValue)}
              disabled={!state}
              renderInput={(params) => <TextField {...params} label="City" />}
            />
            <Stack>
              <LoadingButton
                loading={isLoading}
                variant="contained"
                onClick={onSubmit}
                disabled={!file}
                fullWidth
                sx={{
                  height: 56,
                  borderRadius: '8px',
                  textTransform: 'none',
                  fontSize: '1rem'
                }}
              >
                Process File
              </LoadingButton>
            </Stack>
          </Stack>
        </Stack>
      </Stack>
    </Paper>
  );
};

export default FileAndDataUploadSection;