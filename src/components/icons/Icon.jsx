// Custom SVG Icon Component
const Icon = ({ name, size = 24, color = 'currentColor', className = '' }) => {
    const icons = {
        // Logo
        logo: (
            <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M30 70 Q 50 30, 70 70" stroke={color} strokeWidth="3" fill="none" strokeLinecap="round" />
                <circle cx="50" cy="45" r="4" fill={color} />
                <path d="M 45 60 L 50 50 L 55 60" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                <circle cx="50" cy="50" r="35" stroke={color} strokeWidth="2" fill="none" opacity="0.3" />
            </svg>
        ),

        // Calculus concepts
        derivative: (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M4 18 Q 8 12, 12 14 T 20 10" stroke={color} strokeWidth="2" strokeLinecap="round" fill="none" />
                <line x1="14" y1="8" x2="18" y2="12" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
                <circle cx="12" cy="14" r="1.5" fill={color} />
            </svg>
        ),

        integral: (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M6 18 Q 10 12, 14 14 T 18 10" stroke={color} strokeWidth="2" strokeLinecap="round" fill="none" />
                <path d="M6 18 L 6 10 Q 10 12, 14 14 T 18 10 L 18 18 Z" fill={color} opacity="0.2" />
                <path d="M8 6 Q 8 4, 9 4 Q 10 4, 10 6 L 10 12" stroke={color} strokeWidth="1.5" strokeLinecap="round" fill="none" />
            </svg>
        ),

        limit: (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="3" stroke={color} strokeWidth="2" fill="none" />
                <circle cx="12" cy="12" r="6" stroke={color} strokeWidth="1.5" fill="none" opacity="0.4" strokeDasharray="2 2" />
                <path d="M 18 6 L 12 12" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
                <circle cx="18" cy="6" r="1.5" fill={color} />
            </svg>
        ),

        // UI Icons
        book: (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M4 6 C 4 4, 6 4, 12 4 C 18 4, 20 4, 20 6 L 20 18 C 20 19, 18 20, 12 20 C 6 20, 4 19, 4 18 Z" stroke={color} strokeWidth="2" fill="none" strokeLinecap="round" />
                <line x1="12" y1="4" x2="12" y2="20" stroke={color} strokeWidth="1.5" />
                <line x1="8" y1="9" x2="10" y2="9" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
            </svg>
        ),

        trophy: (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M8 6 L 8 4 L 16 4 L 16 6" stroke={color} strokeWidth="2" strokeLinecap="round" />
                <path d="M7 6 L 7 10 C 7 13, 9 15, 12 15 C 15 15, 17 13, 17 10 L 17 6 Z" stroke={color} strokeWidth="2" fill="none" strokeLinecap="round" />
                <line x1="12" y1="15" x2="12" y2="18" stroke={color} strokeWidth="2" />
                <line x1="9" y1="18" x2="15" y2="18" stroke={color} strokeWidth="2" strokeLinecap="round" />
                <path d="M 6 7 C 4 7, 3 8, 3 9 C 3 10, 4 11, 6 11" stroke={color} strokeWidth="1.5" fill="none" />
                <path d="M 18 7 C 20 7, 21 8, 21 9 C 21 10, 20 11, 18 11" stroke={color} strokeWidth="1.5" fill="none" />
            </svg>
        ),

        flame: (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 3 C 10 7, 7 11, 7 15 C 7 19, 9 22, 12 22 C 15 22, 17 19, 17 15 C 17 11, 14 7, 12 3 Z" fill={color} />
                <path d="M9 15 C 9 13, 10 11, 11 9 C 11 11, 12 13, 14 13 C 14 15, 13 17, 12 17 C 10.5 17, 9 16, 9 15 Z" fill="#fff" opacity="0.5" />
                <path d="M12 3 C 11 6, 10 9, 10 12 L 12 10 C 13 12, 14 14, 14 16" stroke={color} strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.3" />
            </svg>
        ),

        fire: (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2 C 10 6, 7 10, 7 14 C 7 18, 9 21, 12 21 C 15 21, 17 18, 17 14 C 17 10, 14 6, 12 2 Z" fill={color} />
                <path d="M9 14 C 9 12, 10 10, 11 8 C 11 10, 12 12, 14 12 C 14 14, 13 16, 12 16 C 10.5 16, 9 15, 9 14 Z" fill="#fff" opacity="0.6" />
                <path d="M12 2 C 11 5, 10 8, 10 11 L 12 9 C 13 11, 14 13, 14 15" stroke={color} strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.4" />
            </svg>
        ),

        badge: (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="10" r="6" fill={color} opacity="0.3" stroke={color} strokeWidth="2" />
                <circle cx="12" cy="10" r="4" fill={color} />
                <path d="M 9 15 L 9 22 L 12 20 L 15 22 L 15 15" fill={color} opacity="0.6" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
                <circle cx="12" cy="10" r="2" fill="#fff" opacity="0.5" />
            </svg>
        ),

        star: (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2 L 14.5 9 L 22 9.5 L 16.5 14.5 L 18 22 L 12 18 L 6 22 L 7.5 14.5 L 2 9.5 L 9.5 9 Z" stroke={color} strokeWidth="2" fill={color} opacity="0.3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        ),

        target: (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="9" stroke={color} strokeWidth="2" fill="none" />
                <circle cx="12" cy="12" r="5" stroke={color} strokeWidth="2" fill="none" />
                <circle cx="12" cy="12" r="2" fill={color} />
            </svg>
        ),

        quiz: (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="9" stroke={color} strokeWidth="2" fill="none" />
                <path d="M 10 10 C 10 8, 11 7, 12 7 C 13 7, 14 8, 14 9 C 14 10, 13 10.5, 12 11 L 12 13" stroke={color} strokeWidth="2" strokeLinecap="round" />
                <circle cx="12" cy="16" r="1" fill={color} />
            </svg>
        ),

        check: (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M 6 12 L 10 16 L 18 8" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        ),

        lock: (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="6" y="11" width="12" height="9" rx="2" stroke={color} strokeWidth="2" fill="none" />
                <path d="M 9 11 L 9 7 C 9 5, 10 4, 12 4 C 14 4, 15 5, 15 7 L 15 11" stroke={color} strokeWidth="2" strokeLinecap="round" />
                <circle cx="12" cy="15" r="1.5" fill={color} />
            </svg>
        ),

        home: (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M 3 12 L 12 3 L 21 12 L 21 20 L 15 20 L 15 15 L 9 15 L 9 20 L 3 20 Z" stroke={color} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        ),

        user: (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="8" r="4" stroke={color} strokeWidth="2" fill="none" />
                <path d="M 6 20 C 6 16, 8 14, 12 14 C 16 14, 18 16, 18 20" stroke={color} strokeWidth="2" strokeLinecap="round" />
            </svg>
        ),

        arrow: (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M 5 12 L 19 12" stroke={color} strokeWidth="2" strokeLinecap="round" />
                <path d="M 14 7 L 19 12 L 14 17" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        ),

        lightbulb: (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M 9 18 L 9 16 C 7 15, 6 13, 6 10 C 6 7, 8 4, 12 4 C 16 4, 18 7, 18 10 C 18 13, 17 15, 15 16 L 15 18" stroke={color} strokeWidth="2" strokeLinecap="round" />
                <line x1="9" y1="18" x2="15" y2="18" stroke={color} strokeWidth="2" />
                <line x1="10" y1="21" x2="14" y2="21" stroke={color} strokeWidth="2" strokeLinecap="round" />
            </svg>
        ),

        lightning: (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M 13 2 L 4 13 L 11 13 L 10 22 L 20 10 L 13 10 Z" stroke={color} strokeWidth="2" fill={color} opacity="0.3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        ),

        telescope: (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M 6 18 L 10 10 L 18 6 L 20 8 L 12 12 L 8 20 Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                <circle cx="19" cy="7" r="2" stroke={color} strokeWidth="2" fill="none" />
                <line x1="6" y1="18" x2="4" y2="20" stroke={color} strokeWidth="2" strokeLinecap="round" />
                <line x1="8" y1="20" x2="6" y2="22" stroke={color} strokeWidth="2" strokeLinecap="round" />
            </svg>
        ),

        planet: (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="5" fill={color} opacity="0.9" />
                <circle cx="12" cy="12" r="7" stroke={color} strokeWidth="1.5" fill="none" opacity="0.4" strokeDasharray="2 2" />
                <ellipse cx="12" cy="12" rx="10" ry="3" stroke={color} strokeWidth="1.5" fill="none" opacity="0.6" />
                <ellipse cx="12" cy="12" rx="10" ry="3" stroke={color} strokeWidth="1" fill={color} opacity="0.1" />
            </svg>
        ),

        orbit: (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="2" fill={color} />
                <ellipse cx="12" cy="12" rx="9" ry="5" stroke={color} strokeWidth="1.5" fill="none" />
                <ellipse cx="12" cy="12" rx="5" ry="9" stroke={color} strokeWidth="1.5" fill="none" opacity="0.5" />
                <circle cx="18" cy="12" r="1.5" fill={color} opacity="0.7" />
            </svg>
        ),

        calculator: (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="5" y="3" width="14" height="18" rx="2" stroke={color} strokeWidth="2" fill="none" />
                <rect x="7" y="5" width="10" height="4" rx="1" fill={color} opacity="0.3" />
                <circle cx="8.5" cy="13" r="1" fill={color} />
                <circle cx="12" cy="13" r="1" fill={color} />
                <circle cx="15.5" cy="13" r="1" fill={color} />
                <circle cx="8.5" cy="17" r="1" fill={color} />
                <circle cx="12" cy="17" r="1" fill={color} />
                <circle cx="15.5" cy="17" r="1" fill={color} />
            </svg>
        ),

        moon: (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M 21 12.79 A 9 9 0 1 1 11.21 3 A 7 7 0 0 0 21 12.79 Z" stroke={color} strokeWidth="2" fill={color} opacity="0.3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        ),

        sun: (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="4" stroke={color} strokeWidth="2" fill={color} opacity="0.3" />
                <line x1="12" y1="2" x2="12" y2="4" stroke={color} strokeWidth="2" strokeLinecap="round" />
                <line x1="12" y1="20" x2="12" y2="22" stroke={color} strokeWidth="2" strokeLinecap="round" />
                <line x1="4" y1="12" x2="2" y2="12" stroke={color} strokeWidth="2" strokeLinecap="round" />
                <line x1="22" y1="12" x2="20" y2="12" stroke={color} strokeWidth="2" strokeLinecap="round" />
                <line x1="6.34" y1="6.34" x2="4.93" y2="4.93" stroke={color} strokeWidth="2" strokeLinecap="round" />
                <line x1="19.07" y1="19.07" x2="17.66" y2="17.66" stroke={color} strokeWidth="2" strokeLinecap="round" />
                <line x1="6.34" y1="17.66" x2="4.93" y2="19.07" stroke={color} strokeWidth="2" strokeLinecap="round" />
                <line x1="19.07" y1="4.93" x2="17.66" y2="6.34" stroke={color} strokeWidth="2" strokeLinecap="round" />
            </svg>
        ),

        settings: (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 15a3 3 0 100-6 3 3 0 000 6z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        ),

        logout: (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <polyline points="16 17 21 12 16 7" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <line x1="21" y1="12" x2="9" y2="12" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        ),

        palette: (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 011.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="6.5" cy="11.5" r="1.5" fill={color} />
                <circle cx="9.5" cy="7.5" r="1.5" fill={color} />
                <circle cx="14.5" cy="7.5" r="1.5" fill={color} />
                <circle cx="17.5" cy="11.5" r="1.5" fill={color} />
            </svg>
        ),

        bell: (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M13.73 21a2 2 0 01-3.46 0" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        ),
    }

    const iconSvg = icons[name] || icons.star

    return (
        <span
            className={`inline-flex items-center justify-center ${className}`}
            style={{ width: size, height: size }}
            aria-hidden="true"
        >
            {iconSvg}
        </span>
    )
}

export default Icon
