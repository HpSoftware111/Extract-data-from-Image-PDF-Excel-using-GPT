import * as React from 'react';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import { Box } from '@mui/material';
import Image from './Image';
import Text from './Text';
import { ICONS } from '../utils';
import { pointer } from '../utils/tailwind.custom.styles';
import styled from '@emotion/styled';
import { Id } from '../types';

const StyledAutoComplete = styled(Autocomplete)({
    '& .MuiAutocomplete-inputRoot': {
      minWidth: '200px',
      maxWidth: '500px',
      height: '40px',
    },
    '& .MuiFilledInput-root': {
      borderRadius: '8px',
      maxHeight: '40px',
      paddingTop: '0',
      overflow: 'auto',
      border: '1px solid #DDDDE4',
      backgroundColor: 'white'
    },
    "& .MuiFilledInput-underline:before": {
      borderBottom: "none", 
    },
    "& .MuiFilledInput-underline:hover:not(.Mui-disabled):before": {
      borderBottom: "none", 
    },
    "& .MuiFilledInput-underline:after": {
      borderBottom: "none", 
    },
    '& .MuiFilledInput-root:hover': {
      backgroundColor: 'white',
      borderColor: 'gray'
    },
    '& .MuiFilledInput-root.Mui-focused': {
      backgroundColor: 'white',
      borderWidth: 1,
      borderColor: '#82C441 !important',
    },
})

interface SelectProps {
  sourceData: any[],
  getItems: (value: string[]) => void,
  defaultValueId: Id,
}

const MultiSelectMui: React.FC<SelectProps> = (props) => {

  const { sourceData = [], getItems, defaultValueId } = props
  const [values, setValues] = React.useState<any[]>([])
  const [availableOptions, setAvailableOptions] = React.useState<any[]>([])
  React.useEffect(() => {
    if (availableOptions.length === 0 && values.length === 0) {
      setAvailableOptions(sourceData)
    } else if (values.length === 0 && sourceData.length !== 0 && defaultValueId) {
      const defaultValue = sourceData.find(item => item.value === parseInt(defaultValueId.toString())).title
      setValues(val => [...val || [], defaultValue])
    }
  }, [sourceData, values])

  React.useEffect(() => {
    const temp = [];
    const defaultValue = sourceData?.find(item => item?.value === parseInt(defaultValueId?.toString()))?.title
    temp.push(defaultValue)
    setValues(temp)
    getItems(temp)
  }, [defaultValueId])

  const handleChange = (event: any, data: any) => {
    setValues(data)
    getItems(data)
    const temp = sourceData.filter(val => data.includes(val.title) !== true)
    setAvailableOptions(temp)
  }

  const removeItem = (item: any) => {
    const newValues = values.filter(val => val !== item)
    setValues(newValues)
    getItems(newValues)
    const addItem = sourceData.find(val => val.title === item)
    setAvailableOptions([...availableOptions, addItem])
  }

  return (
    <StyledAutoComplete
      multiple
      id="tags-filled"
      className='flex flex-1 !min-w-[200px]'
      options={availableOptions.map((option) => option.title)}
      freeSolo
      onChange={handleChange}
      value={values}
      renderTags={(value) =>
        value.map((option, index) => {
          return (
            <Box key={index} className=" mx-[2px] px-2 h-8 select-none bg-orange-opacity flex flex-row rounded-full items-center  hover:bg-gray-50 hover:shadow-multi-btn duration-long">
              <Text title={option} kind="comment" classes={" text-orange-primary !font-semibold"} />
              <Box onClick={() => removeItem(option)} className={`${pointer} hover:bg-gray-100 rounded-full duration-long`}>
                <Image source={ICONS.closeRed} />
              </Box>
            </Box>
          );
        })
      }
      renderInput={(params) => (
        <TextField
          {...params}
          variant="filled"
          placeholder="Search for hotels..."
          className='!min-w-[200px]'
        />
      )}
    />

  );
}

export default MultiSelectMui