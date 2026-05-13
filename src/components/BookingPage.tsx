import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import styles from './BookingPage.module.css';
import { supabase } from '../lib/supabase';

interface BookingState {
    checkIn: string;
    checkOut: string;
    adults: number;
    infants: number;
    nights: number;
    totalPrice: number;
    pricePerNight: number;
}

const BookingPage: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const bookingData = location.state as BookingState | null;

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        message: ''
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [status, setStatus] = useState<'idle' | 'submitting'>('idle');

    // If no booking data (direct URL access), redirect home
    if (!bookingData) {
        return (
            <div className={styles.page}>
                <div className={styles.container}>
                    <div className={styles.emptyState}>
                        <span className={styles.emptyIcon}>📅</span>
                        <h2>Nessuna data selezionata</h2>
                        <p>Per procedere con la prenotazione, seleziona prima le date dalla pagina principale.</p>
                        <button className={styles.backBtn} onClick={() => navigate('/')}>
                            Torna alla Home
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const checkIn = new Date(bookingData.checkIn);
    const checkOut = new Date(bookingData.checkOut);
    const totalGuests = bookingData.adults + bookingData.infants;

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
    };

    const validate = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!formData.firstName.trim() || formData.firstName.trim().length < 2) {
            newErrors.firstName = 'Inserisci il tuo nome';
        }
        if (!formData.lastName.trim() || formData.lastName.trim().length < 2) {
            newErrors.lastName = 'Inserisci il tuo cognome';
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Inserisci un indirizzo email valido';
        }
        if (!/^[+]?[\d\s\-()]{7,20}$/.test(formData.phone)) {
            newErrors.phone = 'Inserisci un numero di telefono valido';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        // Clear error on type
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;
        if (!supabase) {
            alert('Configurazione mancante. Riprova più tardi.');
            return;
        }

        setStatus('submitting');
        try {
            const { error } = await supabase.from('bookings').insert([{
                name: formData.firstName,
                last_name: formData.lastName,
                email: formData.email,
                phone: formData.phone,
                message: formData.message,
                check_in: bookingData.checkIn,
                check_out: bookingData.checkOut,
                guests: totalGuests,
                total_price: bookingData.totalPrice,
                created_at: new Date().toISOString()
            }]);

            if (error) throw error;

            navigate('/book/success', {
                state: {
                    firstName: formData.firstName,
                    lastName: formData.lastName,
                    email: formData.email,
                    phone: formData.phone,
                    checkIn: bookingData.checkIn,
                    checkOut: bookingData.checkOut,
                    adults: bookingData.adults,
                    infants: bookingData.infants,
                    nights: bookingData.nights,
                    totalPrice: bookingData.totalPrice,
                    pricePerNight: bookingData.pricePerNight
                }
            });
        } catch (err) {
            console.error(err);
            setStatus('idle');
            alert('Errore nell\'invio della richiesta. Riprova.');
        }
    };

    return (
        <div className={styles.page}>
            <div className={styles.container}>
                {/* Back Button */}
                <button className={styles.backLink} onClick={() => navigate('/')}>
                    ← Modifica date
                </button>

                <div className={styles.layout}>
                    {/* LEFT: Form */}
                    <div className={styles.formSection}>
                        <h1 className={styles.pageTitle}>Completa la tua prenotazione</h1>
                        <p className={styles.pageSubtitle}>Non ti verrà addebitato nulla. Invierai una richiesta di prenotazione.</p>

                        <form onSubmit={handleSubmit} className={styles.form}>
                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label htmlFor="firstName">Nome *</label>
                                    <input
                                        type="text" id="firstName" name="firstName"
                                        value={formData.firstName} onChange={handleChange}
                                        placeholder="Mario"
                                        className={errors.firstName ? styles.inputError : ''}
                                    />
                                    {errors.firstName && <span className={styles.errorMsg}>{errors.firstName}</span>}
                                </div>
                                <div className={styles.formGroup}>
                                    <label htmlFor="lastName">Cognome *</label>
                                    <input
                                        type="text" id="lastName" name="lastName"
                                        value={formData.lastName} onChange={handleChange}
                                        placeholder="Rossi"
                                        className={errors.lastName ? styles.inputError : ''}
                                    />
                                    {errors.lastName && <span className={styles.errorMsg}>{errors.lastName}</span>}
                                </div>
                            </div>

                            <div className={styles.formGroup}>
                                <label htmlFor="email">Email *</label>
                                <input
                                    type="email" id="email" name="email"
                                    value={formData.email} onChange={handleChange}
                                    placeholder="mario.rossi@email.com"
                                    className={errors.email ? styles.inputError : ''}
                                />
                                {errors.email && <span className={styles.errorMsg}>{errors.email}</span>}
                            </div>

                            <div className={styles.formGroup}>
                                <label htmlFor="phone">Telefono *</label>
                                <input
                                    type="tel" id="phone" name="phone"
                                    value={formData.phone} onChange={handleChange}
                                    placeholder="+39 333 123 4567"
                                    className={errors.phone ? styles.inputError : ''}
                                />
                                {errors.phone && <span className={styles.errorMsg}>{errors.phone}</span>}
                            </div>

                            <div className={styles.formGroup}>
                                <label htmlFor="message">Messaggio <span className={styles.optional}>(opzionale)</span></label>
                                <textarea
                                    id="message" name="message"
                                    value={formData.message} onChange={handleChange}
                                    placeholder="Hai richieste particolari? Scrivici qui..."
                                    rows={3}
                                />
                            </div>

                            <button
                                type="submit"
                                className={styles.submitBtn}
                                disabled={status === 'submitting'}
                            >
                                {status === 'submitting' ? (
                                    <span className={styles.loadingText}>
                                        <span className={styles.spinner}></span>
                                        Invio in corso...
                                    </span>
                                ) : (
                                    'Invia Richiesta di Prenotazione'
                                )}
                            </button>
                        </form>
                    </div>

                    {/* RIGHT: Summary Card */}
                    <div className={styles.summarySection}>
                        <div className={styles.summaryCard}>
                            <h3 className={styles.summaryTitle}>Riepilogo</h3>

                            <div className={styles.summaryBlock}>
                                <div className={styles.summaryLabel}>Check-in</div>
                                <div className={styles.summaryValue}>{formatDate(checkIn)}</div>
                            </div>

                            <div className={styles.summaryBlock}>
                                <div className={styles.summaryLabel}>Check-out</div>
                                <div className={styles.summaryValue}>{formatDate(checkOut)}</div>
                            </div>

                            <div className={styles.summaryDivider}></div>

                            <div className={styles.summaryBlock}>
                                <div className={styles.summaryLabel}>Ospiti</div>
                                <div className={styles.summaryValue}>
                                    {bookingData.adults} Adult{bookingData.adults > 1 ? 'i' : 'o'}
                                    {bookingData.infants > 0 ? `, ${bookingData.infants} Bambin${bookingData.infants > 1 ? 'i' : 'o'}` : ''}
                                </div>
                            </div>

                            <div className={styles.summaryDivider}></div>

                            <div className={styles.priceBreakdown}>
                                <div className={styles.priceRow}>
                                    <span>€{bookingData.pricePerNight} × {bookingData.nights} nott{bookingData.nights > 1 ? 'i' : 'e'}</span>
                                    <span>€{bookingData.totalPrice.toLocaleString('it-IT')}</span>
                                </div>
                            </div>

                            <div className={styles.summaryDivider}></div>

                            <div className={styles.totalRow}>
                                <span>Totale</span>
                                <span className={styles.totalPrice}>€{bookingData.totalPrice.toLocaleString('it-IT')}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BookingPage;
