import NavBar from "./components/NavBar"
import Pricing from "./components/Pricing"
import Features from "./components/Features"
import Logo from "./components/Logo"
import Footer from "./components/Footer"
import Testimonials from "./components/Testimonials"
import bgImage from "./assets/Background_Image.jpg"
import BackgroundSlideShow from "./components/BackgroundSlideShow"
import About from "./components/About"
import Login from "./components/Login"
import { useEffect } from "react"
import {Routes,Route,useLocation} from "react-router-dom"
import Register from "./components/Register"
import Services from "./components/Services"
import Journal from "./components/Journal"
import Contact from "./components/Contact"
import PaymentSuccess from "./components/PaymentSuccess"
import { logEvent } from "./utils/clientLogger"

function Home(){
  return(
    <>
    <About></About>
    <Services></Services>
    <Features></Features>
    <Pricing></Pricing>
    <Testimonials/>
    
    </>
  )
}
function ScrollToHash() {
  const {pathname, hash } = useLocation()

  useEffect(() => {
    logEvent("page_view" , {path: pathname, hash}) // new line
    if(hash) {
      document.querySelector(hash)?.scrollIntoView({behavior:"smooth"})
    }
    else{
      window.scrollTo(0,0)
    }
  },[pathname, hash])

  return null
}
function App() {
  const location = useLocation();
  const hideSlideShow = ["/register","/contact"].includes(location.pathname) ;
  return (
    <div className="min-h-screen text-slate-900" >
        {!hideSlideShow && <BackgroundSlideShow />}
        <NavBar></NavBar>
        <ScrollToHash />
         <Routes>
          <Route path="/" element={<Home />}></Route>
          <Route path="/login" element={<Login/>}></Route>
          <Route path="/register" element={<Register/>}></Route>
           <Route path="/journal" element={<Journal/>}></Route>
            <Route path="/contact" element={<Contact/>}></Route>
            <Route path="/payment-success" element={<PaymentSuccess/>}></Route>
         </Routes>
        <Footer></Footer>
    </div>
  );
}

export default App
