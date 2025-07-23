/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Fiverr's color palette
        primary: {
          DEFAULT: '#1DBF73', // Fiverr's main green
          light: '#1DBF73CC', // 80% opacity
          dark: '#19A463', // Darker green for hover states
        },
        secondary: {
          DEFAULT: '#222325', // Fiverr's dark gray
          light: '#74767E', // Light gray for secondary text
        },
        accent: {
          DEFAULT: '#FF62AD', // Fiverr's pink accent
          dark: '#E04B8B', // Darker pink
        },
        background: {
          DEFAULT: '#FFFFFF', // White background
          light: '#FAFAFA', // Light gray background
          dark: '#F5F5F5', // Slightly darker gray
        },
        border: {
          DEFAULT: '#E4E5E7', // Fiverr's border color
          dark: '#D1D3D6', // Darker border
        },
        // Keeping your existing colors for compatibility
        pink: {
          500: '#EC4899',
          600: '#DB2777',
        },
        teal: {
          50: '#E0F2F1',
          600: '#0D9488',
          700: '#047857',
        },
        gray: {
          100: '#F3F4F6',
          200: '#E5E7EB',
          400: '#9CA3AF',
          600: '#4B5563',
          800: '#1F2A44',
        },
        green: {
          50: '#F0FDF4',
          200: '#BBF7D0',
          800: '#166534',
        },
        red: {
          50: '#FEF2F2',
          200: '#FECACA',
          800: '#991B1B',
        },
        yellow: {
          50: '#FFFBEB',
          200: '#FDE68A',
          800: '#854D0E',
        },
        warning: '#f0ad4e',
        success: '#5cb85c',
        error: '#d9534f',
        info: '#5bc0de',
        grey: {
          DEFAULT: '#e8e8e8',
          100: '#f3f4f6',
          200: '#e5e7eb',
          500: '#6b7280',
          600: '#4b5563',
          800: '#1f2937',
        },
      },
      borderColor: {
        DEFAULT: '#E4E5E7', // Fiverr's default border color
        grey: '#e8e8e8',
      },
      outlineColor: {
        grey: '#e8e8e8',
      },
      divideColor: {
        grey: '#e8e8e8',
      },
      boxShadow: {
        sm: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
        DEFAULT: '0 1px 4px 0 rgba(0, 0, 0, 0.08)', // Fiverr's subtle shadow
        md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)',
        lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)',
        xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        'fiverr-card': '0 0.14px 1.24px 0 rgba(0, 0, 0, 0.05), 0 0.37px 3.44px 0 rgba(0, 0, 0, 0.04), 0 3px 10px 0 rgba(0, 0, 0, 0.07)',
        'fiverr-button': '0 2px 5px 0 rgba(0, 0, 0, 0.15)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'scale-hover': 'scaleHover 0.2s ease-in-out',
        'fiverr-pulse': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite', // For loading states
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleHover: {
          '0%': { transform: 'scale(1)' },
          '100%': { transform: 'scale(1.03)' }, // More subtle than before
        },
      },
      fontSize: {
        '2xs': '0.625rem', // 10px - Fiverr uses this for some labels
      },
      spacing: {
        4.5: '1.125rem', // 18px - Common Fiverr spacing
        15: '3.75rem', // 60px
        18: '4.5rem', // 72px
        22: '5.5rem', // 88px
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
    },
  },
  plugins: [],
};