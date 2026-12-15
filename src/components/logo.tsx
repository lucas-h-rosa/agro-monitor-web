// Marca do projeto: barras de crescimento com um broto na mais alta.
export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Agro Monitor">
      <rect width="64" height="64" rx="14" fill="#1f5c3a" />
      <rect x="14" y="36" width="9" height="16" rx="2" fill="#f3f2ea" />
      <rect x="27" y="28" width="9" height="24" rx="2" fill="#f3f2ea" />
      <rect x="40" y="22" width="9" height="30" rx="2" fill="#f3f2ea" />
      <path d="M44.5 20C44.5 13 49 9.5 55 9.5C55 16 51 20 44.5 20Z" fill="#e0a13a" />
      <path d="M44.5 20C44.5 15 41 12 36.5 12C36.5 17 39.5 20 44.5 20Z" fill="#e0a13a" />
    </svg>
  );
}
