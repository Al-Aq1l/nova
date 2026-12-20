/** Logo NOVA sebagai vektor, digambar ulang dari logo di katalog. viewBox 526 × 136. */
export const LOGO = {
  n: 'M.8 129.3V5H4.3C7.3 5 9.3 6.2 11.3 8L104.9 95.7V5H119.7V129.3H116.1C113.1 129.3 111.1 128.2 109.1 126.4L16.8 38.5V129.3Z',
  ring: 'M138.3 55.2C145.5 32.9 169.9 12.2 199.3 12.2C231.2 12.2 257 38.1 257 69.6C257 100.9 231.2 125.8 199.3 125.8C174.5 125.8 157.3 112 145.7 94C152.1 108.8 161.3 122.8 175.9 129.6A67.4 67.4 0 1 0 138.3 55.2Z',
  star: 'M201.9 37C202.3 60 207 65.4 231 65.8C207 66.2 202.3 71.6 201.9 94.6C201.5 71.6 196.8 66.2 172.8 65.8C196.8 65.4 201.5 60 201.9 37Z',
  v: 'M270 4.9H289.8L338.5 97L386.7 4.9H405.9L339.2 131.5H337.8Z',
  a: 'M382.8 129.5H401.6L452.6 35.2L505.8 129.5H525.8L453.3 2.9H451.9Z',
}

export function Logo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 526 137" fill="currentColor" aria-hidden="true">
      {Object.values(LOGO).map((d) => <path key={d} d={d} />)}
    </svg>
  )
}

export function Star({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="172.8 37 58.2 57.6" fill="currentColor" aria-hidden="true">
      <path d={LOGO.star} />
    </svg>
  )
}
