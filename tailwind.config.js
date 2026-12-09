/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: ["class"],
    content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
  	extend: {
  		opacity: Object.fromEntries(Array.from({ length: 101 }, (_, i) => [i, `${i / 100}`])),
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},
  		colors: {
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
  			},
  			sidebar: {
  				DEFAULT: 'hsl(var(--sidebar-background))',
  				foreground: 'hsl(var(--sidebar-foreground))',
  				primary: 'hsl(var(--sidebar-primary))',
  				'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
  				accent: 'hsl(var(--sidebar-accent))',
  				'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
  				border: 'hsl(var(--sidebar-border))',
  				ring: 'hsl(var(--sidebar-ring))'
  			}
  		},
  		fontFamily: {
  			heading: ['var(--font-heading)'],
  			body: ['var(--font-body)'],
  			display: ['var(--font-display)'],
  			mono: ['var(--font-mono)']
  		},
  		keyframes: {
  			'brand-pop': {
  				'0%': { transform: 'translateY(0.5em) scale(0.6) rotate(-9deg)', opacity: '0' },
  				'60%': { transform: 'translateY(-0.08em) scale(1.07) rotate(3deg)', opacity: '1' },
  				'100%': { transform: 'translateY(0) scale(1) rotate(0deg)', opacity: '1' }
  			},
  			'brand-bob': {
  				'0%, 100%': { transform: 'translateY(0) rotate(-1.5deg)' },
  				'50%': { transform: 'translateY(-0.055em) rotate(1.5deg)' }
  			},
  			'brand-glow': {
  				'0%, 100%': { filter: 'drop-shadow(0 8px 18px rgba(120,70,40,0.35))' },
  				'50%': { filter: 'drop-shadow(0 10px 26px rgba(217,72,58,0.45))' }
  			},
  			'brand-sheen': {
  				'0%': { transform: 'translateX(-180%) skewX(-12deg)', opacity: '0' },
  				'12%': { opacity: '0.9' },
  				'60%': { opacity: '0' },
  				'100%': { transform: 'translateX(560%) skewX(-12deg)', opacity: '0' }
  			},
  			'brand-draw': {
  				'0%': { strokeDashoffset: '230' },
  				'55%': { strokeDashoffset: '0' },
  				'100%': { strokeDashoffset: '-230' }
  			},
  			float: {
  				'0%, 100%': {
  					transform: 'translateY(0)'
  				},
  				'50%': {
  					transform: 'translateY(-10px)'
  				}
  			},
  			wiggle: {
  				'0%, 100%': {
  					transform: 'translateY(0) rotate(-1deg)'
  				},
  				'50%': {
  					transform: 'translateY(-9px) rotate(1deg)'
  				}
  			},
  			'accordion-down': {
  				from: {
  					height: '0'
  				},
  				to: {
  					height: 'var(--radix-accordion-content-height)'
  				}
  			},
  			'accordion-up': {
  				from: {
  					height: 'var(--radix-accordion-content-height)'
  				},
  				to: {
  					height: '0'
  				}
  			}
  		},
  		animation: {
  			'brand-pop': 'brand-pop 0.75s cubic-bezier(0.2, 1.6, 0.3, 1) both',
  			'brand-bob': 'brand-bob 3s ease-in-out infinite',
  			'brand-glow': 'brand-glow 3.8s ease-in-out infinite',
  			'brand-sheen': 'brand-sheen 5.5s ease-in-out infinite',
  			'brand-draw': 'brand-draw 4.2s ease-in-out infinite',
  			float: 'float 3.4s ease-in-out infinite',
  			wiggle: 'wiggle 3s ease-in-out infinite',
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out'
  		}
  	}
  },
  plugins: [require("tailwindcss-animate")],
}
