import { Outlet } from "react-router-dom";
import { useContext } from "react";

import { AuthContext } from "../contexts/AuthContext";

import Header from "../components/header/Header";
import Footer from "../components/Footer";
import MobileNavigation from "../components/mobileNavigation/MobileNavigation";
import SearchBar from "../components/searchBar/SearchBar";
import UserMenu from "../components/userMenu/UserMenu";
import Auth from "../components/auth/Auth";

function MainLayout() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("MainLayout precisa estar dentro de AuthProvider");
    }

    return (
        <>
            <Header>
                <SearchBar placeholder="O que você quer pesquisar?" />

                <div className="header-actions">
                    {context.logged ? (
                        <UserMenu
                            userName={context.logged.nome || context.logged.email}
                            destinationPath="/account"
                            destinationLabel="Minha conta"
                        />
                    ) : (
                        <Auth dropdownName="Entrar ou Cadastrar" />
                    )}
                </div>
            </Header>

            <main>
                <Outlet />
            </main>

            <Footer />
            <MobileNavigation />
        </>
    );
}

export default MainLayout;