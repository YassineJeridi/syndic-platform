import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Filter, RefreshCw } from 'lucide-react';
import api from '../../services/api';
import Table from '../Common/Table';
import Modal from '../Common/Modal';
import ChargeForm from './ChargeForm';
import Button from '../Common/Button';
import Input from '../Common/Input';
import Select from '../Common/Select';
import { formatCurrency } from '../../utils/helpers';
import StatusBadge from '../Common/StatusBadge';
import { useNotification } from '../../context/NotificationContext';
import styles from './ChargeList.module.css';

const ChargeList = () => {
    const [charges, setCharges] = useState([]);
    const [filteredCharges, setFilteredCharges] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [chargeTypeFilter, setChargeTypeFilter] = useState('all');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCharge, setEditingCharge] = useState(null);
    const [showFilters, setShowFilters] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const { success, error: errorNotif } = useNotification();

    useEffect(() => {
        fetchCharges();
    }, []);

    useEffect(() => {
        filterCharges();
    }, [searchTerm, chargeTypeFilter, categoryFilter, charges]);

    const fetchCharges = async () => {
        try {
            setLoading(true);
            const response = await api.get('/charges');
            setCharges(response.data);
        } catch (error) {
            console.error('Erreur:', error);
            errorNotif('Erreur lors du chargement des charges');
        } finally {
            setLoading(false);
        }
    };

    const filterCharges = () => {
        let filtered = charges.filter((charge) =>
            charge.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            charge.buildingId?.name?.toLowerCase().includes(searchTerm.toLowerCase())
        );

        if (chargeTypeFilter !== 'all') {
            filtered = filtered.filter((c) => c.type === chargeTypeFilter);
        }

        if (categoryFilter !== 'all') {
            filtered = filtered.filter((c) => c.category === categoryFilter);
        }

        setFilteredCharges(filtered);
    };

    const handleAdd = () => {
        setEditingCharge(null);
        setIsModalOpen(true);
    };

    const handleEdit = (charge) => {
        setEditingCharge(charge);
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        try {
            await api.delete(`/charges/${id}`);
            setDeleteConfirm(null);
            success('Charge supprimée avec succès');
            fetchCharges();
        } catch (error) {
            console.error('Erreur:', error);
            errorNotif(error.response?.data?.message || 'Erreur lors de la suppression');
        }
    };

    const handleSave = () => {
        success('Charge enregistrée avec succès');
        fetchCharges();
        setIsModalOpen(false);
    };

    const chargeTypeOptions = [
        { value: 'all', label: 'Tous les types' },
        { value: 'Fixe', label: 'Fixe' },
        { value: 'Variable', label: 'Variable' }
    ];

    const categoryOptions = [
        { value: 'all', label: 'Toutes les catégories' },
        { value: 'Entretien', label: 'Entretien' },
        { value: 'Réparation', label: 'Réparation' },
        { value: 'Services', label: 'Services' },
        { value: 'Autres', label: 'Autres' }
    ];

    const columns = [
        { key: 'buildingId', label: 'Immeuble', render: (val) => val?.name || '-' },
        { key: 'name', label: 'Nom' },
        { key: 'amount', label: 'Montant', render: (val) => formatCurrency(val) },
        {
            key: 'type',
            label: 'Type',
            render: (val) => <StatusBadge status={val} />
        },
        { key: 'category', label: 'Catégorie' }
    ];

    const totalAmount = filteredCharges.reduce((sum, c) => sum + c.amount, 0);
    const fixedCharges = filteredCharges.filter((c) => c.type === 'Fixe').length;
    const variableCharges = filteredCharges.filter((c) => c.type === 'Variable').length;

    return (
        <motion.div
            className={styles.container}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
        >
            <div className={styles.header}>
                <div>
                    <h1>Charges</h1>
                    <p>Gérez les charges de vos immeubles</p>
                </div>
                <Button icon={<Plus size={20} />} onClick={handleAdd}>
                    Ajouter une charge
                </Button>
            </div>

            <div className={styles.filterSection}>
                <div className={styles.searchBar}>
                    <Input
                        placeholder="Rechercher une charge..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        icon={<Search size={20} />}
                    />
                </div>

                <Button
                    variant="outline"
                    icon={<Filter size={20} />}
                    onClick={() => setShowFilters(!showFilters)}
                >
                    Filtres
                </Button>

                <Button
                    variant="outline"
                    icon={<RefreshCw size={20} />}
                    onClick={fetchCharges}
                >
                    Actualiser
                </Button>
            </div>

            {showFilters && (
                <motion.div
                    className={styles.filtersPanel}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                >
                    <div className={styles.filterGroup}>
                        <Select
                            label="Type"
                            value={chargeTypeFilter}
                            onChange={(e) => setChargeTypeFilter(e.target.value)}
                            options={chargeTypeOptions}
                        />
                        <Select
                            label="Catégorie"
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            options={categoryOptions}
                        />
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                setChargeTypeFilter('all');
                                setCategoryFilter('all');
                                setSearchTerm('');
                            }}
                        >
                            Réinitialiser
                        </Button>
                    </div>
                </motion.div>
            )}

            <div className={styles.statsSection}>
                <div className={styles.stat}>
                    <span>Total charges:</span>
                    <strong>{filteredCharges.length}</strong>
                </div>
                <div className={styles.stat}>
                    <span>Montant total:</span>
                    <strong className={styles.primary}>{formatCurrency(totalAmount)}</strong>
                </div>
                <div className={styles.stat}>
                    <span>Charges fixes:</span>
                    <strong className={styles.info}>{fixedCharges}</strong>
                </div>
                <div className={styles.stat}>
                    <span>Charges variables:</span>
                    <strong className={styles.warning}>{variableCharges}</strong>
                </div>
            </div>

            <Table
                columns={columns}
                data={filteredCharges}
                loading={loading}
                onEdit={handleEdit}
                onDelete={(id) => setDeleteConfirm(id)}
            />

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingCharge ? 'Modifier la charge' : 'Ajouter une charge'}
                size="md"
            >
                <ChargeForm
                    charge={editingCharge}
                    onSave={handleSave}
                    onCancel={() => setIsModalOpen(false)}
                />
            </Modal>

            <Modal
                isOpen={deleteConfirm !== null}
                onClose={() => setDeleteConfirm(null)}
                title="Confirmer la suppression"
                size="sm"
                actions={
                    <div className={styles.modalActions}>
                        <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
                            Annuler
                        </Button>
                        <Button
                            variant="danger"
                            onClick={() => handleDelete(deleteConfirm)}
                            loading={loading}
                        >
                            Supprimer
                        </Button>
                    </div>
                }
            >
                <p>Êtes-vous sûr de vouloir supprimer cette charge?</p>
            </Modal>
        </motion.div>
    );
};

export default ChargeList;
