/**
 * GrattaVinci Pro - Advanced Theme System
 * Sistema di temi grafici personalizzabili per brand
 */

// Struttura base di un tema
export interface GameTheme {
  id: string;
  name: string;
  description: string;
  category: 'food' | 'retail' | 'automotive' | 'beauty' | 'fitness' | 'entertainment' | 'custom';
  
  // Colori principali
  colors: {
    primary: string;           // Colore principale del brand
    secondary: string;         // Colore secondario
    accent: string;           // Colore di accento per elementi importanti
    background: string;       // Colore di sfondo principale
    surface: string;          // Colore superfici/card
    text: {
      primary: string;        // Testo principale
      secondary: string;      // Testo secondario
      accent: string;         // Testo di accento
      inverse: string;        // Testo su sfondi scuri
    };
    game: {
      scratchSurface: string; // Superficie da grattare
      cardBackground: string; // Sfondo della carta
      winHighlight: string;   // Evidenziazione vincita
      loseColor: string;      // Colore per perdite
    };
  };
  
  // Gradienti e effetti
  gradients: {
    background: string[];     // Gradiente sfondo principale
    card: string[];          // Gradiente per le carte
    button: string[];        // Gradiente pulsanti
    scratch: string[];       // Gradiente superficie scratch
  };
  
  // Typography
  typography: {
    fontFamily: {
      heading: string;        // Font per titoli
      body: string;          // Font per testo normale  
      accent: string;        // Font per elementi speciali
    };
    fontSizes: {
      xs: string;
      sm: string;
      base: string;
      lg: string;
      xl: string;
      '2xl': string;
      '3xl': string;
      '4xl': string;
    };
    fontWeights: {
      normal: number;
      medium: number;
      semibold: number;
      bold: number;
    };
  };
  
  // Effetti visivi
  effects: {
    borderRadius: {
      sm: string;
      md: string;
      lg: string;
      xl: string;
      full: string;
    };
    shadows: {
      sm: string;
      md: string;
      lg: string;
      xl: string;
    };
    blur: {
      backdrop: string;
      surface: string;
    };
    animations: {
      duration: {
        fast: string;
        normal: string;
        slow: string;
      };
      easing: {
        ease: string;
        easeIn: string;
        easeOut: string;
        easeInOut: string;
      };
    };
  };
  
  // Configurazioni specifiche del gioco
  game: {
    scratchBrushSize: number;      // Dimensione pennello grattamento
    scratchThreshold: number;      // % di grattamento per rivelare premio
    cardSize: {
      width: number;
      height: number;
    };
    particleEffects: {
      enabled: boolean;
      color: string;
      count: number;
    };
    soundEffects: {
      enabled: boolean;
      scratchSound: boolean;
      winSound: boolean;
      loseSound: boolean;
    };
  };
  
  // Assets personalizzabili
  assets: {
    logo?: string;                 // URL logo personalizzato
    backgroundImage?: string;      // Immagine di sfondo
    scratchTexture?: string;       // Texture superficie grattabile
    cardTexture?: string;          // Texture della carta
    particleTexture?: string;      // Texture particelle
    icons: {
      win: string;                // Icona vittoria
      lose: string;               // Icona sconfitta
      scratch: string;            // Icona grattamento
    };
  };
  
  // Metadata
  metadata: {
    createdAt: string;
    updatedAt: string;
    createdBy: number;            // Client ID
    version: string;
    isDefault: boolean;
    isPublic: boolean;            // Condivisibile con altri clienti
  };
}

