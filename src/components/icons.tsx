import React from 'react';

interface IconProps {
  size?: number;
  color?: string;
}

export function PlayIcon({ size = 14, color = 'currentColor' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16">
      <path d="M5 3.2l8 4.8-8 4.8z" fill={color} />
    </svg>
  );
}

export function PlusIcon({ size = 14, color = 'currentColor' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16">
      <path d="M8 3v10M3 8h10" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function CheckIcon({ size = 14, color = 'currentColor' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16">
      <path
        d="M3.5 8.5l3 3 6-7"
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function InfoIcon({ size = 15, color = 'currentColor' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16">
      <circle cx="8" cy="8" r="6.5" fill="none" stroke={color} strokeWidth="1.5" />
      <path d="M8 7v4M8 5.05v.05" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function SearchIcon({ size = 17, color = 'currentColor' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18">
      <circle cx="8" cy="8" r="5.4" fill="none" stroke={color} strokeWidth="1.6" />
      <path d="M12 12l4 4" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function UploadIcon({ size = 15, color = 'currentColor' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <path
        d="M12 16V5M7.5 9.5L12 5l4.5 4.5"
        fill="none"
        stroke={color}
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M5 18.5h14" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function ChevronIcon({ size = 16, color = 'currentColor', dir = 1 }: IconProps & { dir?: 1 | -1 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16">
      <path
        d={dir === 1 ? 'M6 3l5 5-5 5' : 'M10 3l-5 5 5 5'}
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CloseIcon({ size = 15, color = 'currentColor' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16">
      <path d="M4 4l8 8M12 4l-8 8" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function HeartIcon({ size = 15, color = 'currentColor', filled = false }: IconProps & { filled?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <path
        d="M12 21s-7.5-4.6-10-9.2C.4 8.4 2 5 5.2 5c2 0 3.3 1.1 4.1 2.3l.7 1 .7-1C11.5 6.1 12.8 5 14.8 5 18 5 19.6 8.4 22 11.8 19.5 16.4 12 21 12 21z"
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SpeakerIcon({ size = 16, color = 'currentColor', muted = false }: IconProps & { muted?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <path d="M4 9v6h4l5 4V5L8 9H4z" fill={color} stroke={color} strokeWidth="1.4" strokeLinejoin="round" />
      {muted ? (
        <path d="M16 9l5 6M21 9l-5 6" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
      ) : (
        <>
          <path d="M16.5 8.5a5 5 0 010 7" fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M19 6a8.5 8.5 0 010 12" fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

export function ChevronDownIcon({ size = 16, color = 'currentColor' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16">
      <path d="M3.5 6l4.5 4.5L12.5 6" fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SearchIconLg({ size = 18, color = 'currentColor' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <circle cx="11" cy="11" r="7" fill="none" stroke={color} strokeWidth="1.8" />
      <path d="M16 16l5 5" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
