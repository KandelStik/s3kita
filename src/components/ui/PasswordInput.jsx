import { useState } from 'react';

export const PasswordInput = ({ label, value, onChange, placeholder }) => {
  const [sh, setSh] = useState(false);

  return (
    <div className="mb-3 text-left">
      <label className="block text-sm font-medium text-gray-700">
        {label}
        <input
          type={sh ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete="off"
          className="w-full mt-1 border border-gray-300 rounded-xl px-3 py-2.5 font-normal bg-white"
        />
      </label>
      <label className="flex w-fit items-center gap-2 mt-1 py-1.5 text-sm text-gray-700 cursor-pointer">
        <input
          type="checkbox"
          checked={sh}
          onChange={(e) => setSh(e.target.checked)}
          className="cb"
        />
        {'Tampilkan '}
        {label}
      </label>
    </div>
  );
};
