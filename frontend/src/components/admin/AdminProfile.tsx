import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LayoutDashboard, Users, Tag, Flag } from "lucide-react";

import { useAuthenticatedUser } from "../../hooks/useAuthenticatedUser";
import SidebarNavigation from "../sidebarNavigation/SideBarNavigation";

import ReportsManagement from "./reports/ReportsManagement";

import UsersManagement from "./users/UserManagement";

import "./AdminProfile.css";

function AdminProfile() {
    const [activeItem, setActiveItem] = useState("dashboard");
    const { onLogout } = useAuthenticatedUser();
    const navigate = useNavigate();

    const handleLogout = () => {
        onLogout();
        navigate("/");
    };

    const navigationItems = [
        {
            id: "dashboard",
            label: "Visão geral",
            icon: <LayoutDashboard size={20} />
        },
        {
            id: "users",
            label: "Usuários",
            icon: <Users size={20} />
        },
        {
            id: "ads",
            label: "Anúncios",
            icon: <Tag size={20} />
        },
        {
            id: "reports",
            label: "Relatos",
            icon: <Flag size={20} />
        }
    ];

    return (
        <div className="page admin-page">
            <div className="admin-wrapper">

                <header className="admin-heading">
                    <LayoutDashboard size={48} />

                    <div>
                        <h1>Painel administrativo</h1>
                        <p>Gerencie usuários, anúncios e relatos do sistema</p>
                    </div>
                </header>

                <div className="admin-content">

                    <SidebarNavigation
                        items={navigationItems}
                        activeItem={activeItem}
                        onSelect={setActiveItem}
                        onLogout={handleLogout}
                    />

                    <main className="admin-main">
                        {activeItem === "dashboard" && (
                            <div>Visão geral do sistema</div>
                        )}

                        {activeItem === "users" && (
                            <UsersManagement/>
                        )}

                        {activeItem === "ads" && (
                            <div>Gerenciamento de anúncios</div>
                        )}

                        {activeItem === "reports" && (
                            <ReportsManagement />
                        )}
                    </main>

                </div>

            </div>
        </div>
    );
}

export default AdminProfile;