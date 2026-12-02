import "./AccountNavigation.css";
import { LogOut } from "lucide-react";


interface IAccountNavigationItem {
    id: string;
    label: string;
    icon: React.ReactNode;
}

interface IAccountNavigationProps {
    items: IAccountNavigationItem[];
    activeItem: string;
    onSelect: (id: string) => void;
    onLogout: () => Promise<void>;
}

function AccountNavigation({
    items,
    activeItem,
    onSelect,
    onLogout
}: IAccountNavigationProps) {
    return (
        <aside className="account-sidebar">
            <nav className="account-navigation">
                {items.map(item => (
                    <button
                        key={item.id}
                        className={`account-nav-item ${activeItem === item.id ? "active" : ""}`}
                        onClick={() => onSelect(item.id)}
                    >
                        {item.icon}
                        {item.label}
                    </button>
                ))}

                <div className="account-nav-divider" />

                <button
                    className="account-nav-item logout"
                    onClick={onLogout}
                >   <LogOut size={20} />
                    Sair
                </button>
            </nav>
        </aside>
    );
}

export default AccountNavigation;