import Logo from "../logo/Logo";
import imagemLogo from "../../assets/logo.png";
import "./Header.css";

interface IHeaderProps {
    children: React.ReactNode;
}

function Header({ children }: IHeaderProps) {
    return (
        <header className="header">
            <div className="header-notifications">
                {/* Área reservada para notificações */}
            </div>

            <div className="header-content">
                <Logo src={imagemLogo} alt="Logo do site" />

                <div className="desktop">
                    {children}
                </div>
            </div>
        </header>
    );
}

export default Header;