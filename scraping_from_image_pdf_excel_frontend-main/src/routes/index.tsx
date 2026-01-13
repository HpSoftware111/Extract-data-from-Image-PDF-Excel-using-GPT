import { type ComponentType, lazy, Suspense } from 'react'
import { Navigate, useRoutes } from 'react-router-dom'

import LoadingScreen from '../components/LoadingScreen'
import AuthLayout from '../layouts/AuthLayout'
import DashboardLayout from '../layouts/dashboard'
import ForgetPassword from '../pages/auth/ForgotPassword'
import { type Any } from '../types'
import AccountSettings from '../pages/dashboard/AccountSetting'
import { useAuth } from '../hooks/useAuth'
import Files from '../pages/management/Files'

const Loadable = (Component: ComponentType<Any>) => {
  function suspense(props: Any) {

    return (
      <Suspense
        fallback={
          <LoadingScreen isFullScreen={true} />
        }
      >
        <Component {...props} />
      </Suspense>
    )
  }
  return suspense
}

const DashboardHome = Loadable(lazy(async () => import('../pages/dashboard/Home')));
const DashboardUsers = Loadable(lazy(async () => import('../pages/dashboard/Users')));
const Login = Loadable(lazy(async () => import('../pages/auth/Login')));
const Register = Loadable(lazy(async () => import('../pages/auth/Register')));
const HandleFile = Loadable(lazy(async () => import('../pages/dashboard/HandleFile')));
const ResetPassword = Loadable(
  lazy(async () => import('../pages/auth/ResetPassword')),
)

const Error = Loadable(lazy(async () => import('../pages/Error')))

export default function Router() {
  const { currentUser } = useAuth();
  const initialRoutes = [
    {
      path: '/',
      element: <Navigate to='/auth/login' replace />,
      children: [
        { path: '404', element: <Error code={404} /> },
      ],
    },
  ];

  const isAuthenticatedRoutes = [
    {
      path: 'dashboard',
      element: (

        <DashboardLayout />

      ),
      children: [
        { path: 'home', element: <DashboardHome /> },
        { path: 'account-settings', element: <AccountSettings /> },
        { path: 'upload-file', element: <HandleFile /> },
        { path: '', element: <Navigate to='/dashboard/home' replace /> },
      ],
    },
    {
      path: 'manage',
      element: <DashboardLayout />,
      children: [
        { path: 'files', element: <Files /> },
        { path: 'users', element: <DashboardUsers /> },
        { path: '', element: <Navigate to='/manage/files' replace /> },
      ],
    },
    { path: '*', element: <Navigate to='/dashboard/home' replace /> },
  ]

  const isNotAuthenticatedRoutes = [
    {
      path: 'auth',
      element: (
        <AuthLayout />
      ),
      children: [
        { path: 'login', element: <Login /> },
        { path: 'register', element: <Register /> },
        { path: 'forget-password', element: <ForgetPassword /> },
        {
          path: 'reset-password',
          element: (
            <ResetPassword />
          ),
        },
        { path: '', element: <Navigate to='/auth/login' replace /> },
      ],
    },
    { path: '*', element: <Navigate to='/auth/login' replace /> },
  ];

  const currentRoutes: any[] = currentUser ? isAuthenticatedRoutes : isNotAuthenticatedRoutes;

  const routesData = currentRoutes.concat(initialRoutes)
  return useRoutes(routesData)
}
