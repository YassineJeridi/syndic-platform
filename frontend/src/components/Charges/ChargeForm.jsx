import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../../services/api';
import Input from '../Common/Input';
import Select from '../Common/Select';
import Button from '../Common/Button';
import styles from './ChargeForm.module.css';

const ChargeForm = ({ charge, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        buildingId: '',
        name: '',
        description: '',
        amount: '',
        type: 'Fixe',
        category: 'Entretien',
        fixedDate: ''
    });
    const [buildings, setBuildings] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const chargeTypes = [
        { value: 'Fixe', label: 'Fixe' },
        { value: 'Variable', label: 'Variable' }
    ];

    const categories = [
        { value: 'Entretien', label: 'Entretien' },
        { value: 'Réparation', label: 'Réparation' },
        { value: 'Services', label: 'Services' },
        { value: 'Autres', label: 'Autres' }
    ];

    useEffect(() => {
        fetchBuildings();
        if (charge) {
            setFormData(charge);
        }
    }, [charge]);

    const fetchBuildings = async () => {
        try {
            const response = await api.get('/buildings');
            setBuildings(response.data);
        } catch (error) {
            console.error('Erreur:', error);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (charge?._id) {
                await api.put(`/charges/${charge._id}`, formData);
            } else {
                await api.post('/charges', formData);
            }
            onSave();
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur');
        } finally {
            setLoading(false);
        }
    };

    return (
        <motion.form
            onSubmit={handleSubmit}
            className={styles.form}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
        >
            {error && <div className={styles.error}>{error}</div>}

            <Select
                label="Immeuble"
                name="buildingId"
                value={formData.buildingId}
                onChange={handleChange}
                options={buildings.map((b) => ({ value: b._id, label: b.name }))}
                required
            />

            <Input
                label="Nom"
                name="name"
                placeholder="Nom"
                value={formData.name}
                onChange={handleChange}
                required
            />

            <Input
                label="Description"
                name="description"
                placeholder="Description"
                value={formData.description}
                onChange={handleChange}
            />

            <Input
                label="Montant"
                name="amount"
                type="number"
                placeholder="0"
                value={formData.amount}
                onChange={handleChange}
                required
            />

            <Select
                label="Type"
                name="type"
                value={formData.type}
                onChange={handleChange}
                options={chargeTypes}
            />

            <Select
                label="Catégorie"
                name="category"
                value={formData.category}
                onChange={handleChange}
                options={categories}
            />

            {formData.type === 'Fixe' && (
                <Input
                    label="Date fixe"
                    name="fixedDate"
                    type="date"
                    value={formData.fixedDate}
                    onChange={handleChange}
                />
            )}

            <div className={styles.actions}>
                <Button type="submit" loading={loading}>
                    Sauvegarder
                </Button>
                <Button type="button" variant="outline" onClick={onCancel}>
                    Annuler
                </Button>
            </div>
        </motion.form>
    );
};

export default ChargeForm;
