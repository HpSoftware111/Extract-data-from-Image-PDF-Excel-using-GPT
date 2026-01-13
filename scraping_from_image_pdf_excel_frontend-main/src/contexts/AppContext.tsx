import {
  createContext,
  useState,
} from "react";
import {
  disableSplashScreen,
  EVENT_TYPES,
  setRefreshToken,
  setToken,
  setUser,
} from "../utils/helper";
import AuthorizationAPI from "../api/authorization";
import "react-toastify/dist/ReactToastify.css";
import { Id } from "../types";

const AppContext = createContext<any>({});

export const AppcontextProvider = ({ children }: any) => {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [adminGroupId, setAdminGroupId] = useState<Id>("")
  const [apiKey, setApiKey] = useState<any>(null);
  const [authStep, setAuthStep] = useState<number>(0);
  const [allHotels, setAllHotels] = useState<any>([]);
  const [loading, setLoading] = useState<boolean>(false)
  const [roles, setRoles] = useState<any[]>([])
  const [openModal, setOpenModal] = useState<boolean>(false)

  const [selectedTopicName, setSelectedTopicName] = useState<string>("")
  const [hotelsByRole, setHotelsByRole] = useState<any[]>([]);

  const [admin, setAdmin] = useState<any>();
  const [chatRooms, setChatRooms] = useState<any[]>([]);
  const [staffChatRooms, setStaffChatRooms] = useState<any[]>([]);


  const [userList, setUserList] = useState<any[]>([]);

  const [selectedHotelOnDashboardHeader, setSelectedHotelOnDashboardHeader] = useState<any>();

  const dispatchNotification = (type: string, data: any) => {
    window.dispatchEvent(new CustomEvent(type, { detail: data }));
  };

  const requestUser = async () => {
    try {
      const me = await AuthorizationAPI.me();
      console.log({ me })
      setCurrentUser(me.user_data);
      setUser(me.user_data);
    } catch (error) {
      await logout();
    } finally {
      disableSplashScreen();
    }
  };

  const logout = async () => {
    dispatchNotification(EVENT_TYPES.LOGOUT, currentUser?.id);
    setCurrentUser(null);
    setUser("");
    setToken("");
    setRefreshToken("");
    setAllHotels([]);
    setSelectedTopicName('');
    setHotelsByRole([]);
    setRoles([]);
    setSelectedHotelOnDashboardHeader(null);
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        authStep,
        allHotels,
        apiKey,
        loading,
        roles,
        hotelsByRole,
        selectedTopicName,
        adminGroupId,
        openModal,
        admin,
        chatRooms,
        staffChatRooms,
        userList,
        selectedHotelOnDashboardHeader,
        setSelectedTopicName,
        setAdminGroupId,
        setOpenModal,
        setLoading,
        logout,
        setCurrentUser,
        setAuthStep,
        setAllHotels,
        setApiKey,
        requestUser,
        setAdmin,
        setChatRooms,
        setStaffChatRooms,
        setUserList,
        setSelectedHotelOnDashboardHeader,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export default AppContext
