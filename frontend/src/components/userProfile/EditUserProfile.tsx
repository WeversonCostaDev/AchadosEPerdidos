import { useContext } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import type { IUser } from "../../services/userService";
import { UserUpdate } from "../../services/userService";
import { toast } from "sonner";

function EditUserProfile(){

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
        <form onSubmit={handleEdit}>
            <label htmlFor="name">Nome</label>
            <input id="name" name="name" type="text"/>

            <label htmlFor="lastName">Sobrenome</label>
            <input id="lastName" name="lastName" type="text"/>

            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="text"/>

            <label htmlFor="phone">Telefone</label>
            <input id="phone" name="phone" type="tel"/>
            
            <button type="submit">Salvar</button>
        </form>
    );
}

export default EditUserProfile;