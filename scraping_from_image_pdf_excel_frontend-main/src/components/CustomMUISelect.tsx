import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';
import { FC, useState } from 'react';

interface Props {
  options: any[];
  selectedOption: any;
  changeSelectedOption: (val: any) => void;
  renderInputLabel?: string;
}

const CustomMUISelect: FC<Props> = (props) => {
  const { options, changeSelectedOption, selectedOption, renderInputLabel = 'Select Option' } = props;

  const [open, setOpen] = useState(false);

  const handleOptionClick = (e: any, option: any) => {

    changeSelectedOption(option);
    setOpen(false);
  };

  return (
    <Autocomplete
      id="country-select-demo"
      sx={{
        width: {
          xs: '100%',
          sm: 250,
          md: 300,
          lg: 350
        },
        '.MuiInputBase-root ': {
          height: '48px',
        },
        '.MuiAutocomplete-clearIndicator': {
          display: 'none'
        },
        '& .MuiOutlinedInput-root': {
          '& .MuiAutocomplete-input': {
            padding: '4.5px 4px 7.5px 5px',
          }
        }
      }}
      options={options}
      autoHighlight
      getOptionLabel={(option) => option.label}
      open={open}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      inputValue={selectedOption ? selectedOption.label : undefined}
      onChange={(e: any, val: any) => handleOptionClick(e, val)}
      renderOption={(props: any, option) => {
        const { key, ...optionProps } = props;
        return (
          <Box
            key={key}
            component="li"
            sx={{
              '& > img': { mr: 2, flexShrink: 0 },
              color: option?.color ?? 'black',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              display: 'block !important'
            }}
            {...optionProps}
          >
            {option.label}
          </Box>
        );
      }}
      renderInput={(params: any) => (
        <TextField
          {...params}
          label={renderInputLabel}
          sx={{
            '& .MuiFormLabel-root': {
              fontSize: 16,
              fontWeight: 400,
              color: 'black',
              top: -3,
            },
            '& .Mui-focused': {
              color: '#FF5400'
            },
          }}
          slotProps={{
            htmlInput: {
              ...params.inputProps,
              autoComplete: 'new-password',
            },
          }}
        />
      )}
    />
  );
}

export default CustomMUISelect;