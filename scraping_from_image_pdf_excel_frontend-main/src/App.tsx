import AOS from 'aos';
import MotionLazyContainer from './components/animate/MotionLazyContainer';
import { ProgressBarStyle } from './components/ProgressBar';
import RtlLayout from './components/RtlLayout';
import { ToastContainer } from 'react-toastify';
import ThemeColorPresets from './components/ThemeColorPresets';
import ThemeLocalization from './components/ThemeLocalization';
import Router from './routes';
import ThemeProvider from './theme';
import { useEffect } from 'react';
import { AppcontextProvider } from './contexts/AppContext';
import LoadingProvider from './components/LoadingProvider';
import { PhotoProvider } from 'react-photo-view';
import 'react-photo-view/dist/react-photo-view.css';
import { UserContextProvider } from './contexts/UserContext';
import { AuthInit } from './components/AuthInit';
import { LayoutContextProvider } from './contexts/LayoutContext';

function App() {

  useEffect(() => {
    AOS.init();
    AOS.refresh();
  }, []);


  return (
    <ThemeProvider>
      <ThemeColorPresets>
        <ThemeLocalization>
          <AppcontextProvider>
            <LayoutContextProvider>
              <UserContextProvider>
                <PhotoProvider
                  speed={() => 800}
                  easing={(type) => (type === 2 ? 'cubic-bezier(0.36, 0, 0.66, -0.56)' : 'cubic-bezier(0.34, 1.56, 0.64, 1)')}
                >
                  <RtlLayout>
                    <MotionLazyContainer>
                      <ProgressBarStyle />
                      <AuthInit>
                        <ToastContainer />
                        <LoadingProvider>
                          <Router />
                        </LoadingProvider>
                      </AuthInit>
                    </MotionLazyContainer>
                  </RtlLayout>
                </PhotoProvider>
              </UserContextProvider>
            </LayoutContextProvider>
          </AppcontextProvider>
        </ThemeLocalization>
      </ThemeColorPresets>
    </ThemeProvider>
  );
}

export default App;
