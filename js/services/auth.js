import supabase from './supabase.js';

export const authService = {
    async login(email, password) {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });
        if (error) throw error;
        return data;
    },

    async logout() {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
        window.location.href = 'index.html';
    },

    async getCurrentUser() {
        const { data: { user } } = await supabase.auth.getUser();
        return user;
    },

    async checkAuth() {
        const user = await this.getCurrentUser();
        if (!user && !window.location.pathname.includes('index.html')) {
            window.location.href = 'index.html';
        }
    }
};
