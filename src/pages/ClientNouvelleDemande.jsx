import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Toast from '../components/Toast';

const ClientNouvelleDemande = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(false);
    const [toast, setToast] = useState(null);

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            setUser(JSON.parse(userStr));
        } else {
            void navigate('/login');
        }
    }, [navigate]);

    const [formData, setFormData] = useState({
        montant: '',
        type: 'SANTE',
        dateDemande: new Date().toISOString().split('T')[0],
        dateSoin: '',
        description: ''
    });

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!user || !user.username) {
            await navigate('/login');
            return;
        }

        setLoading(true);
        try {
            const url = `https://smartassurance-backend-production-6c136e95.up.railway.app/api/demandes?username=${encodeURIComponent(user.username)}`;
            await axios.post(url, formData);

            setToast({ message: "Demande soumise avec succès !", type: 'success' });
            setTimeout(() => navigate('/client/dashboard'), 1500);

        } catch (err) {
            console.error(err);
            setToast({ message: err.response?.data || "Erreur lors de la création de la demande.", type: 'error' });
            setLoading(false);
        }
    };

    if (!user) return <div className="container" style={{ textAlign: 'center', padding: '4rem' }}>Chargement...</div>;

    return (
        <div className="container animate-fade-in" style={{ maxWidth: '700px' }}>
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

            <div className="card">
                <h2 style={{ marginBottom: '2rem', textAlign: 'center' }}>Soumettre une Demande</h2>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="client-demande-type" className="form-label">Type de remboursement *</label>
                        <select id="client-demande-type" name="type" value={formData.type} onChange={handleChange} className="form-control">
                            <option value="SANTE">Santé</option>
                            <option value="AUTO">Auto</option>
                            <option value="HABITATION">Habitation</option>
                            <option value="VOYAGE">Voyage</option>
                        </select>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group">
                            <label htmlFor="client-demande-montant" className="form-label">Montant (DH) *</label>
                            <input id="client-demande-montant" type="number" name="montant" value={formData.montant} onChange={handleChange} required className="form-control" placeholder="0.00" />
                        </div>
                        <div className="form-group">
                            <label htmlFor="client-demande-date-soin" className="form-label">Date des soins</label>
                            <input id="client-demande-date-soin" type="date" name="dateSoin" value={formData.dateSoin} onChange={handleChange} className="form-control" />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="client-demande-date-demande" className="form-label">Date de la demande *</label>
                        <input id="client-demande-date-demande" type="date" name="dateDemande" value={formData.dateDemande} onChange={handleChange} required className="form-control" />
                    </div>

                    <div className="form-group">
                        <label htmlFor="client-demande-description" className="form-label">Description / Motif</label>
                        <textarea id="client-demande-description" name="description" value={formData.description} onChange={handleChange} className="form-control" rows="4" placeholder="Décrivez la raison de votre demande..." />
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                        <button type="submit" disabled={loading} className="btn btn-success" style={{ flex: 1, padding: '1rem' }}>
                            {loading ? 'Envoi en cours...' : 'Soumettre la demande'}
                        </button>
                        <button type="button" onClick={() => navigate('/client/dashboard')} className="btn btn-secondary" style={{ flex: 1, padding: '1rem', backgroundColor: 'var(--text-muted)' }}>
                            Annuler
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ClientNouvelleDemande;