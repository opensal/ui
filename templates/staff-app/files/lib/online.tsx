import * as Network from "expo-network"
import * as React from "react"

const Context = React.createContext(true)
export const useOnline = () => React.useContext(Context)
/** Whether there is a connection. It says no only when the phone is sure. */
export function OnlineProvider({ children }: { children: React.ReactNode }) {
  const net = Network.useNetworkState()
  return <Context.Provider value={net.isConnected !== false && net.isInternetReachable !== false}>{children}</Context.Provider>
}
