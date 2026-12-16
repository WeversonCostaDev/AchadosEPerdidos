import { useState} from "react";
import { useAuthenticatedUser } from "../../../hooks/useAuthenticatedUser";
import EditUserProfile from "./EditUserProfile";
import ProfileHeader from "./ProfileHeader";
import UserInfo from "./UserInfo";
import { formatUserData } from "../../../Utils/formatUserData";

import "./Profile.css";

export function Profile() {
    const [isEditing, setIsEditing] = useState(false);

    const context = useAuthenticatedUser();

    const user = formatUserData(context.logged);

    return (
        <div className="profile-container">
            <ProfileHeader
                name={user.nome}
                lastName={user.sobrenome || ""}
                email={user.email}
                avatarUrl={user.avatarUrl}
            />

            {isEditing ? (
                <EditUserProfile
                    onBack={() => setIsEditing(false)}
                />
            ) : (
                <UserInfo
                    name={user.nome || ""}
                    lastName={user.sobrenome}
                    email={user.email}
                    phone={user.telefone}
                    onEdit={() => setIsEditing(true)}
                />
            )}
        </div>
    );
}

export default Profile;