import CircularProgress from '@mui/material/CircularProgress';
import { Box } from '@mui/material'
import Text from './Text';

interface LetterLoadingProps {
  classes?: string,
}

const LetterLoading = ({ classes }: LetterLoadingProps) => {

  return (
    <Box
      sx={{
        position: 'absolute',
        top: '0',
        left: '0',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        height: '100%',
        borderWidth: 1,
      }}
      className={`${"flex flex-row border-gray-100 justify-center rounded-lg items-center gap-2"} ${classes}`}>
      <Box className="!z-[1201] flex flex-row items-center gap-2 ">
        <Text title="Loading..." />
        <CircularProgress size={16} />
      </Box>
    </Box>
  )
}

export default LetterLoading
