import { useContext } from "react";
import AppContext from "../contexts/AppContext";

export const useAuth = () => {
  return useContext(AppContext);
};