import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { DayPicker, type DateRange } from 'react-day-picker';
import "react-day-picker/style.css";
import styles from './BookingBar.module.css';
import { supabase } from '../lib/supabase';

const BookingBar: React.FC = () => {
    const navigate = useNavigate();
    const [dateRange, setDateRange] = useState<DateRange | undefined>();
    const startDate = dateRange?.from || null;
    const endDate = dateRange?.to || null;
    const [adults, setAdults] = useState(2);
    const [infants, setInfants] = useState(0);

    const totalGuests = adults + infants;
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);
    const [isGuestOpen, setIsGuestOpen] = useState(false);
    const [blockedDates, setBlockedDates] = useState<Date[]>([]);
    const [selectionError, setSelectionError] = useState<string | null>(null);

    const PRICE_PER_NIGHT = 250;

    const calendarRef = useRef<HTMLDivElement>(null);
    const guestRef = useRef<HTMLDivElement>(null);
    const popoverRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (isCalendarOpen || isGuestOpen) {
                if (popoverRef.current && popoverRef.current.contains(event.target as Node)) {
                    return;
                }
                setIsCalendarOpen(false);
                setIsGuestOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        const fetchBlockedDates = async () => {
            if (!supabase) return;
            const { data, error } = await supabase.from('blocked_dates').select('check_in, check_out');
            if (error) { console.error('Error fetching blocked dates:', error); return; }
            if (data) {
                const dates: Date[] = [];
                data.forEach((booking: any) => {
                    const start = new Date(booking.check_in);
                    const end = new Date(booking.check_out);
                    for (let dt = new Date(start); dt <= end; dt.setDate(dt.getDate() + 1)) {
                        dates.push(new Date(dt));
                    }
                });
                setBlockedDates(dates);
            }
        };
        fetchBlockedDates();
    }, []);

    const calculateNights = () => {
        if (!startDate || !endDate) return 0;
        return Math.ceil(Math.abs(endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    };

    const handleDateChange = (range: DateRange | undefined) => {
        setSelectionError(null);
        const newStart = range?.from;
        const newEnd = range?.to;

        if (newStart && newEnd && blockedDates.length > 0) {
            let isBlocked = false;
            for (let dt = new Date(newStart); dt <= newEnd; dt.setDate(dt.getDate() + 1)) {
                const time = dt.getTime();
                if (blockedDates.some((blocked: Date) =>
                    Math.abs(blocked.getTime() - time) < 24 * 60 * 60 * 1000 && blocked.getDate() === dt.getDate()
                )) { isBlocked = true; break; }
            }
            if (isBlocked) {
                setSelectionError("Le date selezionate includono giorni non disponibili.");
                setDateRange({ from: newStart, to: undefined });
                return;
            }
        }

        setDateRange(range);
        if (newStart && newEnd && newStart.getTime() !== newEnd.getTime()) {
            setTimeout(() => {
                setIsCalendarOpen(false);
                setIsGuestOpen(true);
            }, 350);
        }
    };

    const toggleCalendar = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsCalendarOpen(!isCalendarOpen);
        setIsGuestOpen(false);
    };

    const toggleGuest = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsGuestOpen(!isGuestOpen);
        setIsCalendarOpen(false);
    };

    const updateAdults = (operation: 'inc' | 'dec') => {
        if (operation === 'inc' && totalGuests < 6) setAdults((prev: number) => prev + 1);
        if (operation === 'dec' && adults > 1) setAdults((prev: number) => prev - 1);
    };

    const updateInfants = (operation: 'inc' | 'dec') => {
        if (operation === 'inc' && totalGuests < 6) setInfants((prev: number) => prev + 1);
        if (operation === 'dec' && infants > 0) setInfants((prev: number) => prev - 1);
    };

    const handleBookClick = () => {
        if (!startDate || !endDate) {
            setIsCalendarOpen(true);
            return;
        }
        setIsCalendarOpen(false);
        setIsGuestOpen(false);

        navigate('/book', {
            state: {
                checkIn: startDate.toISOString(),
                checkOut: endDate.toISOString(),
                adults,
                infants,
                nights: calculateNights(),
                totalPrice: calculateNights() * PRICE_PER_NIGHT,
                pricePerNight: PRICE_PER_NIGHT
            }
        });
    };

    return (
        <div className={styles.bar}>
            {/* Date Trigger */}
            <div className={`${styles.field} ${styles.dateField}`} onClick={toggleCalendar} ref={calendarRef}>
                <label>Date</label>
                <div className={styles.displayRow}>
                    <span className={!startDate ? styles.placeholder : ''}>
                        {startDate ? startDate.toLocaleDateString('it-IT') : 'Check-in'}
                    </span>
                    <span className={styles.arrow}>→</span>
                    <span className={!endDate ? styles.placeholder : ''}>
                        {endDate ? endDate.toLocaleDateString('it-IT') : 'Check-out'}
                    </span>
                </div>
            </div>

            <div className={styles.divider}></div>

            {/* Guests Trigger */}
            <div className={styles.field} onClick={toggleGuest} ref={guestRef}>
                <label>Ospiti</label>
                <div className={styles.displayRow}>
                    <span>
                        {adults} Adult{adults > 1 ? 'i' : 'o'}
                        {infants > 0 ? `, ${infants} Bambin${infants > 1 ? 'i' : 'o'}` : ''}
                    </span>
                </div>
            </div>

            <button className={styles.searchBtn} onClick={handleBookClick}>
                Prenota Ora
            </button>

            {/* SHARED POPOVER */}
            <div
                ref={popoverRef}
                className={`${styles.popoverBase} ${isCalendarOpen ? styles.calendarOpen : isGuestOpen ? styles.guestOpen : ''}`}
                onClick={e => e.stopPropagation()}
            >
                {/* Calendar */}
                <div className={`${styles.popoverContent} ${isCalendarOpen ? styles.active : styles.inactive}`}>
                    {selectionError && (
                        <div className={styles.inlineError}>{selectionError}</div>
                    )}
                    <DayPicker
                        mode="range"
                        selected={dateRange}
                        onSelect={handleDateChange}
                        numberOfMonths={2}
                        disabled={[
                            { before: new Date() },
                            ...blockedDates
                        ]}
                        className={styles.customCalendar}
                    />
                </div>

                {/* Guests */}
                <div className={`${styles.popoverContent} ${isGuestOpen ? styles.active : styles.inactive}`}>
                    <div className={styles.guestContentStack}>
                        <div className={styles.guestRow}>
                            <div>
                                <h4>Adulti</h4>
                                <p>Età 13+</p>
                            </div>
                            <div className={styles.guestControls}>
                                <button className={styles.roundBtn} onClick={() => updateAdults('dec')} disabled={adults <= 1}>-</button>
                                <span className={styles.guestCount}>{adults}</span>
                                <button className={styles.roundBtn} onClick={() => updateAdults('inc')} disabled={totalGuests >= 6}>+</button>
                            </div>
                        </div>
                        <div className={styles.guestRow}>
                            <div>
                                <h4>Bambini</h4>
                                <p>Sotto i 2 anni</p>
                            </div>
                            <div className={styles.guestControls}>
                                <button className={styles.roundBtn} onClick={() => updateInfants('dec')} disabled={infants <= 0}>-</button>
                                <span className={styles.guestCount}>{infants}</span>
                                <button className={styles.roundBtn} onClick={() => updateInfants('inc')} disabled={totalGuests >= 6}>+</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BookingBar;
