import "./UserProfile.css";

interface IUserProfileProps{
    name: string;
    lastName: string;
    email: string;
    phone: string;
    onEdit?: () => void;
}
function UserProfile({name, lastName, email, phone, onEdit}: IUserProfileProps){
    return(
        <section className="user-profile">
            <div>
                <h4>Name</h4>
                <span>{name}</span>
            </div>
            <div>
                <h4>LastName</h4>
                <span>{lastName}</span>
            </div>
            <div>
                <h4>Email</h4>
                <span>{email}</span>
            </div>
            <div>
                <h4>Phone</h4>
                <span>{phone}</span>
            </div>
            <button>Editar</button>
        </section>
    );
}

export default UserProfile;