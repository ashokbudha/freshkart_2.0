
'use client';

import { createContext, useContext, useState, ReactNode, Dispatch, SetStateAction } from 'react';

interface UIContextType {
  isHeroVisible: boolean;
  setIsHeroVisible: Dispatch<SetStateAction<boolean>>;
  searchQuery: string;
  setSearchQuery: Dispatch<SetStateAction<string>>;
  isFilterSheetOpen: boolean;
  setIsFilterSheetOpen: Dispatch<SetStateAction<boolean>>;
  sortBy: string;
  setSortBy: Dispatch<SetStateAction<string>>;
  focusSearch: boolean;
  setFocusSearch: Dispatch<SetStateAction<boolean>>;
}

const UIContext = createContext<UIContextType | undefined>(undefined);

export function UIProvider({ children }: { children: ReactNode }) {
  const [isHeroVisible, setIsHeroVisible] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [sortBy, setSortBy] = useState('relevance');
  const [focusSearch, setFocusSearch] = useState(false);


  return (
    <UIContext.Provider value={{ 
        isHeroVisible, setIsHeroVisible, 
        searchQuery, setSearchQuery,
        isFilterSheetOpen, setIsFilterSheetOpen,
        sortBy, setSortBy,
        focusSearch, setFocusSearch,
    }}>
      {children}
    </UIContext.Provider>
  );
}

export function useUI() {
  const context = useContext(UIContext);
  if (context === undefined) {
    throw new Error('useUI must be used within a UIProvider');
  }
  return context;
}
