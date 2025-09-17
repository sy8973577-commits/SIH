import { createContext, useState, useContext, ReactNode } from 'react';

const UserContext = createContext(null);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState(null);

  const value = { user, setUser };

  console.log("UserProvider value:", value);

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  console.log("useUser context:", context);
  return context;
};
