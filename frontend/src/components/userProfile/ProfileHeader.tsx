import { UserRound, Camera } from "lucide-react";
import { updateUserAvatar } from "../../services/userService";
import "./ProfileHeader.css";
import { useRef } from "react";
import { useAuthenticatedUser } from "../../hooks/useAuthenticatedUser";

interface IProfileHeaderProps {
    name: string;
    lastName: string;
    email: string;
    avatarUrl?: string;
    
}

function ProfileHeader({ name, lastName, email, avatarUrl}: IProfileHeaderProps) {
    const context = useAuthenticatedUser();
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    function handleSelectPhoto() {
        fileInputRef.current?.click();
    }

    async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0]

        if(file){
            try{
                const response = await updateUserAvatar(context.logged.id, file);
                context.setUser(response.data);
                console.log(response.message);

            }
            catch(error){
                if(error instanceof Error){
                    console.log(error.message);
                }
            }
        }

        event.target.value="";
    }

    return (
        <section className="profile-header">
            <div className="profile-avatar">
                {avatarUrl ? (
                    <img src={avatarUrl} alt="Foto de perfil" />
                ):
                    <UserRound size={40}/>
                }
            </div>

            <div className="profile-header-info">
                <h2>{name} {lastName}</h2>
                <span>{email}</span>

                <button onClick={handleSelectPhoto}className="profile-change-photo">
                    <Camera size={16} />
                    Trocar foto
                </button>
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleFileChange}
                />
            </div>
        </section>
    );
}

export default ProfileHeader;