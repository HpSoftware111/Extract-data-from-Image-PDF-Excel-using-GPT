import React from 'react';
import { Outlet } from 'react-router-dom';

import Layout from '../components/Layout';

function AuthLayout() {
  return (
    <Layout className="bg-white ">
      <Outlet />
    </Layout>
  );
}
export default AuthLayout;