// Preset temi per diverse categorie
export const THEME_PRESETS: GameTheme[] = [
  {
    id: 'food-warm',
    name: 'Food Warm',
    description: 'Tema caldo perfetto per pizzerie, ristoranti e food delivery',
    category: 'food',
    colors: {
      primary: '#FF6B35',
      secondary: '#F7931E',
      accent: '#FFD23F',
      background: '#FFF8F3',
      surface: '#FFFFFF',
      text: {
        primary: '#1F2937',
        secondary: '#6B7280',
        accent: '#FF6B35',
        inverse: '#FFFFFF'
      },
      game: {
        scratchSurface: '#C0C0C0',
        cardBackground: '#FF6B35',
        winHighlight: '#10B981',
        loseColor: '#EF4444'
      }
    },
    gradients: {
      background: ['#FF6B35', '#F7931E'],
      card: ['#FFD23F', '#FF6B35'],
      button: ['#F7931E', '#FF6B35'],
      scratch: ['#E5E7EB', '#C0C0C0']
    },
    typography: {
      fontFamily: {
        heading: '"Poppins", sans-serif',
        body: '"Inter", sans-serif',
        accent: '"Fredoka One", cursive'
      },
      fontSizes: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem'
      },
      fontWeights: {
        normal: 400,
        medium: 500,
        semibold: 600,
        bold: 700
      }
    },
    effects: {
      borderRadius: {
        sm: '0.375rem',
        md: '0.5rem',
        lg: '0.75rem',
        xl: '1rem',
        full: '9999px'
      },
      shadows: {
        sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        md: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
        xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
      },
      blur: {
        backdrop: '10px',
        surface: '5px'
      },
      animations: {
        duration: {
          fast: '0.15s',
          normal: '0.3s',
          slow: '0.5s'
        },
        easing: {
          ease: 'ease',
          easeIn: 'ease-in',
          easeOut: 'ease-out',
          easeInOut: 'ease-in-out'
        }
      }
    },
    game: {
      scratchBrushSize: 15,
      scratchThreshold: 30,
      cardSize: {
        width: 300,
        height: 200
      },
      particleEffects: {
        enabled: true,
        color: '#FFD23F',
        count: 20
      },
      soundEffects: {
        enabled: true,
        scratchSound: true,
        winSound: true,
        loseSound: false
      }
    },
    assets: {
      icons: {
        win: '🍕',
        lose: '😔',
        scratch: '👆'
      }
    },
    metadata: {
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      createdBy: 0,
      version: '1.0.0',
      isDefault: true,
      isPublic: true
    }
  },
  
  {
    id: 'retail-elegant',
    name: 'Retail Elegant',
    description: 'Tema elegante per negozi di abbigliamento e retail di lusso',
    category: 'retail',
    colors: {
      primary: '#1F2937',
      secondary: '#6366F1',
      accent: '#F59E0B',
      background: '#F9FAFB',
      surface: '#FFFFFF',
      text: {
        primary: '#111827',
        secondary: '#6B7280',
        accent: '#6366F1',
        inverse: '#FFFFFF'
      },
      game: {
        scratchSurface: '#E5E7EB',
        cardBackground: '#1F2937',
        winHighlight: '#10B981',
        loseColor: '#EF4444'
      }
    },
    gradients: {
      background: ['#1F2937', '#6366F1'],
      card: ['#6366F1', '#8B5CF6'],
      button: ['#6366F1', '#4F46E5'],
      scratch: ['#F3F4F6', '#E5E7EB']
    },
    typography: {
      fontFamily: {
        heading: '"Playfair Display", serif',
        body: '"Inter", sans-serif',
        accent: '"Montserrat", sans-serif'
      },
      fontSizes: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem'
      },
      fontWeights: {
        normal: 400,
        medium: 500,
        semibold: 600,
        bold: 700
      }
    },
    effects: {
      borderRadius: {
        sm: '0.25rem',
        md: '0.375rem',
        lg: '0.5rem',
        xl: '0.75rem',
        full: '9999px'
      },
      shadows: {
        sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        md: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
        xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
      },
      blur: {
        backdrop: '8px',
        surface: '4px'
      },
      animations: {
        duration: {
          fast: '0.2s',
          normal: '0.4s',
          slow: '0.6s'
        },
        easing: {
          ease: 'cubic-bezier(0.4, 0, 0.2, 1)',
          easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
          easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
          easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)'
        }
      }
    },
    game: {
      scratchBrushSize: 12,
      scratchThreshold: 35,
      cardSize: {
        width: 320,
        height: 200
      },
      particleEffects: {
        enabled: true,
        color: '#F59E0B',
        count: 15
      },
      soundEffects: {
        enabled: true,
        scratchSound: true,
        winSound: true,
        loseSound: false
      }
    },
    assets: {
      icons: {
        win: '🛍️',
        lose: '💎',
        scratch: '✨'
      }
    },
    metadata: {
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      createdBy: 0,
      version: '1.0.0',
      isDefault: true,
      isPublic: true
    }
  }
];

