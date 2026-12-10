import { Outlet } from "react-router-dom";
import MobileNavigation from "../components/mobileNavigation/MobileNavigation";

function AppShell() {
    return (
        <>
            <Outlet />
            <MobileNavigation />
        </>
    );
}

export default AppShell;