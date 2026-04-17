export const exportToCSV = (data, filename = 'patients_export') => {
    if (!data || !data.length) return;

    // Define headers
    const headers = ['Patient ID', 'Name', 'Aadhar ID', 'Phone', 'Issue', 'Visit Date'];
    
    // Helper: wrap numeric strings with ="value" so Excel treats them as text,
    // preventing scientific notation for large numbers like Aadhar (12-16 digits)
    const textCell = (value) => {
        if (!value) return '""';
        // Force Excel to treat as text by using ="value" format
        return `="${String(value).replace(/"/g, '""')}"`;
    };

    // Map data to rows
    const csvContent = [
        headers.join(','),
        ...data.map(row => [
            textCell(row.patient_id),
            `"${(row.name || '').replace(/"/g, '""')}"`,
            textCell(row.aadhar_id),
            textCell(row.phone),
            `"${row.issue ? row.issue.replace(/"/g, '""').replace(/\n/g, ' ') : ''}"`,
            `"${new Date(row.visit_date).toLocaleString()}"`
        ].join(','))
    ].join('\n');

    // BOM for proper UTF-8 in Excel
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }
};
