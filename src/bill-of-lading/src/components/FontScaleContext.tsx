import React, { createContext, useContext } from 'react';
import {
  createDefaultFontScales,
  FONT_SCALE_DEFAULT,
  FONT_SECTION_MAP,
} from '../data/fontSections';
import type { FontScales, FontSectionId } from '../types/bol';

export interface FontScaleContextValue {
  fontScales: FontScales;
  fontMode: boolean;
  selectedSection: FontSectionId | null;
  hoveredSection: FontSectionId | null;
  onSelectSection: (id: FontSectionId) => void;
}

const defaultValue: FontScaleContextValue = {
  fontScales: createDefaultFontScales(),
  fontMode: false,
  selectedSection: null,
  hoveredSection: null,
  onSelectSection: () => {},
};

const FontScaleContext = createContext<FontScaleContextValue>(defaultValue);

export const FontScaleProvider = FontScaleContext.Provider;

export function useFontSection() {
  const { fontScales, fontMode, selectedSection, hoveredSection, onSelectSection } =
    useContext(FontScaleContext);

  const getPct = (id: FontSectionId): number => fontScales[id] ?? FONT_SCALE_DEFAULT;
  const getScale = (id: FontSectionId): number => getPct(id) / 100;

  const sec = (
    id: FontSectionId,
    opts?: { hideBadge?: boolean; style?: React.CSSProperties }
  ) => {
    const pct = getPct(id);
    const scale = pct / 100;
    const isSelected = fontMode && selectedSection === id;
    const isHovered = hoveredSection === id;
    const isModified = pct !== FONT_SCALE_DEFAULT;
    const meta = FONT_SECTION_MAP[id];

    return {
      'data-font-section': id,
      'data-font-active': fontMode ? 'true' : undefined,
      'data-font-selected': isSelected ? 'true' : undefined,
      'data-font-hovered': isHovered ? 'true' : undefined,
      'data-font-modified': isModified ? 'true' : undefined,
      'data-font-scaled': pct > 100 ? 'up' : pct < 100 ? 'down' : undefined,
      'data-font-badge':
        !opts?.hideBadge && (fontMode || isHovered)
          ? `${meta.shortLabelAr} • ${pct}%`
          : undefined,
      'data-font-pct': !opts?.hideBadge && fontMode && isModified ? `${pct}%` : undefined,
      style: {
        ...opts?.style,
        ['--fs' as string]: scale,
      } as React.CSSProperties,
      onClickCapture: fontMode
        ? (e: React.MouseEvent) => {
            const target = e.target as HTMLElement | null;
            const closest = target?.closest('[data-font-section]');
            if (closest && closest.getAttribute('data-font-section') !== id) return;
            e.preventDefault();
            e.stopPropagation();
            onSelectSection(id);
          }
        : undefined,
    };
  };

  return { fontMode, selectedSection, hoveredSection, getPct, getScale, sec };
}
