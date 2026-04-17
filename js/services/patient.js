import supabase from './supabase.js';

export const patientService = {
    async getPatients({ searchTerm = '', limit = 10, offset = 0 } = {}) {
        let query = supabase
            .from('patients')
            .select('*', { count: 'exact' });

        if (searchTerm) {
            query = query.or(`name.ilike.%${searchTerm}%,phone.ilike.%${searchTerm}%`);
        }

        const { data, count, error } = await query
            .order('visit_date', { ascending: false })
            .range(offset, offset + limit - 1);

        if (error) throw error;
        return { data, count };
    },

    async createPatient(patientData) {
        const { data, error } = await supabase
            .from('patients')
            .insert([patientData])
            .select();
        
        if (error) throw error;
        return data[0];
    },

    async updatePatient(id, patientData) {
        const { data, error } = await supabase
            .from('patients')
            .update(patientData)
            .eq('id', id)
            .select();

        if (error) throw error;
        return data[0];
    },

    async deletePatient(id) {
        const { error } = await supabase
            .from('patients')
            .delete()
            .eq('id', id);
        
        if (error) throw error;
    },

    async getStats() {
        const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0];
        
        const { count: total, error: e1 } = await supabase
            .from('patients')
            .select('*', { count: 'exact', head: true });

        const { count: todayCount, error: e2 } = await supabase
            .from('patients')
            .select('*', { count: 'exact', head: true })
            .gte('visit_date', today);

        if (e1 || e2) throw e1 || e2;
        return { total, today: todayCount };
    },

    async getAllPatientsForExport() {
        const { data, error } = await supabase
            .from('patients')
            .select('*')
            .order('visit_date', { ascending: false });
        
        if (error) throw error;
        return data;
    }
};
