import { Box, FormControl, MenuItem, Select, SelectChangeEvent } from "@mui/material";
import Text from "./Text";

interface CustomDropdownSelectProps {
  data: any;
  label: string;
  selectedItem: string;
  onChange: (val: any) => void;
}



const CustomDropdownSelect = (props: CustomDropdownSelectProps) => {
  const { data, selectedItem, onChange, label } = props;

  const handleChange = (event: SelectChangeEvent) => {
    onChange(event.target.value as string);
  };

  return (
    <Box sx={{ minWidth: '100%' }}>
      <FormControl fullWidth>
        <Text
          title={label}
          kind='caption'
          classes='!text-semibold !mb-2'
        />
        <Select
          labelId="demo-simple-select-label"
          id="demo-simple-select"
          value={selectedItem}
          onChange={handleChange}
          sx={{
            '& .MuiOutlinedInput-input': {
              padding: '12.5px',
            },
            "&.MuiOutlinedInput-root": {
              "& fieldset": {
              },
              "&:hover fieldset": {
                borderColor: "#EAEAEA"
              },
              "&.Mui-focused fieldset": {
                borderColor: "#C1E2A0"
              }
            }
          }}
        >
          {data.map((item: any, index: number) => (
            <MenuItem value={item} key={`index-${index}`}>{item}</MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  );
}

export default CustomDropdownSelect;