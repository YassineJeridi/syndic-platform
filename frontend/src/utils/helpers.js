export const formatDate = (date) => {
    return new Date(date).toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
};

export const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-TN', {
        style: 'currency',
        currency: 'TND'
    }).format(amount);
};

export const getStatusColor = (status) => {
    const colors = {
        'Payé': 'var(--success)',
        'En attente': 'var(--warning)',
        'En retard': 'var(--danger)',
        'Partiel': 'var(--info)',
        'Occupé': 'var(--success)',
        'Vacant': 'var(--warning)',
        'En rénovation': 'var(--info)'
    };
    return colors[status] || 'var(--text-secondary)';
};
