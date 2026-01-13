import React, { createContext, useState } from 'react';

interface LayoutContextType {
    openLeftSidebar: boolean;
    setOpenLeftSidebar: (val: boolean) => void;
}

const LayoutContext = createContext<LayoutContextType | undefined>(undefined);

export const LayoutContextProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [openLeftSidebar, setOpenLeftSidebar] = useState<boolean>(false);


  return (
    <LayoutContext.Provider
      value={{
        openLeftSidebar,
        setOpenLeftSidebar,
      }}
    >
      {children}
    </LayoutContext.Provider>
  );
};

export default LayoutContext;
