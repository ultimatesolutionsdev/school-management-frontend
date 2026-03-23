"use client";
import { createContext, useContext, useState } from "react";

const HeaderContext = createContext<any>(null);

export const HeaderProvider = ({ children }: any) => {
  const [title, setTitle] = useState("");

  return (
    <HeaderContext.Provider value={{ title, setTitle }}>
      {children}
    </HeaderContext.Provider>
  );
};

export const useHeader = () => useContext(HeaderContext);
