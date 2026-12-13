import type { Metadata } from "next";
import localFont from "next/font/local";
import {signature} from "./content";
import "./base.css";
import "./opening.css";
import "./scenes.css";
import "./sections.css";
import "./forms.css";
import "./motion.css";
import "./previews.css";
import "./evening.css";

const display=localFont({src:"./fonts/NotoSerifDisplay.woff2",weight:"400",style:"normal",display:"swap",variable:"--display",adjustFontFallback:"Times New Roman"});
const text=localFont({src:"./fonts/GolosText.woff2",weight:"400 600",style:"normal",display:"swap",variable:"--body"});
export const metadata:Metadata={...signature.metadata,robots:{index:false,follow:false}};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){
 return <html lang="ru" className={display.variable+" "+text.variable}><body>{children}</body></html>;
}
