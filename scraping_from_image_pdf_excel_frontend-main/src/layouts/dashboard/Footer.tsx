import { Box } from '@mui/material';
import { Text } from '../../components';

const Footer = () => {
  return (
    <Box className='h-[41px] min-h-[41px] border-t !bg-card-component !flex !flex-row !items-center !justify-center z-[1201]'>
        <Text
          classes='flex text-gray-500 w-fit !text-xs'
          kind={"bold-comment"}
          title='© 2025 PropertyParse'
        />
    </Box>
  );
}

export default Footer;
