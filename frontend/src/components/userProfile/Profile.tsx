import { useState} from "react";
import { useAuthenticatedUser } from "../../hooks/useAuthenticatedUser";
import EditUserProfile from "./EditUserProfile";
import ProfileHeader from "./ProfileHeader";
import UserInfo from "./UserInfo";

import "./Profile.css";

export function Profile() {
    const [isEditing, setIsEditing] = useState(false);

    const context = useAuthenticatedUser();

    if (!context) {
        throw new Error("Profile precisa estar dentro de um AuthContext");
    }

    if (!context.logged) {
        throw new Error("Não há nenhum usuário logado no momento.");
    }


    return (
        <div className="profile-container">
            <ProfileHeader
                name={context.logged.nomeUsuario}
                lastName={context.logged.sobrenome}
                email={context.logged.email}
                avatarUrl={context.logged.avatarUrl}
            />

            {isEditing ? (
                <EditUserProfile
                    onBack={() => setIsEditing(false)}
                />
            ) : (
                <UserInfo
                    name={context.logged.nomeUsuario}
                    lastName={context.logged.sobrenome}
                    email={context.logged.email}
                    phone={context.logged.telefone}
                    onEdit={() => setIsEditing(true)}
                />
            )}
        </div>
    );
}

export default Profile;