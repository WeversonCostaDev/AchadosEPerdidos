import { useState } from "react";
import EmailStep from "./steps/EmailStep";
import PasswordStep from "./steps/PasswordStep";
import {register} from "../../services/authService";

import "./Register.css";
import { toast } from "sonner";

interface IRegisterProps{
    onLogin: () => void;
}

function Register({onLogin}: IRegisterProps){
    const [step, setStep]= useState(1);
    const [email, setEmail] = useState("");

    const createAccount = async (password: string):Promise<void>=>{
        try{
            const response = await register({email, password});
            console.log(response);
            toast.success(response.message);
            onLogin();
        }
        catch(error){
            if(error instanceof Error)
            {
                console.log(`Erro ao realizar cadastro: ${error}`);
                toast.error(error.message);
            }
        }
        
    }

    return(
        <div className="register-form">
            {step === 1 && (
                <EmailStep
                    onBack={onLogin}
                    nextStep={() => setStep(2)}
                    setEmail={setEmail}
                    email={email}
                />
            )}

            {step === 2 && (
                <PasswordStep
                    onBack={()=> setStep(1)}
                    onNext={createAccount}
                />
            )}
        </div>
    );
}

export default Register;