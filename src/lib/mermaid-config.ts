import type { MermaidConfig } from 'mermaid';

export function getMermaidConfig(isDark: boolean): MermaidConfig {
  return {
    startOnLoad: false,
    theme: isDark ? 'base' : 'default',
    securityLevel: 'loose',
    fontFamily: 'Outfit, sans-serif',
    themeVariables: isDark
      ? {
          nodeTextColor: '#18181b',
          textColor: '#EAEDF3',
          primaryColor: '#c4b5fd',
          primaryTextColor: '#18181b',
          primaryBorderColor: '#a78bfa',
          lineColor: '#D1D5DC',
          secondaryColor: '#c4b5fd',
          tertiaryColor: '#c4b5fd',
          mainBkg: '#c4b5fd',
          nodeBorder: '#a78bfa',
          titleColor: '#18181b',
          edgeLabelBackground: 'transparent',
        }
      : {
          lineColor: '#94a3b8',
          edgeLabelBackground: '#ffffff',
        },
  };
}
