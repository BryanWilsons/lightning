import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2, ChevronLeft, ChevronRight, CheckCircle } from 'lucide-react';
import './mapper.css'


const FIELDS = [
  { key: 'prefix', label: 'Prefix' },
  { key: 'firstName', label: 'First Name', required: true },
  { key: 'middleName', label: 'Middle Name' },
  { key: 'lastName', label: 'Last Name', required: true },
  { key: 'suffix', label: 'Suffix' },
  { key: 'company', label: 'Company' },
  { key: 'address1', label: 'Address 1', required: true },
  { key: 'address2', label: 'Address 2' },
  { key: 'city', label: 'City', required: true },
  { key: 'state', label: 'State', required: true },
  { key: 'zip', label: 'ZIP Code', required: true },
  { key: 'email', label: 'Email' }
];

const EMPTY_ADDRESS = {
  prefix: '',
  firstName: '',
  middleName: '',
  lastName: '',
  suffix: '',
  company: '',
  address1: '',
  address2: '',
  city: '',
  state: '',
  zip: '',
  email: ''
};

const AddressListEditor = ({
  records = [],
  onChange,
  fileName = '',
  onRemoveFile,
  onAddCsv
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  /*
   * Keep the current record index valid if:
   * - a record is deleted
   * - records are loaded from an existing job
   * - a new CSV is imported
   */
  useEffect(() => {
    if (!records.length) {
      setCurrentIndex(0);
      return;
    }

    if (currentIndex >= records.length) {
      setCurrentIndex(records.length - 1);
    }
  }, [records.length, currentIndex]);

  const currentRecord = records[currentIndex] || EMPTY_ADDRESS;

  const isComplete = useMemo(() => {
    return FIELDS
      .filter(field => field.required)
      .every(field =>
        String(currentRecord[field.key] || '').trim() !== ''
      );
  }, [currentRecord]);

  const updateRecord = (field, value) => {
    const updated = records.map((record, index) =>
      index === currentIndex
        ? {
            ...record,
            [field]: value
          }
        : record
    );

    onChange(updated);
  };

  const addAddress = () => {
    const updated = [...records, { ...EMPTY_ADDRESS }];

    onChange(updated);

    // Move directly to the newly created address.
    setCurrentIndex(updated.length - 1);
  };

  const removeAddress = () => {
    if (!records.length) return;

    const updated = records.filter(
      (_, index) => index !== currentIndex
    );

    onChange(updated);

    if (updated.length === 0) {
      setCurrentIndex(0);
      return;
    }

    if (currentIndex >= updated.length) {
      setCurrentIndex(updated.length - 1);
    }
  };

  const previousRecord = () => {
    setCurrentIndex(current =>
      Math.max(0, current - 1)
    );
  };

  const nextRecord = () => {
    setCurrentIndex(current =>
      Math.min(records.length - 1, current + 1)
    );
  };

  const getRecordName = () => {
    const firstName = String(currentRecord.firstName || '').trim();
    const lastName = String(currentRecord.lastName || '').trim();

    const name = `${firstName} ${lastName}`.trim();

    return name || 'Unnamed Address';
  };

  if (!records.length) {
    return (
      <div className="address-editor">

        {fileName && (
          <div className="address-editor-file-header">
            <div className="address-editor-file-info">
              <strong>{fileName}</strong>
              <span>0 addresses</span>
            </div>

            {onRemoveFile && (
              <button
                type="button"
                className="address-editor-remove-file"
                onClick={onRemoveFile}
              >
                <Trash2 size={16} />
                Remove CSV
              </button>
            )}
          </div>
        )}

        <div className="address-editor-empty">
          <p>No addresses have been added yet.</p>

          <button
            type="button"
            className="address-editor-add-button"
            onClick={addAddress}
          >
            <Plus size={17} />
            Add Address
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="address-editor">

      {/* CSV FILE HEADER */}
      {fileName && (
        <div className="address-editor-file-header">
          <div className="address-editor-file-info">
            <strong>{fileName}</strong>
            <span>
              {records.length}{' '}
              {records.length === 1 ? 'address' : 'addresses'}
            </span>
          </div>

          <div className="address-editor-file-actions">

            {onAddCsv && (
              <button
                type="button"
                className="address-editor-add-csv-button"
                onClick={onAddCsv}
              >
                <Plus size={16} />
                Add Another CSV
              </button>
            )}

            {onRemoveFile && (
              <button
                type="button"
                className="address-editor-remove-file"
                onClick={onRemoveFile}
              >
                <Trash2 size={16} />
                Remove CSV
              </button>
            )}
          </div>
        </div>
      )}

      {/* RECORD NAVIGATION */}
      <div className="address-record-navigation">

        <button
          type="button"
          className="address-navigation-button"
          onClick={previousRecord}
          disabled={currentIndex === 0}
          title="Previous record"
        >
          <ChevronLeft size={22} />
        </button>

        <div className="address-record-position">

          <span>Record</span>

          <input
            type="text"
            value={currentIndex + 1}
            readOnly
            aria-label="Current record"
          />

          <span>of {records.length}</span>

        </div>

        <button
          type="button"
          className="address-navigation-button"
          onClick={nextRecord}
          disabled={currentIndex === records.length - 1}
          title="Next record"
        >
          <ChevronRight size={22} />
        </button>

      </div>

      {/* ADDRESS CARD */}
      <div className="address-record-card">

        {/* RECORD HEADER */}
        <div className="address-record-header">

          <div className="address-record-title">

            <div className="address-record-number">
              RECORD {String(currentIndex + 1).padStart(2, '0')}
            </div>

            {isComplete && (
              <div className="address-record-complete">
                <CheckCircle size={14} />
                Complete
              </div>
            )}

            {!isComplete && (
              <div className="address-record-incomplete">
                Incomplete
              </div>
            )}

          </div>

          <button
            type="button"
            className="address-record-remove"
            onClick={removeAddress}
          >
            <Trash2 size={16} />
            Remove
          </button>

        </div>

        {/* NAME */}
        <div className="address-record-name">
          {getRecordName()}
        </div>

        <div className="address-record-divider" />

        {/* FORM */}
        <div className="address-record-form">

          {FIELDS.map(field => (
            <div
              key={field.key}
              className={`address-field address-field-${field.key}`}
            >
              <label htmlFor={`address-${currentIndex}-${field.key}`}>
                {field.label}
                {field.required && (
                  <span className="required">*</span>
                )}
              </label>

              <input
                id={`address-${currentIndex}-${field.key}`}
                type="text"
                value={currentRecord[field.key] || ''}
                placeholder={
                  field.key === 'suffix'
                    ? 'Jr., Sr., III'
                    : ''
                }
                onChange={event =>
                  updateRecord(
                    field.key,
                    event.target.value
                  )
                }
              />
            </div>
          ))}

        </div>

      </div>


      {/* ADD ADDRESS */}
      <div className="address-editor-bottom-actions">
        <button
          type="button"
          className="address-editor-add-button"
          onClick={addAddress}
        >
          <Plus size={17} />
          Add Address
        </button>
      </div>

    </div>
  );
};

export default AddressListEditor;