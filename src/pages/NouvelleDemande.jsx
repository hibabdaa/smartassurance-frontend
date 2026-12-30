import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Toast from '../components/Toast';

const NouvelleDemande = () => {
    const navigate = useNavigate();
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(false);
    const [toast, setToast] = useState(null);

    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;

    const [formData, setFormData] = useState({
        clientId: '',
        montant: '',
        type: 'SANTE',
        dateDemande: new Date().toISOString().split('T')[0],
        dateSoin: '',
        description: ''
    });

    useEffect(() => {
        axios.get('https://smartassurance-backend-production-6c136e95.up.railway.app/api/clients')
            .then(res => setClients(res.data))
            .catch(err => setToast({ message: "Erreur chargement clients", type: 'error' }));
    }, []);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const url = `https://smartassurance-backend-production-6c136e95.up.railway.app/api/demandes?username=${encodeURIComponent(user.username)}`;
            await axios.post(url, {
                ...formData,
                clientId: Number.parseInt(formData.clientId, 10)
            });

            setToast({ message: "Demande créée avec succès !", type: 'success' });
            // On attend un peu avant de rediriger pour que l'utilisateur voit le message
            setTimeout(() => navigate('/demandes'), 1500);

        } catch (err) {
            console.error(err);
            setToast({ message: err.response?.data || "Erreur lors de la création.", type: 'error' });
            setLoading(false);
        }
    };

    return (
        <div className="container animate-fade-in" style={{ maxWidth: '700px' }}>
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

            <div className="card">
                <h2 style={{ marginBottom: '2rem', textAlign: 'center' }}>Créer une Demande</h2>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="demande-client" className="form-label">Client concerné *</label>
                        <select id="demande-client" name="clientId" value={formData.clientId} onChange={handleChange} required className="form-control">
                            <option value="">-- Choisir un client --</option>
                            {clients.map(c => (
                                <option key={c.id} value={c.id}>{c.nom} (ID: {c.id})</option>
                            ))}
                        </select>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group">
                            <label htmlFor="demande-type" className="form-label">Type *</label>
                            <select id="demande-type" name="type" value={formData.type} onChange={handleChange} className="form-control">
                                <option value="SANTE">Santé</option>
                                <option value="AUTO">Auto</option>
                                <option value="HABITATION">Habitation</option>
                                <option value="VOYAGE">Voyage</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label htmlFor="demande-montant" className="form-label">Montant (DH) *</label>
                            <input id="demande-montant" type="number" name="montant" value={formData.montant} onChange={handleChange} required className="form-control" placeholder="0.00" />
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group">
                            <label htmlFor="demande-date-demande" className="form-label">Date de la demande *</label>
                            <input id="demande-date-demande" type="date" name="dateDemande" value={formData.dateDemande} onChange={handleChange} required className="form-control" />
                        </div>
                        <div className="form-group">
                            <label htmlFor="demande-date-soin" className="form-label">Date des soins</label>
                            <input id="demande-date-soin" type="date" name="dateSoin" value={formData.dateSoin} onChange={handleChange} className="form-control" />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="demande-description" className="form-label">Description / Motif</label>
                        <textarea id="demande-description" name="description" value={formData.description} onChange={handleChange} className="form-control" rows="4" placeholder="Décrivez la raison de la demande..."></textarea>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                        <button type="submit" disabled={loading} className="btn btn-success" style={{ flex: 1, padding: '1rem' }}>
                            {loading ? 'Création...' : 'Créer la demande'}
                        </button>
                        <button type="button" onClick={() => navigate('/demandes')} className="btn btn-secondary" style={{ flex: 1, padding: '1rem', backgroundColor: 'var(--text-muted)' }}>
                            Annuler
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default NouvelleDemande;