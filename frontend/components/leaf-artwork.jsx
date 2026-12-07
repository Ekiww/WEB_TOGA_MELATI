import { useId } from 'react';

const palettes = [
  { leaf: '#6F9B70', light: '#9FC29A', dark: '#497451', ground: '#DDE9D2' },
  { leaf: '#6D9B84', light: '#ACCEB4', dark: '#4D7865', ground: '#E2EDE0' },
  { leaf: '#7C9B65', light: '#B9CB90', dark: '#597746', ground: '#E8EDD7' },
  { leaf: '#5F927D', light: '#9FC6B0', dark: '#3F715E', ground: '#DDEBE5' },
];

export default function LeafArtwork({ variant = 0, className = '' }) {
  const id = useId().replaceAll(':', '');
  const colors = palettes[Math.abs(Number(variant) || 0) % palettes.length];

  return (
    <div aria-hidden="true" className={`leaf-artwork relative isolate flex h-36 items-center justify-center overflow-hidden rounded-[22px] ${className}`} style={{ backgroundColor: colors.ground }}>
      <svg viewBox="0 0 280 180" className="h-full w-full" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id={`${id}-leaf`} x1="83" y1="37" x2="194" y2="158" gradientUnits="userSpaceOnUse"><stop stopColor={colors.light} /><stop offset="1" stopColor={colors.leaf} /></linearGradient>
          <linearGradient id={`${id}-pot`} x1="105" y1="140" x2="177" y2="176" gradientUnits="userSpaceOnUse"><stop stopColor="#C99C67" /><stop offset="1" stopColor="#A7784E" /></linearGradient>
        </defs>
        <circle cx="140" cy="93" r="68" fill="white" fillOpacity=".23" />
        <circle cx="140" cy="93" r="54" stroke="white" strokeOpacity=".38" />
        <circle cx="48" cy="39" r="3" fill="white" fillOpacity=".65" />
        <circle cx="222" cy="127" r="4" fill={colors.light} fillOpacity=".8" />
        <circle cx="208" cy="35" r="2" fill="white" fillOpacity=".8" />
        <g transform={`rotate(${(Number(variant) % 4) * 3 - 4} 140 105)`}>
          <path d="M139 149C144 118 137 91 144 59C148 43 157 31 168 23" stroke={colors.dark} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M140 121C125 108 109 99 94 89" stroke={colors.dark} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M142 104C160 91 173 81 184 68" stroke={colors.dark} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M140 137C157 128 169 116 178 103" stroke={colors.dark} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M139 124C112 119 95 132 91 151C114 157 132 146 139 124Z" fill={`url(#${id}-leaf)`} />
          <path d="M140 122C117 127 104 139 97 148" stroke="white" strokeOpacity=".65" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M143 105C148 82 168 69 189 72C188 94 169 108 143 105Z" fill={`url(#${id}-leaf)`} />
          <path d="M147 102C161 92 173 84 185 76" stroke="white" strokeOpacity=".65" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M142 139C151 118 169 108 187 114C181 135 164 146 142 139Z" fill={colors.leaf} />
          <path d="M148 137C159 130 170 123 182 117" stroke="white" strokeOpacity=".6" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M142 87C126 73 124 53 138 39C157 51 158 71 142 87Z" fill={`url(#${id}-leaf)`} />
          <path d="M142 84C141 68 140 56 139 44" stroke="white" strokeOpacity=".65" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M108 157H174L167 178H115L108 157Z" fill={`url(#${id}-pot)`} />
          <path d="M105 153C105 150.8 106.8 149 109 149H173C175.2 149 177 150.8 177 153V158H105V153Z" fill="#D7AE7D" />
        </g>
        <path d="M25 159C48 151 67 151 84 160" stroke={colors.leaf} strokeOpacity=".25" strokeWidth="2" strokeLinecap="round" />
        <path d="M204 48C218 41 233 41 246 48" stroke={colors.leaf} strokeOpacity=".22" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  );
}
