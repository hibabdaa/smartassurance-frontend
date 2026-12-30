import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Toast from '../components/Toast';
import ConfirmModal from '../components/ConfirmModal';

const AdminUtilisateurs = () => {
    const [utilisateurs, setUtilisateurs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editId, setEditId] = useState(null);
    const [toast, setToast] = useState(null);
    const [confirmData, setConfirmData] = useState(null); // Pour la modale

    const [formData, setFormData] = useState({ username: '', password: '', role: 'GESTIONNAIRE', email: '', nom: '' });

    const fetchUsers = async () => {
        try {
            const response = await axios.get('https://smartassurance-backend-production-6c136e95.up.railway.app/api/auth/utilisateurs');
            setUtilisateurs(response.data);
        } catch (err) {
            console.error(err);
            setToast({ message: "Erreur lors du chargement des utilisateurs", type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void fetchUsers();
    }, []);

    const handleEdit = (user) => {
        setEditId(user.id);
        setFormData({ username: user.username, email: user.email || '', role: user.role, password: '', nom: '' });
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Modification ici : on ouvre la modale au lieu du window.confirm
    const handleDeleteClick = (id) => {
        setConfirmData({
            id,
            message: "Voulez-vous vraiment désactiver cet utilisateur ? Ses demandes en attente seront automatiquement rejetées."
        });
    };

    const handleConfirmDelete = async () => {
        if (!confirmData) return;
        const { id } = confirmData;
        setConfirmData(null);

        try {
            await axios.delete(`https://smartassurance-backend-production-6c136e95.up.railway.app/api/auth/utilisateurs/${id}`);
            setToast({ message: "Utilisateur désactivé avec succès.", type: 'success' });
            await fetchUsers();
        } catch (err) {
            setToast({ message: "Erreur lors de la désactivation.", type: 'error' });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const dataToSend = {
            username: formData.username,
            email: formData.email,
            role: formData.role
        };

        if (formData.password && formData.password.trim() !== '') {
            dataToSend.password = formData.password;
        }

        try {
            if (editId) {
                await axios.put(`https://smartassurance-backend-production-6c136e95.up.railway.app/api/auth/utilisateurs/${editId}`, dataToSend);
                setToast({ message: "Utilisateur modifié avec succès !", type: 'success' });
            } else {
                if (formData.role === 'CLIENT') {
                    dataToSend.nom = formData.nom;
                }
                await axios.post('https://smartassurance-backend-production-6c136e95.up.railway.app/api/auth/utilisateurs', dataToSend);
                setToast({ message: "Utilisateur créé avec succès !", type: 'success' });
            }
            setShowForm(false);
            setEditId(null);
            setFormData({ username: '', password: '', role: 'GESTIONNAIRE', email: '', nom: '' });
            await fetchUsers();
        } catch (err) {
            let errorMessage = "Erreur inconnue";
            if (typeof err.response?.data === 'string') errorMessage = err.response.data;
            else if (err.response?.data?.message) errorMessage = err.response.data.message;
            else if (err.message) errorMessage = err.message;
            setToast({ message: errorMessage, type: 'error' });
        }
    };

    return (
        <div className="container animate-fade-in">
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
            {confirmData && (
                <ConfirmModal
                    message={confirmData.message}
                    onConfirm={handleConfirmDelete}
                    onCancel={() => setConfirmData(null)}
                />
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ color: 'var(--primary)' }}>Gestion des Utilisateurs</h1>
                    <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>Gérez les comptes des gestionnaires, clients et administrateurs.</p>
                </div>
                <button
                    onClick={() => {
                        setShowForm(!showForm);
                        setEditId(null);
                        setFormData({ username: '', password: '', role: 'GESTIONNAIRE', email: '', nom: '' });
                    }}
                    className="btn btn-primary"
                >
                    {showForm ? 'Annuler' : '+ Nouvel Utilisateur'}
                </button>
            </div>

            {showForm && (
                <div className="card" style={{ marginBottom: '2rem' }}>
                    <h3 style={{ marginBottom: '1.5rem' }}>{editId ? 'Modifier' : 'Créer'} un compte</h3>
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div className="form-group">
                                <label htmlFor="utilisateur-username" className="form-label">Nom d'utilisateur *</label>
                                <input id="utilisateur-username" type="text" placeholder="ex: gestionnaire2" value={formData.username} required onChange={e => setFormData({...formData, username: e.target.value})} className="form-control" />
                            </div>
                            <div className="form-group">
                                <label htmlFor="utilisateur-password" className="form-label">Mot de passe {editId ? '(laisser vide)' : '*'}</label>
                                <input id="utilisateur-password" type="password" placeholder="••••••••" required={!editId} onChange={e => setFormData({...formData, password: e.target.value})} className="form-control" />
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div className="form-group">
                                <label htmlFor="utilisateur-role" className="form-label">Rôle *</label>
                                <select id="utilisateur-role" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} className="form-control">
                                    <option value="GESTIONNAIRE">Gestionnaire</option>
                                    <option value="CLIENT">Client</option>
                                    <option value="ADMIN">Admin</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label htmlFor="utilisateur-email" className="form-label">Email</label>
                                <input id="utilisateur-email" type="email" placeholder="email@exemple.com" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="form-control" />
                            </div>
                        </div>

                        {formData.role === 'CLIENT' && !editId && (
                            <div className="form-group">
                                <label htmlFor="utilisateur-nom" className="form-label">Nom complet / Raison sociale *</label>
                                <input id="utilisateur-nom" type="text" placeholder="ex: SARL Tech" required onChange={e => setFormData({...formData, nom: e.target.value})} className="form-control" />
                            </div>
                        )}

                        <button type="submit" className="btn btn-success" style={{ marginTop: '1rem' }}>
                            {editId ? 'Enregistrer les modifications' : 'Créer le compte'}
                        </button>
                    </form>
                </div>
            )}

            <div className="table-container">
                <table className="table">
                    <thead>
                    <tr>
                        <th>ID</th>
                        <th>Username</th>
                        <th>Email</th>
                        <th>Rôle</th>
                        <th>Statut</th>
                        <th>Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {loading ? (
                        <tr><td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>Chargement...</td></tr>
                    ) : utilisateurs.length === 0 ? (
                        <tr><td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>Aucun utilisateur trouvé.</td></tr>
                    ) : (
                        utilisateurs.map(u => (
                            <tr key={u.id}>
                                <td style={{ fontWeight: 600, color: 'var(--primary)' }}>#{u.id}</td>
                                <td>{u.username}</td>
                                <td>{u.email || '-'}</td>
                                <td><span className="badge bg-warning">{u.role}</span></td>
                                <td>
                                    {u.actif ? (
                                        <span className="badge bg-success">Actif</span>
                                    ) : (
                                        <span className="badge bg-danger">Désactivé</span>
                                    )}
                                </td>
                                <td>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button onClick={() => handleEdit(u)} className="btn btn-outline" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>Modifier</button>
                                        {u.actif && (
                                            <button onClick={() => handleDeleteClick(u.id)} className="btn btn-danger" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>Désactiver</button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))
                    )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminUtilisateurs;