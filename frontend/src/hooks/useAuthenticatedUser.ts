import { useContext } from "react";
import { AuthContext } from "../contexts/AuthContext";

export function useAuthenticatedUser(){
    const context = useContext(AuthContext);

    if(!context) throw new Error("useAuth precisa estar dentro de um AuthProvider.");

    if(!context.logged) throw new Error("Nenhum usuário autenticado.");

    return {...context, logged: context.logged};
}