
import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const CreateSelect = ({
  label,
  value,
  options = [],
  onChange,
  createPath,
  returnType,
  returnData,
  getOptionValue = (item) => item._id,
  getOptionLabel = (item) => item.name,
  placeholder = 'Select'
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleCreate = () => {
    navigate(createPath, {
      state: {
        returnTo: location.pathname,
        returnType,
        returnData
      }
    });
  };

  return (
    <div className="create-select">
      <div className="create-select-header">
        <label>{label}</label>

        <button
          type="button"
          className="create-select-button"
          onClick={handleCreate}
        >
          New {label}
        </button>
      </div>

      <select
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">{placeholder}</option>

        {options.map((item) => (
          <option
            key={getOptionValue(item)}
            value={getOptionValue(item)}
          >
            {getOptionLabel(item)}
          </option>
        ))}
      </select>
    </div>
  );
};

export default CreateSelect;
