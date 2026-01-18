"use client";

import { useRouter } from "next/navigation";
import { Sun, Moon, LogOut } from "lucide-react";
import { useState, useEffect } from "react";

const Header: React.FC = () => {
  const router = useRouter();
  const [userName, setUserName] = useState<string>("Usuario");
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);

  useEffect(() => {
    const storedName = localStorage.getItem("userName") || "Usuario";
    const storedTheme = localStorage.getItem("theme");
    setUserName(storedName);
    setIsDarkMode(storedTheme === "dark");

    if (storedTheme === "dark") {
      document.documentElement.classList.add("dark");
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userName");
    router.push("/login");
  };

  const toggleDarkMode = () => {
    if (isDarkMode) {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
      setIsDarkMode(false);
    } else {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
      setIsDarkMode(true);
    }
  };

  return (
    <header className="w-full flex justify-between items-center px-6 py-3 border-b border-border bg-background shadow-sm transition-colors">
      <div className="text-lg font-semibold text-foreground">
        ¡Hola, {userName}! 👋🏻
      </div>

      <div className="flex items-center gap-4">
        {/* Botón modo oscuro/claro */}
        <button onClick={toggleDarkMode} className="text-foreground hover:text-primary">
          {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {/* Botón logout */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-3 py-1.5 bg-red-100 text-red-600 hover:bg-red-200 rounded-md text-sm transition"
        >
          <LogOut size={18} />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </header>
  );
};

export default Header;
