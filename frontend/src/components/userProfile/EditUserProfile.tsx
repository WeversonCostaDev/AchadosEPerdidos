import { useContext } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import type { IUser } from "../../services/userService";
import { UserUpdate } from "../../services/userService";
import "./EditUserProfile.css";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";

interface IEditUserProfile{
    onBack: () => void;
}

function EditUserProfile({onBack}: IEditUserProfile){

    const context = useContext(AuthContext);
    if(!context) throw new Error("EditUserProfile precisa estar dentro de um AuthContext!");
    if(!context.logged) throw new Error("Não há nenhum usuário logado no momento!");

    const userLogged = context.logged;

    const handleEdit = async (event: React.SubmitEvent<HTMLFormElement>) => {
        
         event.preventDefault();

        const data = new FormData(event.currentTarget);
        const nameForm = data.get("name");
        const lastNameForm = data.get("lastName");
        const emailForm = data.get("email");
        const phoneForm = data.get("phone");

        const user: Partial<IUser> = {
            id: userLogged.id,
        }

        nameForm ? user.name = nameForm.toString() : null;
        lastNameForm ? user.lastName = lastNameForm.toString() : null; 
        emailForm ? user.email = emailForm.toString() : null;
        phoneForm ? user.phone = phoneForm.toString(): null;

        try{
            const response = await UserUpdate(userLogged.id, user);
            console.log("Resposta do serviço:", response);
            toast.success(response.message)
            if(!context.logged) return;
            context.setUser(response.data);
        }
        catch(error){
            if(error instanceof Error){
                toast.error(error.message);
            }
        }
        
    };

    return(
        <form className="edit-user-profile" onSubmit={handleEdit}>
            <button type="button" className="back-button" onClick={onBack}>
                <ArrowLeft size={16} />
                Voltar
            </button>
            <h2>Editar perfil</h2>

            <div className="form-group">
                <label htmlFor="name">Nome</label>
                <input id="name" name="name" type="text" placeholder="Seu nome" defaultValue={context.logged.name} />
            </div>

            <div className="form-group">
                <label htmlFor="lastName">Sobrenome</label>
                <input id="lastName" name="lastName" type="text" placeholder="Seu sobrenome" defaultValue={context.logged.lastName}/>
            </div>

            <div className="form-group">
                <label htmlFor="email">Email</label>
                <input id="email" name="email" type="email" placeholder="seu@email.com" defaultValue={context.logged.email}/>
            </div>

            <div className="form-group">
                <label htmlFor="phone">Telefone</label>
                <input id="phone" name="phone" type="tel" placeholder="(00) 00000-0000" defaultValue={context.logged.phone}/>
            </div>

            <button type="submit">Salvar alterações</button>
        </form>
    );
}

export default EditUserProfile;