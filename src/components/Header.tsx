import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import styles from './Header.module.css';

const Header: React.FC = () => {
    const [scrolled, setScrolled] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleNavClick = (e: React.MouseEvent, sectionId: string) => {
        e.preventDefault();
        if (location.pathname !== '/') {
            navigate('/');
            setTimeout(() => {
                document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
            }, 100);
        } else {
            document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        }
    };

    const handleLogoClick = () => {
        if (location.pathname !== '/') {
            navigate('/');
        } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    return (
        <header className={`${styles.header} ${scrolled ? styles.scrolled : ''}`}>
            <div className={`container ${styles.container}`}>
                <div className={styles.logo} onClick={handleLogoClick} style={{ cursor: 'pointer' }}>Hidden Treasure</div>
                <nav className={styles.nav}>
                    <a href="#hero" className={styles.link} onClick={(e) => handleNavClick(e, 'hero')}>Home</a>
                    <a href="#features" className={styles.link} onClick={(e) => handleNavClick(e, 'features')}>The Villa</a>
                    <a href="#gallery" className={styles.link} onClick={(e) => handleNavClick(e, 'gallery')}>Gallery</a>
                    <a href="#contatti" className={styles.btn} onClick={(e) => { e.preventDefault(); navigate('/contatti'); }}>Prenota</a>
                </nav>
            </div>
        </header>
    );
};

export default Header;
