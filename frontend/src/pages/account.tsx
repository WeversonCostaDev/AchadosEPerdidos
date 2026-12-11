import { useState } from "react";
import { useAuthenticatedUser } from "../hooks/useAuthenticatedUser";
import { useNavigate } from "react-router-dom";

import {
    UserRound,
    Tag,
    ClipboardList,
    ShieldCheck,
    MessageSquareWarning,
} from "lucide-react";

import Profile from "../components/userProfile/Profile";
import SidebarNavigation from "../components/sidebarNavigation/SideBarNavigation";
import ReportProblem from "../components/reportProblem/ReportProblem";

import "./Account.css";

function Account() {
    const [activeItem, setActiveItem] = useState("profile");
    const {onLogout} = useAuthenticatedUser();
    const navigate = useNavigate(); 

    const handleLogout = () => {
        onLogout();
        navigate("/");
    }

    const navigationItems = [
        {
            id: "profile",
            label: "Meu perfil",
            icon: <UserRound size={20} />
        },
        {
            id: "ads",
            label: "Meus anúncios",
            icon: <Tag size={20} />
        },
        {
            id: "requests",
            label: "Minhas solicitações",
            icon: <ClipboardList size={20} />
        },
        {
            id: "security",
            label: "Segurança",
            icon: <ShieldCheck size={20} />
        },
        {
            id: "report",
            label: "Relatar um problema",
            icon: <MessageSquareWarning size={20}/>
        }
    ];

    return (
        <div className="page account-page">
            <div className="account-wrapper">

                <header className="account-heading">
                    <UserRound size={48} />

                    <div>
                        <h1>Minha conta</h1>
                        <p>Gerencie suas informações e configurações</p>
                    </div>
                </header>

                <div className="account-content">

                    <SidebarNavigation
                        items={navigationItems}
                        activeItem={activeItem}
                        onSelect={setActiveItem}
                        onLogout={handleLogout}
                    />

                    <main className="account-main">
                        {activeItem === "profile" && <Profile />}

                        {activeItem === "ads" && <div>Meus anúncios</div>}

                        {activeItem === "requests" && <div>Minhas solicitações</div>}

                        {activeItem === "security" && <div>Segurança</div>}

                        {activeItem === "report" && <ReportProblem/>}
                    </main>

                </div>

            </div>
        </div>
    );
}

export default Account;