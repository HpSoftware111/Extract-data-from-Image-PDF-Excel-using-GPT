import { alpha, Box, Toolbar, Typography } from "@mui/material";
import { Text } from "../../../components";

interface EnhancedToolbarProps {
  numSelected: number;
  boxTitle: string,
  boxTitleComment: string,
  boxHeaderRightRegion: any,
  isReview?: boolean,
}

function EnhancedToolbar(props: EnhancedToolbarProps) {
  const { numSelected, boxTitle, boxTitleComment, boxHeaderRightRegion, isReview } = props;

  return (
    <Toolbar
      sx={{
        justifyContent: 'space-between',
        borderBottom: 'solid 1px #f1f1f1',
        height: { sm: 'auto', md: 73 },
        pl: { sm: 2 },
        pr: { xs: 1, sm: 1 },
        ...(numSelected > 0 && {
          bgcolor: (theme) =>
            alpha(theme.palette.primary.main, theme.palette.action.activatedOpacity),
        }),
      }}
      className={`max-md:py-2 flex ${isReview ? 'flex-col !items-start md:!items-center' : 'flex-row !items-center'}  md:flex-row`}
    >
      {numSelected > 0 ? (
        <Typography
          sx={{ flex: '1 1 100%' }}
          color="inherit"
          variant="subtitle1"
          component="div"
        >
          {numSelected} selected
        </Typography>
      ) : (
        <Box className="flex flex-col max-md:items-center">
          <Text title={boxTitle} kind={"subtitle2"} />
          <Text title={boxTitleComment} kind={"comment"} />
        </Box>
      )}
      {boxHeaderRightRegion}
    </Toolbar>
  );
}

export default EnhancedToolbar