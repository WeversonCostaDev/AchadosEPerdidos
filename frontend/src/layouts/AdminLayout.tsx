import { Outlet} from "react-router-dom";


import { useAuthenticatedUser } from "../hooks/useAuthenticatedUser";

import Header from "../components/header/Header";
import UserMenu from "../components/userMenu/UserMenu";

function AdminLayout() {
    const context = useAuthenticatedUser();

    return (
        <>
            <Header>
                <h1>Área administrativa</h1>
                <div className="header-actions">
                    <UserMenu
                        userName={context.logged.nome || context.logged.email}
                        destinationPath="/account"
                        destinationLabel="Minha conta"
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