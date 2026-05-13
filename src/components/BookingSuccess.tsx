import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import styles from './BookingSuccess.module.css';

interface SuccessState {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    checkIn: string;
    checkOut: string;
    adults: number;
    infants: number;
    nights: number;
    totalPrice: number;
    pricePerNight: number;
}

const BookingSuccess: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const data = location.state as SuccessState | null;

    if (!data) {
        return (
            <div className={styles.page}>
                <div className={styles.container}>
                    <div className={styles.emptyState}>
                        <h2>Nessuna prenotazione trovata</h2>
                        <button className={styles.homeBtn} onClick={() => navigate('/')}>Torna alla Home</button>
                    </div>
                </div>
            </div>
        );
    }

    const checkIn = new Date(data.checkIn);
    const checkOut = new Date(data.checkOut);

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    };

    return (
        <div className={styles.page}>
            <div className={styles.container}>
                {/* Success Animation */}
                <div className={styles.successHeader}>
                    <div className={styles.checkmarkCircle}>
                        <svg className={styles.checkmark} viewBox="0 0 52 52">
                            <circle className={styles.checkmarkCircleBg} cx="26" cy="26" r="25" fill="none" />
                            <path className={styles.checkmarkCheck} fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8" />
                        </svg>
                    </div>
                    <h1 className={styles.title}>Richiesta Inviata!</h1>
                    <p className={styles.subtitle}>
                        Grazie <strong>{data.firstName}</strong>, la tua richiesta di prenotazione è stata ricevuta con successo.
                        Ti confermeremo la disponibilità a <strong>{data.email}</strong> il prima possibile.
                    </p>
                </div>

                {/* Receipt Card */}
                <div className={styles.receiptCard}>
                    <div className={styles.receiptHeader}>
                        <span className={styles.receiptLabel}>Riepilogo Prenotazione</span>
                        <span className={styles.receiptId}>#{Date.now().toString(36).toUpperCase()}</span>
                    </div>

                    <div className={styles.receiptBody}>
                        <div className={styles.receiptSection}>
                            <h4>Soggiorno</h4>
                            <div className={styles.receiptGrid}>
                                <div className={styles.receiptItem}>
                                    <span className={styles.receiptItemLabel}>Check-in</span>
                                    <span className={styles.receiptItemValue}>{formatDate(checkIn)}</span>
                                </div>
                                <div className={styles.receiptItem}>
                                    <span className={styles.receiptItemLabel}>Check-out</span>
                                    <span className={styles.receiptItemValue}>{formatDate(checkOut)}</span>
                                </div>
                                <div className={styles.receiptItem}>
                                    <span className={styles.receiptItemLabel}>Durata</span>
                                    <span className={styles.receiptItemValue}>{data.nights} nott{data.nights > 1 ? 'i' : 'e'}</span>
                                </div>
                                <div className={styles.receiptItem}>
                                    <span className={styles.receiptItemLabel}>Ospiti</span>
                                    <span className={styles.receiptItemValue}>
                                        {data.adults} adult{data.adults > 1 ? 'i' : 'o'}
                                        {data.infants > 0 ? `, ${data.infants} bambin${data.infants > 1 ? 'i' : 'o'}` : ''}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className={styles.receiptDivider}></div>

                        <div className={styles.receiptSection}>
                            <h4>Contatto</h4>
                            <div className={styles.receiptGrid}>
                                <div className={styles.receiptItem}>
                                    <span className={styles.receiptItemLabel}>Nome</span>
                                    <span className={styles.receiptItemValue}>{data.firstName} {data.lastName}</span>
                                </div>
                                <div className={styles.receiptItem}>
                                    <span className={styles.receiptItemLabel}>Email</span>
                                    <span className={styles.receiptItemValue}>{data.email}</span>
                                </div>
                                <div className={styles.receiptItem}>
                                    <span className={styles.receiptItemLabel}>Telefono</span>
                                    <span className={styles.receiptItemValue}>{data.phone}</span>
                                </div>
                            </div>
                        </div>

                        <div className={styles.receiptDivider}></div>

                        <div className={styles.receiptTotal}>
                            <div className={styles.receiptPriceRow}>
                                <span>€{data.pricePerNight} × {data.nights} nott{data.nights > 1 ? 'i' : 'e'}</span>
                                <span>€{data.totalPrice.toLocaleString('it-IT')}</span>
                            </div>
                            <div className={styles.receiptTotalRow}>
                                <span>Totale</span>
                                <span>€{data.totalPrice.toLocaleString('it-IT')}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <button className={styles.homeBtn} onClick={() => navigate('/')}>
                    ← Torna alla Home
                </button>
            </div>
        </div>
    );
};

export default BookingSuccess;
