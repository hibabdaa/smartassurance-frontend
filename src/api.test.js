import { it, expect } from 'vitest';
import axios from 'axios';
import { BASE_URL } from './api';

it('envoie le cookie de session avec chaque appel axios', async () => {
    let config;
    await axios.get(`${BASE_URL}/api/demandes`, {
        adapter: async (c) => {
            config = c;
            return { data: [], status: 200, statusText: 'OK', headers: {}, config: c };
        },
    });
    expect(config.withCredentials).toBe(true);
});
