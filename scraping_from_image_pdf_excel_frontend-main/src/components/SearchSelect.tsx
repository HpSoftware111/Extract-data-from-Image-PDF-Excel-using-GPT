import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';
import { FC, useEffect, useState } from 'react';
import { styled } from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import { getQueryFromUrl } from '../utils/helpers/urlParseHelper';

interface Option {
  label: string,
  value: any
}

interface searchSelectProps {
  dataOptions: Option[],
  queryName?: string,
  width?: any,
  setXValue?: (val: any) => void;
}

const StyledAutoComplete = styled(Autocomplete)(
  () => ({
    '.MuiInputBase-root ': {
      height: '48px'
    },
    '& .MuiInputLabel-root': {
      display: 'none'
    },
    '& .MuiFilledInput-root': {
      borderRadius: '8px',
      maxHeight: '40px',
      paddingTop: '0',
      overflow: 'auto',
      border: '1px solid #DDDDE4',
      backgroundColor: 'white'
    },
    '& .MuiAutocomplete-inputRoot::before': {
      border: ' gray solid 1px'
    },
    '& .MuiOutlinedInput-root': {
      padding: '0 10px',
      '&.Mui-focused fieldset': {
        borderColor: '#82C441',
        borderWidth: '1px'
      },
    },
  })
)

const SearchSelect: FC<searchSelectProps> = (props) => {
  const location = useLocation()
  const navigate = useNavigate()
  const pathname = location.pathname
  const { dataOptions, queryName = 'hotelId', setXValue } = props;

  const [value, setValue] = useState<Option>(
    dataOptions.length > 0 ? dataOptions[0] : { label: '', value: null }
  );


  const targetId = getQueryFromUrl(location.search)[queryName]
  const handleChange = (event: any, value: any) => {
    navigate(`${pathname}?${queryName}=${value.value}`)
    setValue(value)
    setXValue && setXValue(value);
  }

  useEffect(() => {
    if (targetId && dataOptions.length > 0) {
      const selectedOption = dataOptions.find(
        (item) => item.value === parseInt(targetId)
      );
      setValue(selectedOption || { label: '', value: null });

      setXValue && setXValue(selectedOption || { label: '', value: null });


    } else if (dataOptions.length > 0) {
      setValue(dataOptions[0]);

      setXValue && setXValue(dataOptions[0]);

    } else {
      setValue({ label: '', value: null });

      setXValue && setXValue({ label: '', value: null });

    }
  }, [targetId, dataOptions])

  const getIsOptionEqualToValue = (option: any, value: any) => {
    if (!value) return false;
    return option.value === value.value;
  };

  return (
    <StyledAutoComplete
      id="country-select-demo"
      sx={{
        width: {
          xs: '100%',
          sm: 250,
          md: 300,
          lg: 350
        },
      }}
      options={dataOptions}
      value={value}
      autoHighlight
      onChange={handleChange}
      isOptionEqualToValue={getIsOptionEqualToValue}
      getOptionLabel={(option: any) => option.label}
      renderOption={(props: any, option: any) => {
        const { key, ...optionProps } = props;
        return (
          <Box
            key={key}
            component="li"
            sx={{ '& > img': { mr: 2, flexShrink: 0 } }}
            {...optionProps}
          >
            {option.label}
          </Box>
        );
      }}
      renderInput={(params: any) => (
        <TextField
          {...params}
          hiddenLabel
          slotprops={{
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

export default SearchSelect