import React, { createContext, useContext, useState, useEffect } from 'react';
import { CafeProfile } from '../types';
import { getStoredCafeProfile } from '../utils/storage';

interface CafeContextType {
  cafeProfile: CafeProfile;
}

const CafeContext = createContext<CafeContextType>({
  cafeProfile: getStoredCafeProfile(),
});

export const CafeProvider: React.FC<{ children: React.ReactNode; profile: CafeProfile }> = ({ children, profile }) => {
  return (
    <CafeContext.Provider value={{ cafeProfile: profile }}>
      {children}
    </CafeContext.Provider>
  );
};

export const useCafe = () => useContext(CafeContext);
