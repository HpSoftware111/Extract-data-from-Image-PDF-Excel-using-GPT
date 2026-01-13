import { FC, ReactNode, useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import AuthorizationAPI from "../api/authorization";
import { disableSplashScreen, enableSplashScreen, getToken, setUser } from "../utils/helper";
import { LayoutSplashScreen } from "./core/MetronicSplashScreen";

type WithChildren = {
  children?: ReactNode;
};

export const AuthInit: FC<WithChildren> = ({ children }) => {
  const { logout, setCurrentUser } = useAuth();
  const [showSplashScreen, setShowSplashScreen] = useState(true);

  const requestUser = async () => {
    try {
      const me = await AuthorizationAPI.me();
      console.log("=============== me =============== ", me)
      setCurrentUser(me.user_data);
      setUser(me.user_data);
    } catch (error) {
      await logout();
    } finally {
      disableSplashScreen();
      setShowSplashScreen(false);
    }
  };

  useEffect(() => {
    enableSplashScreen();
    if (getToken()) {
      requestUser();
    } else {
      disableSplashScreen();
      setShowSplashScreen(false);
    }
  }, []);

  return showSplashScreen ? <LayoutSplashScreen /> : <>{children}</>;
};
