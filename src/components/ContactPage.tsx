import React, { useState } from 'react';
import styles from './ContactPage.module.css';
import { supabase } from '../lib/supabase';

const ContactPage: React.FC = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        checkIn: '',
        checkOut: '',
        guests: '',
        message: ''
    });
    const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!supabase) {
            alert('Il servizio non è al momento disponibile. Contattaci direttamente via email o telefono.');
            return;
        }
        setStatus('submitting');

        try {
            const { error } = await supabase
                .from('contact_requests')
                .insert([
                    {
                        name: formData.name,
                        email: formData.email,
                        phone: formData.phone,
                        check_in: formData.checkIn || null,
                        check_out: formData.checkOut || null,
                        guests: formData.guests ? parseInt(formData.guests) : null,
                        message: formData.message,
                        created_at: new Date().toISOString()
                    }
                ]);

            if (error) throw error;

            setStatus('success');
            setFormData({ name: '', email: '', phone: '', checkIn: '', checkOut: '', guests: '', message: '' });
        } catch (error) {
            console.error('Error submitting form:', error);
            setStatus('error');
        }
    };

    if (status === 'success') {
        return (
            <section className={styles.page}>
                <div className={styles.successContainer}>
                    <div className={styles.successIcon}>✓</div>
                    <h2 className={styles.successTitle}>Richiesta Inviata!</h2>
                    <p className={styles.successText}>
                        Grazie per il tuo interesse. Ti risponderemo il prima possibile con tutte le informazioni necessarie.
                    </p>
                    <button className={styles.backBtn} onClick={() => setStatus('idle')}>
                        Invia un'altra richiesta
                    </button>
                </div>
            </section>
        );
    }

    return (
        <section className={styles.page}>
            <div className={styles.container}>
                {/* Left Column - Info */}
                <div className={styles.infoColumn}>
                    <div className={styles.infoContent}>
                        <h1 className={styles.pageTitle}>Contattaci</h1>
                        <p className={styles.pageSubtitle}>
                            Per prenotare il tuo soggiorno o per qualsiasi informazione, compila il modulo o contattaci direttamente.
                        </p>

                        <div className={styles.contactCards}>
                            <div className={styles.contactCard}>
                                <div className={styles.cardIcon}>
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                                    </svg>
                                </div>
                                <div>
                                    <h4>Telefono</h4>
                                    <a href="tel:+391234567890" className={styles.contactLink}>+39 123 456 7890</a>
                                </div>
                            </div>

                            <div className={styles.contactCard}>
                                <div className={styles.cardIcon}>
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                                        <polyline points="22,6 12,13 2,6"/>
                                    </svg>
                                </div>
                                <div>
                                    <h4>Email</h4>
                                    <a href="mailto:info@hiddentreasure.com" className={styles.contactLink}>info@hiddentreasure.com</a>
                                </div>
                            </div>

                            <div className={styles.contactCard}>
                                <div className={styles.cardIcon}>
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                                        <circle cx="12" cy="10" r="3"/>
                                    </svg>
                                </div>
                                <div>
                                    <h4>Indirizzo</h4>
                                    <p className={styles.contactText}>Via del Mare, Villasimius<br />Sardegna, Italia</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column - Form */}
                <div className={styles.formColumn}>
                    <form className={styles.form} onSubmit={handleSubmit}>
                        <h2 className={styles.formTitle}>Richiedi Informazioni</h2>

                        {status === 'error' && (
                            <div className={styles.errorMsg}>
                                Si è verificato un errore. Riprova o contattaci direttamente.
                            </div>
                        )}

                        <div className={styles.formRow}>
                            <div className={styles.formGroup}>
                                <label htmlFor="contact-name">Nome e Cognome *</label>
                                <input
                                    type="text"
                                    id="contact-name"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                    placeholder="Mario Rossi"
                                    disabled={status === 'submitting'}
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label htmlFor="contact-email">Email *</label>
                                <input
                                    type="email"
                                    id="contact-email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    placeholder="mario@email.com"
                                    disabled={status === 'submitting'}
                                />
                            </div>
                        </div>

                        <div className={styles.formRow}>
                            <div className={styles.formGroup}>
                                <label htmlFor="contact-phone">Telefono</label>
                                <input
                                    type="tel"
                                    id="contact-phone"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    placeholder="+39 333 123 4567"
                                    disabled={status === 'submitting'}
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label htmlFor="contact-guests">Numero Ospiti</label>
                                <select
                                    id="contact-guests"
                                    name="guests"
                                    value={formData.guests}
                                    onChange={handleChange}
                                    disabled={status === 'submitting'}
                                >
                                    <option value="">Seleziona</option>
                                    <option value="1">1 ospite</option>
                                    <option value="2">2 ospiti</option>
                                    <option value="3">3 ospiti</option>
                                    <option value="4">4 ospiti</option>
                                    <option value="5">5 ospiti</option>
                                    <option value="6">6 ospiti</option>
                                </select>
                            </div>
                        </div>

                        <div className={styles.formRow}>
                            <div className={styles.formGroup}>
                                <label htmlFor="contact-checkin">Check-in</label>
                                <input
                                    type="date"
                                    id="contact-checkin"
                                    name="checkIn"
                                    value={formData.checkIn}
                                    onChange={handleChange}
                                    disabled={status === 'submitting'}
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label htmlFor="contact-checkout">Check-out</label>
                                <input
                                    type="date"
                                    id="contact-checkout"
                                    name="checkOut"
                                    value={formData.checkOut}
                                    onChange={handleChange}
                                    disabled={status === 'submitting'}
                                />
                            </div>
                        </div>

                        <div className={styles.formGroup}>
                            <label htmlFor="contact-message">Messaggio</label>
                            <textarea
                                id="contact-message"
                                name="message"
                                value={formData.message}
                                onChange={handleChange}
                                rows={4}
                                placeholder="Raccontaci le tue esigenze o fai qualsiasi domanda..."
                                disabled={status === 'submitting'}
                            />
                        </div>

                        <button type="submit" className={styles.submitBtn} disabled={status === 'submitting'}>
                            {status === 'submitting' ? 'Invio in corso...' : 'Invia Richiesta'}
                        </button>

                        <p className={styles.disclaimer}>
                            Ti risponderemo entro 24 ore con disponibilità e prezzi.
                        </p>
                    </form>
                </div>
            </div>
        </section>
    );
};

export default ContactPage;
