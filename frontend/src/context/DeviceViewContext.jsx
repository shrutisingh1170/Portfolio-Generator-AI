import { createContext, useContext, useState } from 'react';

const DeviceViewContext = createContext();

export function DeviceViewProvider({ children }) {
  const [selectedDevice, setSelectedDevice] = useState('desktop');

  return (
    <DeviceViewContext.Provider value={{ selectedDevice, setSelectedDevice }}>
      {children}
    </DeviceViewContext.Provider>
  );
}

export const useDeviceView = () => useContext(DeviceViewContext);

