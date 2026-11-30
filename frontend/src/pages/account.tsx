
import EditUserProfile from "../components/userProfile/EditUserProfile";
import "./Account.css";

function Account() {
    return (
        <div className="page">
            <h1>Minha conta</h1>

            {/*<UserProfile
                name="zezim"
                lastName="zuza"
                email="zezim@gmail.com"
                phone="88 9 99999999"
            />*/}

            <EditUserProfile
            />

        </div>
    );
}

export default Account;