<section className="card">
  <div className="card-header">
    <h2>Mailer ID & Serial Range</h2>
  </div>

{/* ROW 2: Mailpiece Shape and Campaign Dates */}
<div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

  <div className="form-group">
    <label htmlFor="mailpieceShape">
      Mailpiece Shape <span className="required">*</span>
    </label>

    <select
      name="mailpieceShape"
      id="mailpieceShape"
      value={formData.mailpieceShape || ''}
      onChange={handleChange}
    >
      <option value="">Select Mailpiece Shape</option>
      <option value="Letter">Letter</option>
      <option value="Card">Postcard / Card</option>
      <option value="Flat">Flat</option>
    </select>

    {errors.mailpieceShape && (
      <p className="field-error">{errors.mailpieceShape}</p>
    )}
  </div>

  <div className="form-group">
    <label>
      Start Date <span className="required">*</span>
    </label>

    <input
      type="date"
      name="startDate"
      value={formData.startDate || ''}
      onChange={handleChange}
      min={getTomorrow()}
      disabled={formData.status === 'ACTIVE'}
    />

    {errors.startDate && (
      <p className="field-error">{errors.startDate}</p>
    )}
  </div>

  <div className="form-group">
    <label>
      End Date <span className="required">*</span>
    </label>

    <input
      type="date"
      name="endDate"
      value={formData.endDate || ''}
      onChange={handleChange}
      min={formData.startDate || getTomorrow()}
    />

    {errors.endDate && (
      <p className="field-error">{errors.endDate}</p>
    )}
  </div>

