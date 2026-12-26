/** Simule une session ouverte (même format que Login.jsx). */
export const connecter = (role, username = 'sara') => {
    localStorage.setItem('user', JSON.stringify({ username, role }));
};

/** Les labels des formulaires ne sont pas tous liés à leur champ : on cible par `name`. */
export const champ = (name) => document.querySelector(`[name="${name}"]`);

/** Erreur au format Axios. */
export const erreurHttp = (data) => Object.assign(new Error('Request failed'), { response: { data } });
