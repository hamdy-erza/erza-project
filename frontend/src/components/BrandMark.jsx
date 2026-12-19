/* The mark: an E drawn as three even bars on one stem, in the brand colour.
   Geometric rather than pictorial, so it reads at 16px in the browser tab and
   at 40px in a printed header. */
export default function BrandMark({ size = 22 }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16.4 7.3H7.7v9.4h8.7" />
      <path d="M7.7 12h6.1" />
    </svg>
  );
}
