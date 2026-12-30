import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');

        try {
            // ⬇️ URL locale pour tester avec IntelliJ
            const response = await axios.post('https://smartassurance-backend-production-6c136e95.up.railway.app/api/auth/login', {
                username,
                password,
            });

            localStorage.setItem('user', JSON.stringify({
                username: response.data.username,
                role: response.data.role
            }));

            if (response.data.role === 'ADMIN') window.location.href = '/admin/dashboard';
            else if (response.data.role === 'GESTIONNAIRE') window.location.href = '/gestionnaire/dashboard';
            else window.location.href = '/client/dashboard';

        } catch (err) {
            setError(err.response?.data || "Identifiants invalides.");
        }
    };

    return (
        <div style={{
            display: 'flex',
            minHeight: 'calc(100vh - 80px)',
            background: 'linear-gradient(-45deg, #0f172a, #1e293b, #1e3a8a, #0f172a)',
            backgroundSize: '400% 400%',
            animation: 'gradientBG 15s ease infinite',
            position: 'relative',
            overflow: 'hidden'
        }}>

            <div style={{ position: 'absolute', top: '10%', left: '10%', width: '300px', height: '300px', background: '#3b82f6', borderRadius: '50%', filter: 'blur(100px)', opacity: 0.5 }}></div>
            <div style={{ position: 'absolute', bottom: '10%', right: '10%', width: '400px', height: '400px', background: '#8b5cf6', borderRadius: '50%', filter: 'blur(120px)', opacity: 0.4 }}></div>

            <div style={{
                display: 'flex',
                width: '100%',
                maxWidth: '1100px',
                margin: 'auto',
                zIndex: 1,
                padding: '2rem',
                alignItems: 'center',
                gap: '4rem'
            }}>

                <div style={{ flex: 1, display: 'none', flexDirection: 'column', color: 'white' }} className="desktop-branding">
                    <img src="/images/SmartAssurance Logo long.png" alt="Logo" style={{ width: '100%', maxWidth: '400px', marginBottom: '2rem', filter: 'brightness(0) invert(1)' }} />
                    <h1 style={{ fontSize: '3rem', lineHeight: 1.1, marginBottom: '1.5rem', color: 'white' }}>
                        Protégez ce qui <br/>
                        <span style={{ color: '#60a5fa' }}>compte le plus.</span>
                    </h1>
                    <p style={{ fontSize: '1.2rem', color: '#94a3b8', maxWidth: '400px' }}>
                        Rejoignez la plateforme intelligente qui simplifie la gestion de vos remboursements.
                    </p>
                </div>

                <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
                    <div style={{
                        background: 'rgba(255, 255, 255, 0.05)',
                        backdropFilter: 'blur(20px)',
                        WebkitBackdropFilter: 'blur(20px)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        padding: '3rem',
                        borderRadius: '24px',
                        width: '100%',
                        maxWidth: '450px',
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
                    }}>
                        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                            <h2 style={{ fontSize: '2rem', color: 'white', marginBottom: '0.5rem' }}>Connexion</h2>
                            <p style={{ color: '#94a3b8' }}>Accédez à votre espace sécurisé</p>
                        </div>

                        {error && (
                            <div style={{ background: 'rgba(239, 68, 68, 0.2)', border: '1px solid #ef4444', color: '#fca5a5', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', textAlign: 'center', fontSize: '0.9rem' }}>
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <div>
                                <label htmlFor="login-username" style={{ display: 'block', color: '#cbd5e1', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 500 }}>Nom d'utilisateur</label>
                                <input
                                    id="login-username"
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    required
                                    placeholder="ex: admin"
                                    style={{
                                        width: '100%',
                                        padding: '1rem',
                                        background: 'rgba(0,0,0,0.2)',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        borderRadius: '12px',
                                        color: 'white',
                                        fontSize: '1rem',
                                        outline: 'none',
                                        transition: 'border 0.3s'
                                    }}
                                />
                            </div>

                            <div>
                                <label htmlFor="login-password" style={{ display: 'block', color: '#cbd5e1', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 500 }}>Mot de passe</label>
                                <input
                                    id="login-password"
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    placeholder="••••••••"
                                    style={{
                                        width: '100%',
                                        padding: '1rem',
                                        background: 'rgba(0,0,0,0.2)',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        borderRadius: '12px',
                                        color: 'white',
                                        fontSize: '1rem',
                                        outline: 'none'
                                    }}
                                />
                            </div>

                            <button
                                type="submit"
                                style={{
                                    marginTop: '1rem',
                                    padding: '1rem',
                                    background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '12px',
                                    fontSize: '1.1rem',
                                    fontWeight: 'bold',
                                    cursor: 'pointer',
                                    boxShadow: '0 4px 15px rgba(59, 130, 246, 0.4)',
                                    transition: 'transform 0.2s'
                                }}
                                onMouseOver={(e) => e.target.style.transform = 'translateY(-2px)'}
                                onMouseOut={(e) => e.target.style.transform = 'translateY(0)'}
                            >
                                Se connecter
                            </button>
                        </form>

                        <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                            <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
                                Pas encore de compte ? <Link to="/register" style={{ color: '#60a5fa', fontWeight: 'bold', textDecoration: 'none' }}>S'inscrire</Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{__html: `
        @keyframes gradientBG {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @media (min-width: 900px) {
          .desktop-branding { display: flex !important; }
        }
      `}} />
        </div>
    );
};

export default Login;