</div>
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-5">

    {/* LEFT COLUMN: CSV Upload */}
    <div className="upload-card">
      <label>CSV File (MID / Serials)</label>
      <p className="help-text">
        Upload to auto-fill MID and serial information
      </p>

      <div
        onClick={() => csvInputRef.current?.click()}
        onDragOver={(e) => handleDragOver(e, 'csv')}
        onDragLeave={(e) => handleDragLeave(e, 'csv')}
        onDrop={(e) => handleDrop(e, 'csv')}
        className={`dropzone ${dragOver.csv ? 'dropzone-active' : ''}`}
      >
        <input
          ref={csvInputRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={handleCsvChange}
        />

        <svg
          className="dropzone-icon"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>

        <p className="dropzone-text">
          {dragOver.csv ? 'Drop CSV here' : 'Drag & drop or click'}
        </p>
      </div>

     

      {/* Uploaded File Information */}
      {csvFileName && (
        <div className="csv-result mt-4 rounded-xl border border-emerald-200 bg-white p-4 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-emerald-50">
              <svg
                className="h-6 w-6 text-emerald-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-800 break-words">
                {csvFileName}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {formData?.csvFile?.size
                  ? `${(formData.csvFile.size / 1024).toFixed(1)} KB`
                  : csvFileName.includes('Manual')
                  ? 'Manual entry'
                  : 'Loaded barcode list'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => removeImage('csv')}
              className="flex-shrink-0 rounded-lg px-2 py-1 text-sm font-medium text-red-500 hover:bg-red-50 hover:text-red-700"
              aria-label="Remove CSV list"
            >
              Remove
            </button>
          </div>
        </div>
      )}
    </div>



  


    {/* RIGHT COLUMN: Editable Campaign Information */}
    <div className="space-y-6">

      {/* ROW 1: Mailer ID and Campaign Type */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
        <div className="form-group">
          <label>
            Mailer ID (MID) <span className="required">*</span>
          </label>
          <input
            type="number"
            name="mid"
            value={formData.mid || ''}
            onChange={handleChange}
            placeholder="6 or 9 digits"
          />
          {errors.mid && (
            <p className="field-error">{errors.mid}</p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="campaignType">
            Campaign Type <span className="required">*</span>
          </label>
         
<select
  name="campaignType"
  id="campaignType"
  value={formData.campaignType || ''}
  onChange={(e) => {
    const value = e.target.value;

    setFormData((prev) => ({
      ...prev,
      campaignType: value,
      ...(value !== 'A03'
        ? { serialStart: '', serialEnd: '' }
        : {}),
    }));

    setErrors((prev) => ({
      ...prev,
      campaignType: undefined,
      serialStart: undefined,
      serialEnd: undefined,
    }));

    if (formData.csvFile) {
      processCsv(formData.csvFile, value);
    }
  }}
>

            <option value="">Select Campaign Type</option>
            <option value="A02">
              MID Level Mail Campaigns – Mail Only
            </option>
            <option value="A03">
              Serial-Range Level – Mail Only
            </option>
            <option value="A01">
              Non-Sequential Barcodes – USPS Unavailable for 2026
            </option>
          </select>

          {errors.campaignType && (
            <p className="field-error">{errors.campaignType}</p>
          )}
        </div>
      </div>

{/* ROW 2: Serial fields only for A03; record count always visible */}
<div
  className={`grid grid-cols-1 ${
    formData.campaignType === 'A03'
      ? 'sm:grid-cols-3'
      : 'sm:grid-cols-1'
  } gap-4`}
>
  {formData.campaignType === 'A03' && (
    <>
      <div className="form-group">
        <label>Serial Start</label>
        <input
          type="number"
          name="serialStart"
          value={formData.serialStart || ''}
          onChange={handleChange}
          placeholder="Start serial"
        />
        {errors.serialStart && (
          <p className="field-error">{errors.serialStart}</p>
        )}
      </div>

      <div className="form-group">
        <label>Serial End</label>
        <input
          type="number"
          name="serialEnd"
          value={formData.serialEnd || ''}
          onChange={handleChange}
          placeholder="End serial"
        />
        {errors.serialEnd && (
          <p className="field-error">{errors.serialEnd}</p>
        )}
      </div>
    </>
  )}

  <div className="form-group">
    <span className="font-semibold text-slate-600">
      Number of Records:
    </span>{' '}
    <span className="font-bold text-emerald-700">
      {csvResults
        ? (csvResults.validMailpieces ??
           csvResults.mailpieces?.length ??
           0)
        : savedRecordCount}
    </span>
  </div>
</div>

      {/* <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="form-group">
          <label>Serial Start</label>
          <input
            type="number"
            name="serialStart"
            value={formData.serialStart || ''}
            onChange={handleChange}
            placeholder={
              formData.campaignType !== 'A03'
                ? 'N/A'
                : 'Start serial'
            }
            disabled={formData.campaignType !== 'A03'}
          />
          {errors.serialStart && (
            <p className="field-error">{errors.serialStart}</p>
          )}
        </div>

        <div className="form-group">
          <label>Serial End</label>
          <input
            type="number"
            name="serialEnd"
            value={formData.serialEnd || ''}
            onChange={handleChange}
            placeholder={
              formData.campaignType !== 'A03'
                ? 'N/A'
                : 'End serial'
            }
            disabled={formData.campaignType !== 'A03'}
          />
          {errors.serialEnd && (
            <p className="field-error">{errors.serialEnd}</p>
          )}
        </div>

        <div className="form-group">
           <span className="font-semibold text-slate-600">
              Valid IMb Records:
            </span>{' '}
      <span className="font-bold text-emerald-700">
  {csvResults
    ? (csvResults.validMailpieces ??
       csvResults.mailpieces?.length ??
       0)
    : savedRecordCount}
</span>

          <p className="help-text">
            Calculated from CSV or serial range.
          </p>
        </div>
      </div> */}

      {/* CSV validation summary */}
      {csvResults && (
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
          <p>
           
             <span> {formData.campaignType === 'A01' && (
        <button
          type="button"
          onClick={openManualModal}
          className="manual-btn"
        >
          Enter IMBs Manually
        </button>
      )}</span>
          </p>
         
        </div>
      )}
    </div>

        {/* CSV RECORD EDITOR */}
      {/* {csvResults?.mailpieces && (
        <div className="mt-4 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">

          <div className="mb-2 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-800">
                Campaign Records
              </h3>
              <p className="text-xs text-slate-500">
                {csvResults.mailpieces.length} records
              </p>
            </div>

            <button
              type="button"
              onClick={openManualModal}
              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              + Add IMB
            </button>
          </div>

          <div className="max-h-64 overflow-y-auto rounded-lg border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-slate-100 text-slate-600">
                <tr>
                  <th className="px-2 py-2">#</th>
                  <th className="px-2 py-2">IMB</th>
                  <th className="px-2 py-2 text-right">Actions</th>
                </tr>
              </thead>

              <tbody>
                {csvResults.mailpieces.map((m, index) => (
                  <tr
                    key={m.originalIMB}
                    className="border-t border-slate-100"
                  >
                    <td className="px-2 py-2 text-slate-500">
                      {index + 1}
                    </td>

                    <td className="px-2 py-2">
                      {editingImb === m.originalIMB ? (
                        <input
                          value={editingImbValue}
                          onChange={(e) =>
                            setEditingImbValue(e.target.value)
                          }
                          className="w-full rounded border border-emerald-400 px-2 py-1 font-mono text-xs"
                          maxLength={31}
                          autoFocus
                        />
                      ) : (
                        <span className="font-mono text-slate-700">
                          {m.originalIMB}
                        </span>
                      )}
                    </td>

                    <td className="px-2 py-2 text-right whitespace-nowrap">
                      {editingImb === m.originalIMB ? (
                        <>
                          <button
                            type="button"
                            onClick={saveMailpieceEdit}
                            className="mr-2 font-semibold text-emerald-600"
                          >
                            Save
                          </button>

                          <button
                            type="button"
                            onClick={() => setEditingImb(null)}
                            className="text-slate-500"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingImb(m.originalIMB);
                              setEditingImbValue(m.originalIMB);
                            }}
                            className="mr-3 text-blue-600"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => deleteMailpiece(m.originalIMB)}
                            className="text-red-600"
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-2 text-xs text-slate-400">
            Scroll to view additional records.
          </p>
        </div>
      )} */}

  </div>
</section>