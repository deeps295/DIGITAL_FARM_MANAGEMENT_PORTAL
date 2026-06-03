export const Input = ({ label, ...props }) => (
  <div className="mb-3">
    {label && <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">{label}</label>}
    <input
      className="w-full border rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-green-500"
      {...props}
    />
  </div>
);

export const Select = ({ label, children, ...props }) => (
  <div className="mb-3">
    {label && <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">{label}</label>}
    <select
      className="w-full border rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-green-500"
      {...props}
    >
      {children}
    </select>
  </div>
);

export const Btn = ({ children, variant = 'primary', className = '', ...props }) => {
  const styles = {
    primary: 'bg-green-600 hover:bg-green-700 text-white',
    danger: 'bg-red-500 hover:bg-red-600 text-white',
    secondary: 'bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200',
  };
  return (
    <button className={`px-4 py-2 rounded-lg text-sm font-medium transition ${styles[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};
