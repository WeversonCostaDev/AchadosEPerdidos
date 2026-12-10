import { House, LayoutDashboard, Search, User} from "lucide-react";
import { useContext } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import { Link } from "react-router-dom";
import "./mobileNavigation.css";

function MobileNavigation(){
    const context = useContext(AuthContext);
    if(!context) throw new Error("MobileNavigation precisa estar dentro de um AuthContext.");
    return(
        <nav className="mobile-navigation">
            <Link to="/" aria-label="Início">
                <House />
            </Link>

            <button type="button" aria-label="Pesquisar">
                <Search />
            </button>

            {!context.logged ? (
                <Link to="/login" aria-label="Entrar">
                    <User />
                </Link>
            ) : (
                <Link to="/account" aria-label="Perfil">
                    <User />
                </Link>
            )}

            {context.logged && context.logged.perfil === "admin" && (
                <Link to="/admin" aria-label="Painel administrativo">
                    <LayoutDashboard />
                </Link>
            )}
        </nav>
    );
}

export default MobileNavigation;