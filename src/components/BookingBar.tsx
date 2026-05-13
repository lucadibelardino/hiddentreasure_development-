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

    const [isCalendarOpen, setIsCalendarOpen] = useState(false);
    const [blockedDates, setBlockedDates] = useState<Date[]>([]);
    const [selectionError, setSelectionError] = useState<string | null>(null);

    const calendarRef = useRef<HTMLDivElement>(null);
    const popoverRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (isCalendarOpen) {
                if (popoverRef.current && popoverRef.current.contains(event.target as Node)) {
                    return;
                }
                setIsCalendarOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isCalendarOpen]);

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
    };

    const toggleCalendar = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsCalendarOpen(!isCalendarOpen);
    };

    const handleBookClick = () => {
        setIsCalendarOpen(false);
        navigate('/contatti');
    };

    return (
        <div className={styles.bar}>
            {/* Date Trigger */}
            <div className={`${styles.field} ${styles.dateField}`} onClick={toggleCalendar} ref={calendarRef}>
                <label>Disponibilità</label>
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

            <button className={styles.searchBtn} onClick={handleBookClick}>
                Prenota Ora
            </button>

            {/* Calendar Popover */}
            <div
                ref={popoverRef}
                className={`${styles.popoverBase} ${isCalendarOpen ? styles.calendarOpen : ''}`}
                onClick={e => e.stopPropagation()}
            >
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
            </div>
        </div>
    );
};

export default BookingBar;
