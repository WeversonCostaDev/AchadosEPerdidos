import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import {
    LayoutDashboard,
    Users,
    Package,
    MessageSquareWarning
} from "lucide-react";

import { useAuthenticatedUser } from "../hooks/useAuthenticatedUser";

import Header from "../components/header/Header";
import UserMenu from "../components/userMenu/UserMenu";

function AdminLayout() {
    const context = useAuthenticatedUser();

    return (
        <>
            <Header>
                <div className="header-actions">
                    <UserMenu
                        userName={context.logged.nome || context.logged.email}
                        destinationPath="/admin"
                        destinationLabel="Painel ADM"
                    />
                </div>
            </Header>

            <div className="admin-layout">
                <main className="admin-layout-content">
                    <Outlet />
                </main>
            </div>
        </>
    );
}

export default AdminLayout;