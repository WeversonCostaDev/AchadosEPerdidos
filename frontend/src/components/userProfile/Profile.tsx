import { useState } from "react";
import EditUserProfile from "./EditUserProfile";
import UserInfo from "./UserInfo";
import { useContext } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import "./Profile.css";

export function Profile(){
    const [isEditing, setIsEditing] = useState(false);
    const context = useContext(AuthContext);
    if(!context) throw new Error("Profile precisa estar dentro de um AuthContext");
    if(!context.logged) throw new Error("Não há nenhum usuário logado no momento.");

    return(
        <div className="profile-container">
            {isEditing ? (
                <EditUserProfile
                    onBack={() => setIsEditing(false)}
                />    
            ):
                <UserInfo
                    name={context.logged.name}
                    lastName={context.logged.lastName}
                    email={context.logged.email}
                    phone={context.logged.phone}
                    onEdit={()=> setIsEditing(true)}
                />
            }
        </div>
    );
}

export default Profile;