const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, 'aria-hidden': true } as const;

export const Star = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="#e9a23b" aria-hidden="true"><path d="m12 2 3 6.6 7 .7-5.3 4.8 1.6 7L12 17.5 5.7 21.1l1.6-7L2 9.3l7-.7z" /></svg>
);
export const Bubble = ({ size = 26, color = 'currentColor' }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...S} stroke={color}><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12z" /></svg>
);
export const Clock = ({ size = 26 }: { size?: number }) => (<svg width={size} height={size} viewBox="0 0 24 24" {...S}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>);
export const Family = () => (<svg width="26" height="26" viewBox="0 0 24 24" {...S}><circle cx="8" cy="7" r="3" /><circle cx="17" cy="9" r="2.4" /><path d="M2 20c.6-4 3-6 6-6s5.4 2 6 6M14 20c.4-2.6 1.6-4 3-4s2.8 1.4 3.2 4" /></svg>);
export const ShieldCheck = () => (<svg width="26" height="26" viewBox="0 0 24 24" {...S}><path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z" /><path d="m8.5 12 2.5 2.5 4.5-5" /></svg>);
const iconPaths: Record<string, React.ReactNode> = {
  shield: <path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z" />,
  pulse: <path d="M3 12h4l3-8 4 16 3-8h4" />,
  venus: <><circle cx="12" cy="8" r="5" /><path d="M12 13v8M9 18h6" /></>,
  leaf: <><path d="M12 21c-4-3-7-6-7-10a7 7 0 0 1 14 0c0 4-3 7-7 10z" /><path d="M9 11h6M12 8v6" /></>,
  video: <><rect x="3" y="6" width="13" height="12" rx="2" /><path d="m16 10 5-3v10l-5-3z" /></>,
  flask: <><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3" /><path d="M7.5 15h9" /></>,
};
export const Phone = ({ size = 22 }: { size?: number }) => (<svg width={size} height={size} viewBox="0 0 24 24" {...S}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg>);
export const Text = ({ size = 22 }: { size?: number }) => (<svg width={size} height={size} viewBox="0 0 24 24" {...S}><rect x="3" y="4" width="18" height="13" rx="3" /><path d="M8 21l3-4M7.5 9h9M7.5 12.5h6" /></svg>);
export const ServiceIcon = ({ name }: { name?: string }) => (<svg width="26" height="26" viewBox="0 0 24 24" {...S}>{iconPaths[name || 'shield']}</svg>);
export const Logo = () => (
  <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true"><rect width="44" height="44" rx="13" fill="#0d4f5a" /><circle cx="29" cy="16" r="6" fill="#e9a23b" /><path d="M4 34 15 22l7 7 6-5 12 10v4H4z" fill="#f6efe4" /><path d="M19 11h4v4h4v4h-4v4h-4v-4h-4v-4h4z" fill="#c4461f" /></svg>
);
