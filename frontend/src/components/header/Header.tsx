import { useContext } from "react";
import { AuthContext } from "../../contexts/AuthContext";

import Logo from "../logo/Logo";
import Auth from "../auth/Auth";
import SearchBar from "../searchBar/SearchBar";
import UserMenu from "../userMenu/UserMenu";

import imagemLogo from "../../assets/logo.png";
import "./Header.css";

function Header() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("Header precisa estar dentro de AuthProvider");
    }

    return (
        <header className="header">

            <div className="header-notifications">
                {/* Área reservada para notificações */}
            </div>

            <div className="header-content">

                <Logo
                    src={imagemLogo}
                    alt="logo do site"
                />
                <div className="desktop">
                    <SearchBar
                        placeholder="O que você quer pesquisar?"
                    />

                    <div className="header-actions">

                        {context.logged ? (
                            <UserMenu
                                userName={context.logged.nome || context.logged.email}
                            />
                        ) : (
                            <Auth
                                dropdownName="Entrar ou Cadastrar"
                            />
                        )}
                        
                    </div>
                </div>
            </div>
        </header>
    );
}

export default Header;