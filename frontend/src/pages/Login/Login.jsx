import { useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../../contexts/AuthContext';
import './AuthPages.css';

function Login() {
    const { carregando, erro, entrarComGoogle } = useAuth();
    const navigate = useNavigate();

    const handleGoogle = async ({ credential }) => {
        if (credential && await entrarComGoogle(credential)) navigate('/');
    };

    return (
        <main className="auth-page">
            <section className="auth-panel">
                <aside className="auth-showcase" aria-hidden="true">
                    <div className="auth-brand"><span className="auth-brand-mark"><span /></span><span>ECOTRACK</span></div>
                    <div className="auth-showcase-orbit auth-showcase-orbit-one" />
                    <div className="auth-showcase-orbit auth-showcase-orbit-two" />
                    <div className="auth-showcase-copy">
                        <span className="auth-showcase-kicker">MONITORAMENTO AMBIENTAL</span>
                        <h2>Dados ambientais para cidades mais conscientes.</h2>
                    </div>
                    <div className="auth-showcase-footer">CLIMA · QUALIDADE DO AR · CIDADES</div>
                </aside>
                <div className="auth-content">
                    <div className="auth-form-wrap">
                        <span className="auth-kicker">BEM-VINDO AO ECOTRACK</span>
                        <h1>Entrar</h1>
                        <p className="auth-description">Acesse com sua conta Google para acompanhar os indicadores ambientais.</p>
                        {erro && <p className="auth-error" role="alert">{erro}</p>}
                        <div className="auth-google">
                            {carregando ? <p role="status">Verificando sessão...</p> : (
                                <GoogleLogin onSuccess={handleGoogle} onError={() => {}} />
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}

export default Login;
