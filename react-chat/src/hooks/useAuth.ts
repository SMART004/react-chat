import { useEffect } from "react";
import { parseJwt } from "../utils/utils";

export const useAuth = ({navigate, handleLogout}: {navigate:any, handleLogout:any}) => {

  useEffect(() => {
    const token = localStorage.getItem("TOKEN");
    const decodedToken = window.atob(token??'')
    if (!token) return navigate("/");

    const decodedJwt = parseJwt(decodedToken);
    if (!decodedJwt?.exp) return;

    const interval = setInterval(() => {
      const now = Date.now();
      const exp = decodedJwt.exp * 1000;
      if (exp <= now) handleLogout();
    }, 1000);

    return () => clearInterval(interval);
  }, []);
};
