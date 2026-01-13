import { Box } from "@mui/material";
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from "@mui/x-date-pickers";
import dayjs from "dayjs";

interface CustomDatePickerProps {
  selectedDate: any | null;
  ticketCreatedAt: any;
  onChange: (date: any | null) => void;
}


const CustomDatePicker = (props: CustomDatePickerProps) => {
  const { selectedDate, onChange, ticketCreatedAt } = props;

  return (
    <Box>
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <DemoContainer
          components={[
            'DatePicker',
            'MobileDatePicker',
            'DesktopDatePicker',
            'StaticDatePicker',
          ]}
        >
          <DatePicker
            value={selectedDate}
            onChange={onChange}
            defaultValue={dayjs(ticketCreatedAt)}
            disablePast
            sx={{
              '& .MuiOutlinedInput-root': {
                '&.Mui-focused fieldset': {
                  borderWidth: 1,
                  borderColor: '#82C441',
                },
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#7c7c7c52 !important'
                }
              },
            }}
          />
        </DemoContainer>
      </LocalizationProvider>
    </Box>
  );
}

export default CustomDatePicker