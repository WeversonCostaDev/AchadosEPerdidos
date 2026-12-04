import "./UserInfo.css";

interface IUserProfileProps {
    name: string;
    lastName: string | null;
    email: string;
    phone: string | null;
    onEdit?: () => void;
}

function UserInfo({
    name,
    lastName,
    email,
    phone,
    onEdit
}: IUserProfileProps) {
    return (
        <section className="user-profile">
            <h3>Informações pessoais</h3>

            <div className="user-profile-fields">
                <div>
                    <h4>Nome</h4>
                    <span>{name}</span>
                </div>

                <div>
                    <h4>Sobrenome</h4>
                    <span>{lastName || "Não informado"}</span>
                </div>

                <div>
                    <h4>E-mail</h4>
                    <span>{email}</span>
                </div>

                <div>
                    <h4>Telefone</h4>
                    <span>{phone || "Não informado"}</span>
                </div>
            </div>

            <button onClick={onEdit}>
                Editar informações
            </button>
        </section>
    );
}

export default UserInfo;