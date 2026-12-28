import type {Metadata} from "next"; import "./globals.css";
export const metadata:Metadata={title:"Locaa AI · Admin Control Center",description:"Secure administration console for Locaa AI."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>;}
