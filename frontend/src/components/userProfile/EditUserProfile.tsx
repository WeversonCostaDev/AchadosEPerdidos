import { useAuthenticatedUser } from "../../hooks/useAuthenticatedUser";
import type {UsuarioPublico} from "../../types/user";
import { UserUpdate } from "../../services/userService";
import "./EditUserProfile.css";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";

interface IEditUserProfile{
    onBack: () => void;
}

function EditUserProfile({onBack}: IEditUserProfile){

    const context = useAuthenticatedUser();
    const userLogged = context.logged;

    const handleEdit = async (event: React.SubmitEvent<HTMLFormElement>) => {
        
         event.preventDefault();

        const data = new FormData(event.currentTarget);
        const nameForm = data.get("name");
        const lastNameForm = data.get("lastName");
        const emailForm = data.get("email");
        const phoneForm = data.get("phone");

        const user: Partial<UsuarioPublico> = {
            id: userLogged.id,
        }

        nameForm ? user.nomeUsuario = nameForm.toString() : null;
        lastNameForm ? user.sobrenome = lastNameForm.toString() : null; 
        emailForm ? user.email = emailForm.toString() : null;
        phoneForm ? user.telefone = phoneForm.toString(): null;

        try{
            const response = await UserUpdate(user);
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
                <input id="name" name="name" type="text" placeholder="Seu nome" defaultValue={context.logged.nomeUsuario} />
            </div>

            <div className="form-group">
                <label htmlFor="lastName">Sobrenome</label>
                <input id="lastName" name="lastName" type="text" placeholder="Seu sobrenome" defaultValue={context.logged.sobrenome}/>
            </div>

            <div className="form-group">
                <label htmlFor="email">Email</label>
                <input id="email" name="email" type="email" placeholder="seu@email.com" defaultValue={context.logged.email}/>
            </div>

            <div className="form-group">
                <label htmlFor="phone">Telefone</label>
                <input id="phone" name="phone" type="tel" placeholder="(00) 00000-0000" defaultValue={context.logged.telefone || "Não informado"}/>
            </div>

            <button type="submit">Salvar alterações</button>
        </form>
    );
}

export default EditUserProfile;