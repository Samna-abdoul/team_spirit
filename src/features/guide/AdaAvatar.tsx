// Ada, dessinée simplement : un visage rond et souriant, aux couleurs du musée.
export function AdaAvatar({ talking = false }: { talking?: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className="h-14 w-14 shrink-0" aria-hidden>
      <circle cx="32" cy="32" r="30" fill="#D4A84B" />
      <circle cx="32" cy="34" r="20" fill="#F5EFE3" />
      <path d="M14 26 C16 10, 48 10, 50 26 C44 20, 20 20, 14 26 Z" fill="#253650" />
      <circle cx="25" cy="33" r="2.6" fill="#253650" />
      <circle cx="39" cy="33" r="2.6" fill="#253650" />
      {talking ? (
        <ellipse cx="32" cy="43" rx="4" ry="3" fill="#253650" />
      ) : (
        <path d="M26 42 Q32 47 38 42" stroke="#253650" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      )}
    </svg>
  )
}
