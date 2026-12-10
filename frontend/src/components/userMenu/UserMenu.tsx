import Dropdown from "../dropdown/Dropdown";
import { Link, useNavigate } from "react-router-dom";
import { useAuthenticatedUser } from "../../hooks/useAuthenticatedUser";
import "./UserMenu.css";

interface IUserMenuProps {
    userName: string;
    destinationPath: string;
    destinationLabel: string;
}

function UserMenu({
    userName,
    destinationPath,
    destinationLabel
}: IUserMenuProps) {
    const context = useAuthenticatedUser();
    const navigate = useNavigate();

    const handleLogout = () => {
        context.onLogout();
        navigate("/");
    };

    return (
        <Dropdown dropdownName={userName}>
            <div className="user-menu-options">
                <Link to={destinationPath}>
                    {destinationLabel}
                </Link>

                {context.logged.perfil === "admin" && (
                    <Link to="/admin">
                        Painel administrativo
                    </Link>
                )}

                <button type="button" onClick={handleLogout}>
                    Sair
                </button>
            </div>
        </Dropdown>
    );
}

export default UserMenu;