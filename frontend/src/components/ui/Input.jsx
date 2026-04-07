import { forwardRef } from 'react';

const Input = forwardRef(({ label, error, className = '', ...props }, ref) => (
  <div className="w-full">
    {label && <label className="label-base">{label}</label>}
    <input
      ref={ref}
      className={`input-base ${error ? 'border-unillanos-rojo focus:ring-unillanos-rojo' : ''} ${className}`}
      {...props}
    />
    {error && <p className="error-msg">{error}</p>}
  </div>
));

Input.displayName = 'Input';
export default Input;
