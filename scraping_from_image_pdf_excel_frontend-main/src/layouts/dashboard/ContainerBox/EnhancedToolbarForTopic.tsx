import { alpha, Box, Toolbar, Typography } from "@mui/material";
import { Text } from "../../../components";

interface EnhancedToolbarForTopicProps {
  numSelected: number;
  boxTitle: string,
  boxTitleComment: string,
  boxHeaderRightRegion: any,
  isSuperAdmin?: boolean,
  isAdmin?: boolean
}

function EnhancedToolbarForTopic(props: EnhancedToolbarForTopicProps) {
  const { numSelected, boxTitle, boxTitleComment, boxHeaderRightRegion, isSuperAdmin, isAdmin } = props;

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
      className={`max-md:py-2 flex ${(isSuperAdmin || isAdmin) ? 'flex-col md:flex-row !items-start md:!items-center' : 'flex-row !items-center'}`}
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
        <Box className="flex flex-col !items-start max-md:items-center">
          <Text title={boxTitle} kind={"subtitle2"} />
          <Text title={boxTitleComment} kind={"comment"} />
        </Box>
      )}
      {boxHeaderRightRegion}
    </Toolbar>
  );
}

export default EnhancedToolbarForTopic