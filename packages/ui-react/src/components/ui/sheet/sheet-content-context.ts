import * as React from 'react';

// A standalone header must not render Base UI's title without a dialog root.
export const SheetContentContext = React.createContext(false);
