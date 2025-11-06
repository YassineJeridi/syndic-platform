import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../../services/api';
import Input from '../Common/Input';
import Button from '../Common/Button';
import { useNotification } from '../../context/NotificationContext';
import styles from './OwnerForm.module.css';

const OwnerForm = ({ owner, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        email: '',
        address: ''
    });
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const { success, error: errorNotif } = useNotification();

    useEffect(() => {
        if (owner) {
            setFormData({
                name: owner.name || '',
                phone: owner.phone || '',
                email: owner.email || '',
                address: owner.address || ''
            });
        }
    }, [owner]);

    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Nom requis';
        }

        if (!formData.phone.trim()) {
            newErrors.phone = 'Téléphone requis';
        }

        if (formData.email && !formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
            newErrors.email = 'Email invalide';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: '' }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            errorNotif('Veuillez corriger les erreurs du formulaire');
            return;
        }

        setLoading(true);

        try {
            if (owner?._id) {
                await api.put(`/owners/${owner._id}`, formData);
                success('Propriétaire modifié avec succès');
            } else {
                await api.post('/owners', formData);
                success('Propriétaire créé avec succès');
            }
            onSave();
        } catch (err) {
            const errorMsg = err.response?.data?.message || 'Erreur lors de la sauvegarde';
            errorNotif(errorMsg);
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
            transition={{ duration: 0.3 }}
        >
            <div className={styles.formGroup}>
                <label className={styles.label}>Nom du propriétaire *</label>
                <Input
                    name="name"
                    placeholder="Ex: Ahmed Ben Ali"
                    value={formData.name}
                    onChange={handleChange}
                    error={errors.name}
                    required
                />
            </div>

            <div className={styles.formGroup}>
                <label className={styles.label}>Téléphone *</label>
                <Input
                    name="phone"
                    placeholder="+216 98 765 432"
                    value={formData.phone}
                    onChange={handleChange}
                    error={errors.phone}
                    required
                />
            </div>

            <div className={styles.formGroup}>
                <label className={styles.label}>Email</label>
                <Input
                    name="email"
                    type="email"
                    placeholder="proprietaire@email.com"
                    value={formData.email}
                    onChange={handleChange}
                    error={errors.email}
                />
            </div>

            <div className={styles.formGroup}>
                <label className={styles.label}>Adresse</label>
                <Input
                    name="address"
                    placeholder="Adresse complète"
                    value={formData.address}
                    onChange={handleChange}
                />
            </div>

            <div className={styles.actions}>
                <Button type="submit" loading={loading}>
                    {owner ? 'Mettre à jour' : 'Ajouter'}
                </Button>
                <Button type="button" variant="outline" onClick={onCancel}>
                    Annuler
                </Button>
            </div>
        </motion.form>
    );
};

export default OwnerForm;
