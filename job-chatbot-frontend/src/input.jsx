export function Input({ className = '', ...props }) {
  return (
    <input
      className={`border rounded px-3 py-2 outline-none focus:ring w-full ${className}`}
      {...props}
    />
  );
}
