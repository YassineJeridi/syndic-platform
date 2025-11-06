import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Building2,
    Home,
    Users,
    DollarSign,
    TrendingUp,
    AlertCircle,
    CheckCircle,
    XCircle,
    Wrench
} from 'lucide-react';
import api from '../../services/api';
import { formatCurrency } from '../../utils/helpers';
import styles from './Dashboard.module.css';

const Dashboard = () => {
    const [stats, setStats] = useState({
        buildings: 0,
        totalApartments: 0,
        occupiedApartments: 0,
        vacantApartments: 0,
        renovationApartments: 0,
        caisse: 0,
        negativeBalanceOwners: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);

            const [
                buildingsRes,
                apartmentsRes,
                ownersRes,
                caisseRes
            ] = await Promise.all([
                api.get('/buildings'),
                api.get('/apartments'),
                api.get('/owners'),
                api.get('/caisse')
            ]);

            const apartments = apartmentsRes.data;
            const owners = ownersRes.data;

            setStats({
                buildings: buildingsRes.data.length,
                totalApartments: apartments.length,
                occupiedApartments: apartments.filter((a) => a.status === 'Occupé').length,
                vacantApartments: apartments.filter((a) => a.status === 'Vacant').length,
                renovationApartments: apartments.filter((a) => a.status === 'En rénovation').length,
                caisse: caisseRes.data.totalAmount,
                negativeBalanceOwners: owners.filter((o) => o.balance < 0).length
            });
        } catch (error) {
            console.error('Erreur:', error);
        } finally {
            setLoading(false);
        }
    };

    const statCards = [
        {
            title: 'Immeubles',
            value: stats.buildings,
            icon: <Building2 size={32} />,
            color: 'primary',
            bgColor: '#eef2ff'
        },
        {
            title: 'Total Appartements',
            value: stats.totalApartments,
            icon: <Home size={32} />,
            color: 'info',
            bgColor: '#f0f9ff'
        },
        {
            title: 'Appartements Occupés',
            value: stats.occupiedApartments,
            icon: <CheckCircle size={32} />,
            color: 'success',
            bgColor: '#f0fdf4'
        },
        {
            title: 'Appartements Vacants',
            value: stats.vacantApartments,
            icon: <XCircle size={32} />,
            color: 'warning',
            bgColor: '#fffbeb'
        },
        {
            title: 'En Rénovation',
            value: stats.renovationApartments,
            icon: <Wrench size={32} />,
            color: 'info',
            bgColor: '#f0f9ff'
        },
        {
            title: 'Caisse Totale',
            value: formatCurrency(stats.caisse),
            icon: <DollarSign size={32} />,
            color: 'success',
            bgColor: '#f0fdf4',
            isAmount: true
        },
        {
            title: 'Propriétaires en Retard',
            value: stats.negativeBalanceOwners,
            icon: <AlertCircle size={32} />,
            color: 'danger',
            bgColor: '#fef2f2'
        }
    ];

    return (
        <motion.div
            className={styles.container}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
        >
            <div className={styles.header}>
                <div>
                    <h1>Tableau de Bord</h1>
                    <p>Vue d'ensemble de votre gestion de syndic</p>
                </div>
            </div>

            {loading ? (
                <div className={styles.loading}>
                    <div className={styles.spinner}></div>
                    <p>Chargement des données...</p>
                </div>
            ) : (
                <div className={styles.statsGrid}>
                    {statCards.map((card, index) => (
                        <motion.div
                            key={card.title}
                            className={`${styles.statCard} ${styles[card.color]}`}
                            style={{ backgroundColor: card.bgColor }}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: index * 0.1 }}
                            whileHover={{ y: -5, boxShadow: '0 10px 30px rgba(0,0,0,0.15)' }}
                        >
                            <div className={styles.cardIcon}>{card.icon}</div>
                            <div className={styles.cardContent}>
                                <h3 className={styles.cardTitle}>{card.title}</h3>
                                <p className={styles.cardValue}>{card.value}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            <div className={styles.infoSection}>
                <motion.div
                    className={styles.infoCard}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: 0.7 }}
                >
                    <TrendingUp size={24} className={styles.infoIcon} />
                    <div>
                        <h4>Taux d'Occupation</h4>
                        <p>
                            {stats.totalApartments > 0
                                ? ((stats.occupiedApartments / stats.totalApartments) * 100).toFixed(1)
                                : 0}
                            % des appartements sont occupés
                        </p>
                    </div>
                </motion.div>

                <motion.div
                    className={styles.infoCard}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: 0.8 }}
                >
                    <DollarSign size={24} className={styles.infoIcon} />
                    <div>
                        <h4>Situation Financière</h4>
                        <p>
                            {stats.negativeBalanceOwners} propriétaire(s) avec solde négatif
                        </p>
                    </div>
                </motion.div>
            </div>
        </motion.div>
    );
};

export default Dashboard;
