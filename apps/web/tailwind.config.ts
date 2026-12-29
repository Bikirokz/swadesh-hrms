import type { Config } from 'tailwindcss';
import { DESIGN_TOKENS } from '../../packages/shared/src/design-tokens/index.js';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: DESIGN_TOKENS.colors.primary,
        'primary-dark': DESIGN_TOKENS.colors.primaryDark,
        accent: DESIGN_TOKENS.colors.accent,
        success: DESIGN_TOKENS.colors.success,
        warning: DESIGN_TOKENS.colors.warning,
        danger: DESIGN_TOKENS.colors.danger,
        background: DESIGN_TOKENS.colors.background,
        surface: DESIGN_TOKENS.colors.surface,
        ink: DESIGN_TOKENS.colors.text,
        muted: DESIGN_TOKENS.colors.mutedText,
        border: DESIGN_TOKENS.colors.border,
      },
      borderRadius: {
        card: `${DESIGN_TOKENS.radii.card}px`,
        control: `${DESIGN_TOKENS.radii.control}px`,
      },
    },
  },
  plugins: [],
};

export default config;
