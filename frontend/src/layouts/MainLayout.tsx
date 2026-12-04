import { Outlet } from "react-router-dom";
import Header from "../components/header/Header";
import Footer from "../components/Footer";
import MobileNavigation from "../components/mobileNavigation/MobileNavigation";

function MainLayout(){
    return (
        <>
            <Header />
            <main>
                <Outlet />
            </main>
            <Footer />
            <MobileNavigation/>
        </>
    );
}

export default MainLayout;