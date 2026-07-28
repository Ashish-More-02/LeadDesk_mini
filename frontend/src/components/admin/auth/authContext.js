import { createContext } from "react";

// Kept in its own module so AuthProvider.jsx only exports a component —
// mixing components and non-components in one file breaks React Fast Refresh.
export const AuthContext = createContext(null);
