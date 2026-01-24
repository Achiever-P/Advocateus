import { createContext, useContext } from 'react';

const UserProfileContext = createContext();

const mockProfiles = {
  client: {
    _id: 'client123',
    name: 'Sourav Kumar',
    email: 'sourav@example.com',
    role: 'client',
  },
  lawyer: {
    _id: 'lawyer456',
    name: 'Jane Doe',
    email: 'jane@example.com',
    role: 'lawyer',
  },
};

export const UserProfileProvider = ({ children }) => {
  const storedType = localStorage.getItem('userType') || 'client'; // default fallback
  const userProfile = mockProfiles[storedType];

  return (
    <UserProfileContext.Provider value={{ userProfile }}>
      {children}
    </UserProfileContext.Provider>
  );
};

export const useUserProfile = () => useContext(UserProfileContext);
