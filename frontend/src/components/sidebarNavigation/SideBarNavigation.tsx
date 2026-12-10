import "./SidebarNavigation.css";
import { LogOut } from "lucide-react";

interface ISidebarNavigationItem {
    id: string;
    label: string;
    icon: React.ReactNode;
}

interface ISidebarNavigationProps {
    items: ISidebarNavigationItem[];
    activeItem: string;
    onSelect: (id: string) => void;
    onLogout: () => void;
}

function SidebarNavigation({
    items,
    activeItem,
    onSelect,
    onLogout
}: ISidebarNavigationProps) {
    return (
        <aside className="sidebar">
            <nav className="sidebar-navigation">
                {items.map(item => (
                    <button
                        key={item.id}
                        type="button"
                        className={`sidebar-nav-item ${
                            activeItem === item.id ? "active" : ""
                        }`}
                        onClick={() => onSelect(item.id)}
                    >
                        {item.icon}
                        {item.label}
                    </button>
                ))}

                <div className="sidebar-nav-divider" />

                <button
                    type="button"
                    className="sidebar-nav-item logout"
                    onClick={onLogout}
                >
                    <LogOut size={20} />
                    Sair
                </button>
            </nav>
        </aside>
    );
}

export default SidebarNavigation;