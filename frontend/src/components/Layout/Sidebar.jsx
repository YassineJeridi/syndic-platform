import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    LayoutDashboard,
    Building2,
    Home,
    CreditCard,
    DollarSign,
    FileText,
    Users,
    ShieldCheck,
    Receipt
} from 'lucide-react';
import styles from './Sidebar.module.css';

const menuItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Tableau de bord' },
    { path: '/buildings', icon: Building2, label: 'Immeubles' },
    { path: '/guardians', icon: ShieldCheck, label: 'Gardiens' },
    { path: '/apartments', icon: Home, label: 'Appartements' },
    { path: '/owners', icon: Users, label: 'Propriétaires' },
    { path: '/charges', icon: CreditCard, label: 'Charges' },
    {
        label: 'Paiements',
        icon: DollarSign,
        submenu: [
            { path: '/payments/owners', label: 'Paiements des propriétaires' },
            { path: '/payments/charges', label: 'Paiements des charges' }
        ]
    },
    { path: '/staff', icon: Users, label: 'Personnel' },
    { path: '/reports', icon: FileText, label: 'Rapports' }
];

const Sidebar = () => {
    return (
        <motion.aside
            className={styles.sidebar}
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            transition={{ duration: 0.3 }}
        >
            <div className={styles.logo}>
                <Building2 size={32} />
                <h2>Syndic Pro</h2>
            </div>

            <nav className={styles.nav}>
                {menuItems.map((item) => (
                    <div key={item.path || item.label}>
                        {item.submenu ? (
                            <details className={styles.dropdown}>
                                <summary className={styles.navItem}>
                                    <motion.div
                                        className={styles.navContent}
                                        whileHover={{ x: 5 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        <item.icon size={20} />
                                        <span>{item.label}</span>
                                    </motion.div>
                                </summary>
                                <div className={styles.submenu}>
                                    {item.submenu.map((sub) => (
                                        <NavLink
                                            key={sub.path}
                                            to={sub.path}
                                            className={({ isActive }) =>
                                                `${styles.submenuItem} ${isActive ? styles.active : ''}`
                                            }
                                        >
                                            <span>{sub.label}</span>
                                        </NavLink>
                                    ))}
                                </div>
                            </details>
                        ) : (
                            <NavLink
                                to={item.path}
                                className={({ isActive }) =>
                                    `${styles.navItem} ${isActive ? styles.active : ''}`
                                }
                            >
                                <motion.div
                                    className={styles.navContent}
                                    whileHover={{ x: 5 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    <item.icon size={20} />
                                    <span>{item.label}</span>
                                </motion.div>
                            </NavLink>
                        )}
                    </div>
                ))}
            </nav>
        </motion.aside>
    );
};

export default Sidebar;
