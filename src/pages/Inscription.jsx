import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const Inscription = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        nom: '',
        email: '',
        telephone: '',
        type: 'PHYSIQUE'
    });
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await axios.post('https://smartassurance-backend-production-6c136e95.up.railway.app/api/auth/register', formData);
            alert("Compte créé avec succès ! Vous pouvez maintenant vous connecter.");
            await navigate('/login');
        } catch (err) {
            setError(err.response?.data || "Erreur lors de l'inscription.");
        }
    };

    const inputStyle = {
        width: '100%',
        padding: '0.8rem 1rem',
        background: 'rgba(0,0,0,0.2)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '12px',
        color: 'white',
        fontSize: '0.95rem',
        outline: 'none',
        fontFamily: 'inherit'
    };

    const labelStyle = {
        display: 'block',
        color: '#cbd5e1',
        marginBottom: '0.4rem',
        fontSize: '0.85rem',
        fontWeight: 500
    };

    return (
        <div style={{
            display: 'flex',
            minHeight: 'calc(100vh - 80px)',
            background: 'linear-gradient(-45deg, #0f172a, #1e293b, #1e3a8a, #0f172a)',
            backgroundSize: '400% 400%',
            animation: 'gradientBG 15s ease infinite',
            position: 'relative',
            overflow: 'hidden',
            alignItems: 'center',
            justifyContent: 'center'
        }}>

            {/* Halos lumineux */}
            <div style={{ position: 'absolute', top: '5%', right: '15%', width: '300px', height: '300px', background: '#3b82f6', borderRadius: '50%', filter: 'blur(100px)', opacity: 0.4 }}></div>
            <div style={{ position: 'absolute', bottom: '5%', left: '15%', width: '300px', height: '300px', background: '#8b5cf6', borderRadius: '50%', filter: 'blur(100px)', opacity: 0.3 }}></div>

            {/* Carte Glassmorphism */}
            <div style={{
                background: 'rgba(255, 255, 255, 0.05)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                padding: '2.5rem',
                borderRadius: '24px',
                width: '100%',
                maxWidth: '550px',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                zIndex: 1,
                margin: '2rem'
            }}>
                {/* Logo centré */}
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <img src="/images/SmartAssurance Logo long.png" alt="Logo" style={{ height: '60px', filter: 'brightness(0) invert(1)', marginBottom: '1rem' }} />
                    <h2 style={{ fontSize: '1.8rem', color: 'white', marginBottom: '0.5rem' }}>Créer un compte</h2>
                    <p style={{ color: '#94a3b8' }}>Rejoignez-nous en quelques secondes</p>
                </div>

                {error && (
                    <div style={{ background: 'rgba(239, 68, 68, 0.2)', border: '1px solid #ef4444', color: '#fca5a5', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', textAlign: 'center', fontSize: '0.9rem' }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

                    {/* Grid pour les 2 premiers champs */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label htmlFor="inscription-username" style={labelStyle}>Nom d'utilisateur *</label>
                            <input id="inscription-username" type="text" name="username" required onChange={handleChange} style={inputStyle} />
                        </div>
                        <div>
                            <label htmlFor="inscription-password" style={labelStyle}>Mot de passe *</label>
                            <input id="inscription-password" type="password" name="password" required onChange={handleChange} style={inputStyle} />
                        </div>
                    </div>

                    <div>
                        <label htmlFor="inscription-type" style={labelStyle}>Type de compte *</label>
                        <select id="inscription-type" name="type" onChange={handleChange} style={inputStyle}>
                            <option value="PHYSIQUE" style={{color: 'black'}}>Personne Physique</option>
                            <option value="SOCIETE" style={{color: 'black'}}>Société / Entreprise</option>
                        </select>
                    </div>

                    <div>
                        <label htmlFor="inscription-nom" style={labelStyle}>{formData.type === 'SOCIETE' ? "Raison sociale *" : "Nom complet *"}</label>
                        <input
                            id="inscription-nom"
                            type="text"
                            name="nom"
                            placeholder={formData.type === 'SOCIETE' ? "Ex: SARL Tech" : "Ex: Ahmed Alami"}
                            required
                            onChange={handleChange}
                            style={inputStyle}
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label htmlFor="inscription-email" style={labelStyle}>Email *</label>
                            <input id="inscription-email" type="email" name="email" required onChange={handleChange} style={inputStyle} />
                        </div>
                        <div>
                            <label htmlFor="inscription-telephone" style={labelStyle}>Téléphone</label>
                            <input id="inscription-telephone" type="text" name="telephone" onChange={handleChange} style={inputStyle} />
                        </div>
                    </div>

                    <button type="submit" style={{
                        marginTop: '1.5rem',
                        padding: '1rem',
                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '12px',
                        fontSize: '1.1rem',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        boxShadow: '0 4px 15px rgba(16, 185, 129, 0.4)',
                        transition: 'transform 0.2s'
                    }}
                            onMouseOver={(e) => e.target.style.transform = 'translateY(-2px)'}
                            onMouseOut={(e) => e.target.style.transform = 'translateY(0)'}
                    >
                        S'inscrire
                    </button>
                </form>

                <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                    <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
                        Déjà un compte ? <Link to="/login" style={{ color: '#60a5fa', fontWeight: 'bold', textDecoration: 'none' }}>Se connecter</Link>
                    </p>
                </div>
            </div>

            {/* Animation CSS */}
            <style dangerouslySetInnerHTML={{__html: `
                @keyframes gradientBG {
                    0% { background-position: 0% 50%; }
                    50% { background-position: 100% 50%; }
                    100% { background-position: 0% 50%; }
                }
            `}} />
        </div>
    );
};

export default Inscription;