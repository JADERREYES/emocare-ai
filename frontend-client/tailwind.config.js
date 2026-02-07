/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                glass: 'rgba(255, 255, 255, 0.03)',
                'glass-heavy': 'rgba(255, 255, 255, 0.08)',
            },
            backdropBlur: {
                xs: '2px',
                xl: '20px',
                '2xl': '40px',
                '3xl': '64px',
            },
            animation: {
                float: 'float 15s ease-in-out infinite',
                'message-in': 'message-in 0.3s ease-out forwards',
                'gradient-shift': 'gradient-shift 3s ease infinite',
                'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
                shake: 'shake 0.5s ease-in-out',
            },
            keyframes: {
                float: {
                    '0%, 100%': { transform: 'translateY(0) rotate(0deg)', opacity: 0.7 },
                    '33%': { transform: 'translateY(-20px) rotate(120deg)', opacity: 0.9 },
                    '66%': { transform: 'translateY(10px) rotate(240deg)', opacity: 0.5 },
                },
                'message-in': {
                    '0%': { opacity: 0, transform: 'translateY(15px) scale(0.95)' },
                    '100%': { opacity: 1, transform: 'translateY(0) scale(1)' },
                },
                'gradient-shift': {
                    '0%, 100%': { backgroundPosition: '0% 50%' },
                    '50%': { backgroundPosition: '100% 50%' },
                },
                'pulse-glow': {
                    '0%, 100%': { boxShadow: '0 0 20px currentColor' },
                    '50%': { boxShadow: '0 0 40px currentColor' },
                },
                shake: {
                    '0%, 100%': { transform: 'translateX(0)' },
                    '10%, 30%, 50%, 70%, 90%': { transform: 'translateX(-2px)' },
                    '20%, 40%, 60%, 80%': { transform: 'translateX(2px)' },
                },
            },
            backgroundImage: {
                'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
                'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
            },
            boxShadow: {
                glass: '0 8px 32px 0 rgba(0, 0, 0, 0.36)',
                'neon-blue': '0 0 20px rgba(6, 182, 212, 0.5)',
                'neon-pink': '0 0 20px rgba(236, 72, 153, 0.5)',
                'neon-purple': '0 0 20px rgba(139, 92, 246, 0.5)',
            },
        },
    },
    plugins: [],
}