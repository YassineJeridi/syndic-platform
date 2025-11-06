import { motion } from 'framer-motion';
import { LogOut, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Button from '../Common/Button';
import styles from './Header.module.css';

const Header = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <motion.header
            className={styles.header}
            initial={{ y: -80 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.3 }}
        >
            <div className={styles.container}>
                <div className={styles.welcome}>
                    <h1>Bienvenue, {user?.name}</h1>
                    <p>Gérez votre syndic efficacement</p>
                </div>

                <div className={styles.actions}>
                    <div className={styles.userInfo}>
                        <User size={20} />
                        <span>{user?.email}</span>
                    </div>
                    <Button variant="outline" onClick={handleLogout}>
                        <LogOut size={18} />
                        Déconnexion
                    </Button>
                </div>
            </div>
        </motion.header>
    );
};

export default Header;
