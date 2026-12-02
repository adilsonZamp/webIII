import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import Aplicacao from "./App.jsx";
import { BrowserRouter } from "react-router-dom";
import { ProvedorAutenticacao } from "./contexts/ContextoAutenticacao.jsx";
import { GoogleOAuthProvider } from "@react-oauth/google";

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <GoogleOAuthProvider
            clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || ""}
        >
            <BrowserRouter>
                <ProvedorAutenticacao>
                    <Aplicacao />
                </ProvedorAutenticacao>
            </BrowserRouter>
        </GoogleOAuthProvider>
    </StrictMode>,
);
