import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../../services/api';
import Input from '../Common/Input';
import Select from '../Common/Select';
import Button from '../Common/Button';
import { useNotification } from '../../context/NotificationContext';
import styles from './PaymentForm.module.css';

const PaymentForm = ({ payment, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        apartmentId: '',
        totalDue: '',
        amountPaid: '',
        paymentMethod: 'Espèces',
        month: '',
        year: new Date().getFullYear().toString()
    });
    const [apartments, setApartments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const { success, error: errorNotif } = useNotification();

    const paymentMethods = [
        { value: 'Espèces', label: 'Espèces' },
        { value: 'Virement', label: 'Virement' },
        { value: 'Chèque', label: 'Chèque' },
        { value: 'Carte bancaire', label: 'Carte bancaire' }
    ];

    const months = [
        { value: 'Janvier', label: 'Janvier' },
        { value: 'Février', label: 'Février' },
        { value: 'Mars', label: 'Mars' },
        { value: 'Avril', label: 'Avril' },
        { value: 'Mai', label: 'Mai' },
        { value: 'Juin', label: 'Juin' },
        { value: 'Juillet', label: 'Juillet' },
        { value: 'Août', label: 'Août' },
        { value: 'Septembre', label: 'Septembre' },
        { value: 'Octobre', label: 'Octobre' },
        { value: 'Novembre', label: 'Novembre' },
        { value: 'Décembre', label: 'Décembre' }
    ];

    useEffect(() => {
        fetchApartments();
        if (payment) {
            setFormData(payment);
        }
    }, [payment]);

    const fetchApartments = async () => {
        try {
            const response = await api.get('/apartments');
            setApartments(response.data);
        } catch (error) {
            console.error('Erreur:', error);
            errorNotif('Erreur lors du chargement des appartements');
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.apartmentId) {
            newErrors.apartmentId = 'Sélectionner un appartement';
        }
        if (!formData.totalDue || formData.totalDue <= 0) {
            newErrors.totalDue = 'Montant dû invalide';
        }
        if (!formData.amountPaid || formData.amountPaid < 0) {
            newErrors.amountPaid = 'Montant payé invalide';
        }
        if (!formData.month) {
            newErrors.month = 'Sélectionner un mois';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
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
            if (payment?._id) {
                await api.put(`/payments/${payment._id}`, formData);
                success('Paiement modifié avec succès');
            } else {
                await api.post('/payments', formData);
                success('Paiement enregistré avec succès');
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
            <Select
                label="Appartement"
                name="apartmentId"
                value={formData.apartmentId}
                onChange={handleChange}
                options={apartments.map((a) => ({
                    value: a._id,
                    label: `${a.buildingId?.name} - Apt. ${a.apartmentNumber}`
                }))}
                error={errors.apartmentId}
                required
            />

            <Input
                label="Montant dû (TND)"
                name="totalDue"
                type="number"
                placeholder="0.00"
                value={formData.totalDue}
                onChange={handleChange}
                error={errors.totalDue}
                required
            />

            <Input
                label="Montant payé (TND)"
                name="amountPaid"
                type="number"
                placeholder="0.00"
                value={formData.amountPaid}
                onChange={handleChange}
                error={errors.amountPaid}
                required
            />

            <Select
                label="Méthode de paiement"
                name="paymentMethod"
                value={formData.paymentMethod}
                onChange={handleChange}
                options={paymentMethods}
            />

            <Select
                label="Mois"
                name="month"
                value={formData.month}
                onChange={handleChange}
                options={months}
                error={errors.month}
                required
            />

            <Input
                label="Année"
                name="year"
                type="number"
                placeholder="2025"
                value={formData.year}
                onChange={handleChange}
                required
            />

            <div className={styles.actions}>
                <Button type="submit" loading={loading}>
                    {payment ? 'Mettre à jour' : 'Enregistrer'}
                </Button>
                <Button type="button" variant="outline" onClick={onCancel}>
                    Annuler
                </Button>
            </div>
        </motion.form>
    );
};

export default PaymentForm;
