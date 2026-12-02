import { Navigate, Route, Routes } from "react-router-dom";
import Painel from "./pages/Painel/Painel";
import RotaPrivada from "./components/RotaPrivada";
import Entrar from "./pages/Entrar/Entrar";
import Historico from "./pages/Historico/Historico";

function Aplicacao() {
    return (
        <Routes>
            <Route path="/entrar" element={<Entrar />} />
            <Route
                path="/"
                element={
                    <RotaPrivada>
                        <Painel />
                    </RotaPrivada>
                }
            />
            <Route
                path="/painel"
                element={
                    <RotaPrivada>
                        <Painel />
                    </RotaPrivada>
                }
            />
            <Route
                path="/historico"
                element={
                    <RotaPrivada>
                        <Historico />
                    </RotaPrivada>
                }
            />
            <Route
                path="/registrar"
                element={<Navigate to="/entrar" replace />}
            />
            <Route path="/usuarios" element={<Navigate to="/" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

export default Aplicacao;
