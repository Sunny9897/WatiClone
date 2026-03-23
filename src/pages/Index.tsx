import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { checkAuth } from "@/lib/auth";
import Home from "./Home";

export default function Index() {
  const navigate = useNavigate();
  const [isAuth, setIsAuth] = useState<boolean | null>(null); // null = loading

  useEffect(() => {
    const verify = async () => {
      const res = await checkAuth();
      setIsAuth(res);

      if (!res) {
        navigate("/login", { replace: true });
      }
    };

    verify();
  }, [navigate]);

  // ⏳ loading state
  if (isAuth === null) return null;

  return isAuth ? <Home /> : null;
}