import {Nav} from "../../components/Nav";
import {Footer} from "../../components/Footer";
import "./showroom.css";
export default function Layout({children}:{children:React.ReactNode}){return <><Nav/>{children}<Footer/></>}