// Funzioni helper per il sistema di temi
export class ThemeManager {
  
  /**
   * Applica un tema al game engine
   */
  static applyTheme(theme: GameTheme): string {
    return `
      :root {
        /* Colors */
        --theme-primary: ${theme.colors.primary};
        --theme-secondary: ${theme.colors.secondary};
        --theme-accent: ${theme.colors.accent};
        --theme-background: ${theme.colors.background};
        --theme-surface: ${theme.colors.surface};
        --theme-text-primary: ${theme.colors.text.primary};
        --theme-text-secondary: ${theme.colors.text.secondary};
        --theme-text-accent: ${theme.colors.text.accent};
        --theme-text-inverse: ${theme.colors.text.inverse};
        
        /* Game Colors */
        --theme-scratch-surface: ${theme.colors.game.scratchSurface};
        --theme-card-background: ${theme.colors.game.cardBackground};
        --theme-win-highlight: ${theme.colors.game.winHighlight};
        --theme-lose-color: ${theme.colors.game.loseColor};
        
        /* Typography */
        --theme-font-heading: ${theme.typography.fontFamily.heading};
        --theme-font-body: ${theme.typography.fontFamily.body};
        --theme-font-accent: ${theme.typography.fontFamily.accent};
        
        /* Effects */
        --theme-border-radius: ${theme.effects.borderRadius.lg};
        --theme-shadow: ${theme.effects.shadows.lg};
        --theme-blur: ${theme.effects.blur.backdrop};
        
        /* Game Config */
        --theme-card-width: ${theme.game.cardSize.width}px;
        --theme-card-height: ${theme.game.cardSize.height}px;
      }
      
      /* Background Gradient */
      body {
        background: linear-gradient(135deg, ${theme.gradients.background.join(', ')});
      }
      
      /* Card Gradient */
      .scratch-card {
        background: linear-gradient(45deg, ${theme.gradients.card.join(', ')});
      }
      
      /* Button Gradient */
      .theme-button {
        background: linear-gradient(to right, ${theme.gradients.button.join(', ')});
      }
    `;
  }
  
  /**
   * Genera CSS personalizzato per un tema
   */
  static generateThemeCSS(theme: GameTheme): string {
    return this.applyTheme(theme);
  }
  
  /**
   * Valida la struttura di un tema
   */
  static validateTheme(theme: Partial<GameTheme>): boolean {
    const required = ['id', 'name', 'colors', 'typography', 'effects', 'game'];
    return required.every(field => theme[field as keyof GameTheme] !== undefined);
  }
  
  /**
   * Crea un tema personalizzato basato su template
   */
  static createCustomTheme(baseTheme: GameTheme, customizations: Partial<GameTheme>): GameTheme {
    return {
      ...baseTheme,
      ...customizations,
      id: customizations.id || `custom-${Date.now()}`,
      metadata: {
        ...baseTheme.metadata,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isDefault: false,
        isPublic: false,
        ...customizations.metadata
      }
    };
  }
}

// Esporta il tema di default
export const DEFAULT_THEME = THEME_PRESETS[0];