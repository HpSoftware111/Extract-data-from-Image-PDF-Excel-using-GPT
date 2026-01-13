import { Box, Container, Tab, Tabs } from '@mui/material';
import React from 'react';

import { CardWithContainer, CustomTabPanel, Text } from '../../components';
import Page from '../../components/Page';
import useResponsive from '../../hooks/useResponsive';
import MyAccount from '../../sections/dashboard/account-settings/MyAccount';
import Password from '../../sections/dashboard/account-settings/Password';
import { COLORS } from '../../utils';

function AccountSettings() {
  const isMobile = useResponsive('down', 'sm');
  const [value, setValue] = React.useState(0);

  const handleChange = (event: any, newValue: any) => {
    setValue(newValue);
  };

  return (
    <Page title='AccountSetting'>
      <Container
        data-aos={!isMobile ? 'fade-left' : 'fade-up'}
        className='!max-w-full !px-4 !py-4 !h-full'
      >
        <CardWithContainer classes='!py-4 md:!py-8'>
          <Box className='flex flex-col gap-4 !px-4 md:!p-14 overflow-auto scroll-horizontal custom-table-container'>
            <Text
              title='Account Details & Settings'
              kind='title1'
              classes='!font-semibold'
            />
            <Box className='flex !flex-col gap-0 md:gap-[56px] w-full'>
              <Box className=' md:!mx-0'>
                <Tabs
                  value={value}
                  onChange={handleChange}
                  className='!shadow-[inset_0_-1px_0_#E5E5E5] w-full'
                  aria-label='basic tabs example'
                  TabIndicatorProps={{ style: { background: '#DC425F' } }}
                  variant='scrollable'
                  sx={{
                    '.Mui-selected': {
                      color: `${COLORS.gray800} !important`,
                      fontWeight: '500 !important',
                    },
                  }}
                >
                  <Tab
                    label='My Account'
                    className='!text-gray-80070 !text-sm md:!px-0 !mr-8 !py-6 !normal-case !px-0  !min-w-fit !font-normal '
                    sx={{ letterSpacing: '-0.08px' }}
                  />
                  <Tab
                    label='Password'
                    className='!text-gray-80070 !text-sm   md:!px-0 !mr-8 !normal-case !px-0  !font-normal !min-w-fit '
                    sx={{ letterSpacing: '-0.08px' }}
                  />
                </Tabs>
              </Box>
              <CustomTabPanel value={value} index={0} classes='!pt-14'>
                <MyAccount />
              </CustomTabPanel>
              <CustomTabPanel value={value} index={1} classes='!pt-14'>
                <Password />
              </CustomTabPanel>
            </Box>
          </Box>
        </CardWithContainer>
      </Container>
    </Page>
  );
}

export default AccountSettings;
