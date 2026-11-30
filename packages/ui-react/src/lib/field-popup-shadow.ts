import { createContext } from 'react';

// React context carries the field's elevation to its popup across a portal.
export const FieldPopupShadowContext = createContext<string | undefined>(
  undefined
);
