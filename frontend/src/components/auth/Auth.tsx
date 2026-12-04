
import Dropdown from "../dropdown/Dropdown";
import "./Auth.css"
import "./AuthContent";
import AuthContent from "./AuthContent";

interface IAuthProps{
    dropdownName: string;
}

function Auth({dropdownName}: IAuthProps){
    return(

        <Dropdown dropdownName={dropdownName}>
            <AuthContent/>
        </Dropdown>
    );
}

export default Auth;