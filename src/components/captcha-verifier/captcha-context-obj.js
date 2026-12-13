import {createContext} from 'react';

export const CaptchaContext = createContext({
  isVerified: false,
  verifyToken: async () => ({success: false, message: ''}),
  resetVerification: () => {},
});
