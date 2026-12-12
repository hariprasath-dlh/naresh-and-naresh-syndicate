import {Nav} from "../../components/Nav";
import {Footer} from "../../components/Footer";
import "../sewing-machines/showroom.css";
import "./ironing.css";
export default function Layout({children}:{children:React.ReactNode}){return <><Nav/>{children}<Footer/></>}
