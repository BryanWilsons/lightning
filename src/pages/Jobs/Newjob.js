
import React, { useEffect, useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../Helpers/Api';
import './Newjob.css';
import CreateSelect from '../../Helpers/CreateSelect';
import CsvSeedMapper from '../client/Permits/CSVMapper';
import AddressListEditor from '../client/Permits/AddressListEditor';
import {
  Plus,
  Trash2,
  FileSpreadsheet,
  CheckCircle,
  Upload
} from 'lucide-react';

const STEPS = [
  {
    title: 'Job Information',
    description: 'Basic job details and mailing information',
    number: 1
  },
  {
    title: 'Lists & Mapping',
    description: 'Upload your mailing lists and match their columns to our system.',
    number: 2
  },
  {
    title: 'List Cleaning',
    description: 'Choose your list processing options',
    number: 3
  },
  {
    title: 'Review & Submit',
    description: 'Verify everything before submitting',
    number: 4
  }
];

const NewJob = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [currentStep, setCurrentStep] = useState(0);

  const [form, setForm] = useState({
    title: '',
    product: '',
    mailClass: '',
    mailDate: '',
    jobId: '',
    permitHolder: '',
    mailOwner: '',
    mailProvider: '',
    dropShipCompany: '',
    entryLocation: '',
    palletSize: 'Regular',
    trayType: 'Auto'
  });

  const [products, setProducts] = useState([]);
  const [permitHolders, setPermitHolders] = useState([]);
  const [mailOwners, setMailOwners] = useState([]);
  const [mailProviders, setMailProviders] = useState([]);
const [showPrimaryImport, setShowPrimaryImport] = useState(true);
const [showSuppressionImport, setShowSuppressionImport] = useState(true);
const [showSeedImport, setShowSeedImport] = useState(true);

const [editingPrimary, setEditingPrimary] = useState(false);
const [editingSuppression, setEditingSuppression] = useState(false);
const [editingSeed, setEditingSeed] = useState(false);

const [primaryFiles, setPrimaryFiles] = useState([]);
const [suppressionFiles, setSuppressionFiles] = useState([]);
const [seedFiles, setSeedFiles] = useState([]);
const wizardTopRef = useRef(null);

const primaryImportRef = useRef(null);
const suppressionImportRef = useRef(null);
const seedImportRef = useRef(null);

const [pendingScroll, setPendingScroll] = useState(null);
const scrollToElement = (ref) => {
  requestAnimationFrame(() => {
    ref.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  });
};

const scrollToList = (list) => {
  const refs = {
    primary: primaryImportRef,
    suppression: suppressionImportRef,
    seed: seedImportRef
  };

  scrollToElement(refs[list]);
};

// useEffect(() => {
//   if (!pendingScroll) return;

//   const refs = {
//     primary: primaryImportRef,
//     suppression: suppressionImportRef,
//     seed: seedImportRef
//   };

//   const targetRef = refs[pendingScroll];

//   if (targetRef?.current) {
//     scrollToElement(targetRef);
//     setPendingScroll(null);
//   }
// }, [
//   pendingScroll,
//   showPrimaryImport,
//   showSuppressionImport,
//   showSeedImport
// ]);

const handlePrimaryImport = (records, mode, fileName = 'Imported CSV') => {
  setPrimaryFiles(prev => {
    if (!prev.length) {
      return [{
        id: createFileId(),
        fileNames: [fileName],
        records
      }];
    }

    return [{
      ...prev[0],
      fileNames: [...(prev[0].fileNames || []), fileName],
      records: [...prev[0].records, ...records]
    }];
  });

  setShowPrimaryImport(false);

  setTimeout(() => scrollToList('primary'), 100);
};

const handleSuppressionImport = (records, mode, fileName = 'Imported CSV') => {
  setSuppressionFiles(prev => {
    if (!prev.length) {
      return [{
        id: createFileId(),
        fileNames: [fileName],
        records
      }];
    }

    return [{
      ...prev[0],
      fileNames: [...(prev[0].fileNames || []), fileName],
      records: [...prev[0].records, ...records]
    }];
  });

  setShowSuppressionImport(false);

  setTimeout(() => scrollToList('suppression'), 100);
};

const handleSeedImport = (records, mode, fileName = 'Imported CSV') => {
  setSeedFiles(prev => {
    if (!prev.length) {
      return [{
        id: createFileId(),
        fileNames: [fileName],
        records
      }];
    }

    return [{
      ...prev[0],
      fileNames: [...(prev[0].fileNames || []), fileName],
      records: [...prev[0].records, ...records]
    }];
  });

  setShowSeedImport(false);

  setTimeout(() => scrollToList('seed'), 100);
};

const updateFileRecords = (setFiles, fileId, records) => {
  setFiles(prev =>
    prev.map(file =>
      file.id === fileId
        ? { ...file, records }
        : file
    )
  );
};

const removeFile = (setFiles, fileId) => {
  setFiles(prev =>
    prev.filter(file => file.id !== fileId)
  );
};

const createFileId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

const getAllRecords = files =>
  files.flatMap(file => file.records || []);

  const updateField = (field, value) => {
    setForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Load company permit and mailing information
  const loadPermitData = async () => {
    try {
      const companyId = user?.company?._id;

      if (!companyId) return;

      const [
        permitHoldersRes,
        mailOwnersRes,
        mailProvidersRes
      ] = await Promise.all([
        api.post('/permits/getpermitholders', {
          id: companyId
        }),
        api.post('/permits/getmailowners', {
          id: companyId
        }),
        api.post('/permits/getmailproviders', {
          id: companyId
        })
      ]);

      setPermitHolders(permitHoldersRes.data || []);
      setMailOwners(mailOwnersRes.data || []);
      setMailProviders(mailProvidersRes.data || []);

    } catch (error) {
      console.error('Error loading permit data:', error);
    }
  };

  useEffect(() => {
    if (user?.company?._id) {
      loadPermitData();
    }
  }, [user?.company?._id]);

  // Restore form when returning from a CreateSelect page
  useEffect(() => {
    const state = location.state;

    if (!state?.createdItem && !state?.returnData) return;

    const created = state.createdItem;

    if (created && !created.item?._id) {
      console.error('Created item is missing its ID:', created.item);
      return;
    }

    setForm(prev => ({
      ...prev,
      ...(state.returnData || {}),
      ...(created ? {
        [created.type]: created.item._id
      } : {})
    }));

    if (created) {
      const { type, item } = created;

      const addUnique = prev => [
        ...prev.filter(existing => existing._id !== item._id),
        item
      ];

      switch (type) {
        case 'mailOwner':
          setMailOwners(addUnique);
          break;
        case 'product':
          setProducts(addUnique);
          break;
        case 'permitHolder':
          setPermitHolders(addUnique);
          break;
        case 'mailProvider':
          setMailProviders(addUnique);
          break;
        default:
          break;
      }
    }

    // Clear navigation state after processing
    navigate(location.pathname, {
      replace: true,
      state: null
    });

  }, [location.state, location.pathname, navigate]);

  const goNext = () => {
  setCurrentStep(prev =>
    Math.min(prev + 1, STEPS.length - 1)
  );

  scrollToElement(wizardTopRef);
};

const goBack = () => {
  setCurrentStep(prev =>
    Math.max(prev - 1, 0)
  );

  scrollToElement(wizardTopRef);
};

  const goToStep = (index) => {
    if (index <= currentStep) {
      setCurrentStep(index);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // --------------------------------
  // STEP 1: JOB INFORMATION
  // --------------------------------

  const renderJobInformation = () => (
    <>
      <div className="wizard-section">
        <div className="wizard-section-heading">
          <div>
            <h3>Job Details</h3>
            <p>Start with the basic information about this job.</p>
          </div>
        </div>

        <div className="wizard-form-grid">
          <div className="form-group full-width">
            <label>Job Description / Title</label>
            <input
              type="text"
              value={form.title}
              onChange={e =>
                updateField('title', e.target.value)
              }
              placeholder="Enter job description"
            />
          </div>

          <CreateSelect
            label="Product"
            value={form.product}
            options={products}
            onChange={value =>
              updateField('product', value)
            }
            createPath="/permits/product?tab=products"
            placeholder="Select Product"
            getOptionLabel={item => item.name}
            returnType="product"
            returnData={form}
          />

          <div className="form-group">
            <label>Mail Class</label>
            <select
              value={form.mailClass}
              onChange={e =>
                updateField('mailClass', e.target.value)
              }
            >
              <option value="">Select Mail Class</option>
              <option value="First-Class">First-Class</option>
              <option value="Standard">Standard</option>
              <option value="Nonprofit">Nonprofit</option>
            </select>
          </div>

          <div className="form-group">
            <label>Mail Date</label>
            <input
              type="date"
              value={form.mailDate}
              onChange={e =>
                updateField('mailDate', e.target.value)
              }
            />
          </div>

          <div className="form-group">
            <label>Job ID</label>
            <input
              type="text"
              value={form.jobId}
              onChange={e =>
                updateField('jobId', e.target.value)
              }
              placeholder="Enter job ID"
            />
          </div>
        </div>
      </div>

      <div className="wizard-section">
        <div className="wizard-section-heading">
          <div>
            <h3>Mailing Information</h3>
            <p>Identify the companies and permits associated with this job.</p>
          </div>
        </div>

        <div className="wizard-form-grid three-columns">
          <CreateSelect
            label="Permit Holder"
            value={form.permitHolder}
            options={permitHolders}
            onChange={value =>
              updateField('permitHolder', value)
            }
            createPath="/permits/permit?tab=permit-owner"
            placeholder="Select Permit Holder"
            getOptionLabel={item =>
              item.companyName || item.name
            }
            returnType="permitHolder"
            returnData={form}
          />

          <CreateSelect
            label="Mail Owner"
            value={form.mailOwner}
            options={mailOwners}
            onChange={value =>
              updateField('mailOwner', value)
            }
            createPath="/permits/owner?tab=mail-owners"
            placeholder="Select Mail Owner"
            getOptionLabel={item =>
              item.mailOwnerName ||
              item.companyName ||
              item.name
            }
            returnType="mailOwner"
            returnData={form}
          />

          <CreateSelect
            label="Mail Service Provider"
            value={form.mailProvider}
            options={mailProviders}
            onChange={value =>
              updateField('mailProvider', value)
            }
            createPath="/permits/provider?tab=mail-providers"
            placeholder="Select Mail Service Provider"
            getOptionLabel={item =>
              item.companyName || item.name
            }
            returnType="mailProvider"
            returnData={form}
          />
        </div>
      </div>

      <div className="wizard-section">
        <div className="wizard-section-heading">
          <div>
            <h3>Entry & Shipping</h3>
            <p>Configure where and how the mailing will enter the postal system.</p>
          </div>
        </div>

        <div className="wizard-form-grid">
          <div className="form-group">
            <label>Drop Shipping Company</label>
            <input
              type="text"
              value={form.dropShipCompany}
              onChange={e =>
                updateField('dropShipCompany', e.target.value)
              }
              placeholder="Name of Drop Shipper"
            />
          </div>

          <div className="form-group">
            <label>Post Office of Entry</label>
            <select
              value={form.entryLocation}
              onChange={e =>
                updateField('entryLocation', e.target.value)
              }
            >
              <option value="">Select Post Office</option>
              <option value="Local">Local Post Office</option>
              <option value="SCF">SCF</option>
              <option value="NDC">NDC</option>
              <option value="DDU">DDU</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label>Pallet Size</label>
            <select
              value={form.palletSize}
              onChange={e =>
                updateField('palletSize', e.target.value)
              }
            >
              <option value="Regular">Regular</option>
              <option value="Mini">Mini</option>
              <option value="Half">Half</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="form-group" >
            <label>Tray Type</label>
            <select
              value={form.trayType}
              onChange={e =>
                updateField('trayType', e.target.value)
              }
            >
              <option value="Auto">Auto</option>
              <option value="MM">MM</option>
              <option value="EE">EE</option>
              <option value="1-foot">1-foot</option>
              <option value="2-foot">2-foot</option>
              <option value="Flat">Flat</option>
            </select>
          </div>
        </div>
      </div>
    </>
  );

  // --------------------------------
  // STEP 2: LISTS & MAPPING
  // --------------------------------

  const renderListsAndMapping = () => (
    <div className="wizard-section" ref={primaryImportRef}>
 
<div className="job-list-section" >
  <div>
          <strong>Primary Mailing List</strong>&nbsp;&nbsp;
          <span>
            {primaryFiles[0]?.records?.length || 0}  total addresses
          </span>
        
        </div>
  {/* <h3 style={{fontWeight:'600'}}>Primary Mailing List</h3>
  <p>Upload the addresses that will receive this mailing.</p> */}
  {primaryFiles.length > 0 && (
    <div className="csv-file-card">
      <div className="csv-file-header">
      <small>
            <span style={{fontWeight:'800'}}>Files:</span>   {primaryFiles[0].fileNames.join(', ')}
          </small>

        <button
          type="button"
          className="suppression-secondary-button"
       onClick={() => {
  setEditingPrimary(prev => {
    const next = !prev;

    if (!next) {
      setTimeout(() => scrollToList('primary'), 100);
    }

    return next;
  });
}}
        >
          {editingPrimary ? 'Done Editing' : 'Edit Addresses'}
        </button>
      </div>

      {editingPrimary && (
        <AddressListEditor
          records={primaryFiles[0].records}
          onChange={records =>
            updateFileRecords(
              setPrimaryFiles,
              primaryFiles[0].id,
              records
            )
          }
        />
      )}
    </div>
  )}

  {(showPrimaryImport || primaryFiles.length === 0) && (
    <div className="suppression-import-panel" >
      <CsvSeedMapper
        listName="Primary Mailing List"
        onImport={handlePrimaryImport}
        isEdit={false}
      />

      {primaryFiles.length > 0 && (
        <button
          type="button"
          className="suppression-secondary-button"
        onClick={() => {
  setShowPrimaryImport(true);
  setTimeout(() => scrollToList('primary'), 100);
}}
        >
          Close import
        </button>
      )}
    </div>
  )}

  {!showPrimaryImport && primaryFiles.length > 0 && (
    <div className="suppression-toolbar">
      <button
        type="button"
        className="suppression-secondary-button"
       onClick={() => {
  setShowPrimaryImport(true);
  setPendingScroll('primary');
}}
      >
        <Upload size={16} />
        Import another CSV
      </button>
    </div>
  )}


</div>

<hr />
<div className="job-list-section">
  <h3 style={{fontWeight:'600'}}>Suppression List</h3>
  <p>Upload addresses that should be excluded from this mailing.</p>

  {suppressionFiles.length > 0 && (
    <div className="csv-file-card">
      <div className="csv-file-header">
        <div>
          <strong>Suppression List</strong>
          <span>
            {suppressionFiles[0].records.length} total addresses
          </span>
          <small>
            Files: {suppressionFiles[0].fileNames.join(', ')}
          </small>
        </div>

        <button
          type="button"
          className="suppression-secondary-button"
        onClick={() => {
  setEditingSuppression(prev => {
    const next = !prev;

    if (!next) {
      setTimeout(() => scrollToList('suppression'), 100);
    }

    return next;
  });
}}
        >
          {editingSuppression ? 'Done Editing' : 'Edit Addresses'}
        </button>
      </div>

      {editingSuppression && (
        <AddressListEditor
          records={suppressionFiles[0].records}
          onChange={records =>
            updateFileRecords(
              setSuppressionFiles,
              suppressionFiles[0].id,
              records
            )
          }
        />
      )}
    </div>
  )}

  {(showSuppressionImport || suppressionFiles.length === 0) && (
    <div className="suppression-import-panel"   ref={suppressionImportRef}>
      <CsvSeedMapper
        listName="Suppression List"
        onImport={handleSuppressionImport}
        isEdit={false}
      />

      {suppressionFiles.length > 0 && (
        <button
          type="button"
          className="suppression-secondary-button"
        onClick={() => {
  setShowSuppressionImport(true);
  setTimeout(() => scrollToList('suppression'), 100);
}}
        >
          Close import
        </button>
      )}
    </div>
  )}

  {!showSuppressionImport && suppressionFiles.length > 0 && (
    <div className="suppression-toolbar">
      <button
        type="button"
        className="suppression-secondary-button"
       onClick={() => {
  setShowSuppressionImport(true);
  setPendingScroll('suppression');
}}
      >
        <Upload size={16} />
        Import another CSV
      </button>
    </div>
  )}

  <p>
    {getAllRecords(suppressionFiles).length} addresses in suppression list
  </p>
</div>

<div className="job-list-section">
  <h3>Seed List</h3>
  <p>Upload addresses used for seed mailings and testing.</p>

  {seedFiles.length > 0 && (
    <div className="csv-file-card">
      <div className="csv-file-header">
        <div>
          <strong>Seed List</strong>
          <span>
            {seedFiles[0].records.length} total addresses
          </span>
          <small>
            Files: {seedFiles[0].fileNames.join(', ')}
          </small>
        </div>

        <button
          type="button"
          className="suppression-secondary-button"
         onClick={() => {
  setEditingSeed(prev => {
    const next = !prev;

    if (!next) {
      setTimeout(() => scrollToList('seed'), 100);
    }

    return next;
  });
}}
        >
          {editingSeed ? 'Done Editing' : 'Edit Addresses'}
        </button>
      </div>

      {editingSeed && (
        <AddressListEditor
          records={seedFiles[0].records}
          onChange={records =>
            updateFileRecords(
              setSeedFiles,
              seedFiles[0].id,
              records
            )
          }
        />
      )}
    </div>
  )}

  {(showSeedImport || seedFiles.length === 0) && (
    <div className="suppression-import-panel"   ref={seedImportRef}>
      <CsvSeedMapper
        listName="Seed List"
        onImport={handleSeedImport}
        isEdit={false}
      />

      {seedFiles.length > 0 && (
        <button
          type="button"
          className="suppression-secondary-button"
          onClick={() => {
  setShowSeedImport(true);
  setTimeout(() => scrollToList('seed'), 100);
}}
        >
          Close import
        </button>
      )}
    </div>
  )}

  {!showSeedImport && seedFiles.length > 0 && (
    <div className="suppression-toolbar">
      <button
        type="button"
        className="suppression-secondary-button"
      onClick={() => {
  setShowSeedImport(true);
  setPendingScroll('seed');
}}
      >
        <Upload size={16} />
        Import another CSV
      </button>
    </div>
  )}

  <p>
    {getAllRecords(seedFiles).length} addresses in seed list
  </p>
</div>

    </div>
  );

  // --------------------------------
  // STEP 3: LIST CLEANING
  // --------------------------------

  const renderListCleaning = () => (
    <div className="wizard-section">
      <div className="wizard-section-heading">
        <div>
          <h3>List Cleaning</h3>
          <p>Select the processing options for your mailing list.</p>
        </div>
      </div>

      <div className="wizard-placeholder">
        <h3>Cleaning Options</h3>
        <p>
          We will add your deduplication, address cleaning,
          suppression and other processing options here.
        </p>
      </div>
    </div>
  );

  // --------------------------------
  // STEP 4: REVIEW
  // --------------------------------

  const renderReview = () => (
    <div className="wizard-section">
      <div className="wizard-section-heading">
        <div>
          <h3>Review Your Job</h3>
          <p>Review your information before submitting.</p>
        </div>
      </div>

      <div className="wizard-review">
        <div className="wizard-review-row">
          <span>Job Description</span>
          <strong>{form.title || 'Not entered'}</strong>
        </div>
        <div className="wizard-review-row">
          <span>Mail Class</span>
          <strong>{form.mailClass || 'Not selected'}</strong>
        </div>
        <div className="wizard-review-row">
          <span>Mail Date</span>
          <strong>{form.mailDate || 'Not selected'}</strong>
        </div>
        <div className="wizard-review-row">
          <span>Job ID</span>
          <strong>{form.jobId || 'Not entered'}</strong>
        </div>
        <div className="wizard-review-row">
          <span>Entry Location</span>
          <strong>{form.entryLocation || 'Not selected'}</strong>
        </div>
      </div>

      <p className="wizard-review-note">
        List information and cleaning selections will be included
        here as those steps are built.
      </p>
    </div>
  );

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 0:
        return renderJobInformation();
      case 1:
        return renderListsAndMapping();
      case 2:
        return renderListCleaning();
      case 3:
        return renderReview();
      default:
        return null;
    }
  };

  return (
    <div className="job-wizard" ref={wizardTopRef}>

      <div className="wizard-header">
        <div>
          <span className="wizard-eyebrow">JOB MANAGEMENT</span>
          <h2>Create New Job</h2>
          <p>Follow the steps below to set up your mailing job.</p>
        </div>

        <span className="wizard-draft-status">
          <span className="draft-dot"></span>
          New Job
        </span>
      </div>

      {/* PROGRESS STEPPER */}

      <div className="wizard-stepper">
        {STEPS.map((step, index) => (
          <React.Fragment key={step.number}>
            <div
              className={`wizard-step ${
                currentStep === index ? 'active' : ''
              } ${
                currentStep > index ? 'completed' : ''
              }`}
              onClick={() => goToStep(index)}
            >
              <div className="wizard-step-number">
                {currentStep > index ? '✓' : step.number}
              </div>

              <div className="wizard-step-text">
                <strong>{step.title}</strong>
                <span>{step.description}</span>
              </div>
            </div>

            {index < STEPS.length - 1 && (
              <div className={`wizard-step-line ${
                currentStep > index ? 'completed' : ''
              }`} />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* CURRENT STEP */}

      <div className="wizard-content">

        <div className="wizard-content-header">
          <div>
            <span className="wizard-step-label">
              STEP {currentStep + 1} OF {STEPS.length}
            </span>
            <h3>{STEPS[currentStep].title}</h3>
            <p>{STEPS[currentStep].description}</p>
          </div>
        </div>

        {renderCurrentStep()}

        {/* FOOTER NAVIGATION */}

        <div className="wizard-footer">

          <button
            type="button"
            className="wizard-back-button"
            onClick={goBack}
            disabled={currentStep === 0}
          >
            Back
          </button>

          <div className="wizard-footer-right">
            <span className="wizard-progress-text">
              Step {currentStep + 1} of {STEPS.length}
            </span>

            {currentStep < STEPS.length - 1 ? (
              <button
                type="button"
                className="wizard-next-button"
                onClick={goNext}
              >
                Continue
                <span>→</span>
              </button>
            ) : (
              <button
                type="button"
                className="wizard-next-button"
                disabled
              >
                Submit Job
                <span>✓</span>
              </button>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};

export default NewJob;




// import React, { useEffect, useState } from 'react';
// import { useLocation, useNavigate } from 'react-router-dom';
// import { useAuth } from '../../context/AuthContext';
// import api from '../../Helpers/Api';
// import './Newjob.css';
// import CreateSelect from '../../Helpers/CreateSelect';

// const NewJob = () => {

//   const location = useLocation();
//   const navigate = useNavigate();

//   const [form, setForm] = useState({
//     title: '',
//     product: '',
//     mailClass: '',
//     mailDate: '',
//     jobId: '',
//     permitHolder: '',
//     mailOwner: '',
//     mailProvider: '',
//     dropShipCompany: '',
//     entryLocation: '',
//     palletSize: 'Regular',
//     trayType: 'Auto'
//   });

//   const [products, setProducts] = useState([]);
//   const [permitHolders, setPermitHolders] = useState([]);
//   const [mailOwners, setMailOwners] = useState([]);
//   const [mailProviders, setMailProviders] = useState([]);

//   const updateField = (field, value) => {
//     setForm(prev => ({
//       ...prev,
//       [field]: value
//     }));
//   };

// const {user} = useAuth()
//   const loadPermitData = async () => {
//   try {
//     const companyId = user?.company?._id;

//     if (!companyId) return;

//     const [
//       permitHoldersRes,
//       mailOwnersRes,
//       mailProvidersRes
//     ] = await Promise.all([
//       api.post('/permits/getpermitholders', {
//         id: companyId
//       }),

//       api.post('/permits/getmailowners', {
//         id: companyId
//       }),

//       api.post('/permits/getmailproviders', {
//         id: companyId
//       })
//     ]);

//     setPermitHolders(permitHoldersRes.data || []);
//     setMailOwners(mailOwnersRes.data || []);
//     setMailProviders(mailProvidersRes.data || []);

//   } catch (error) {
//     console.error('Error loading permit data:', error);
//   }
// };


// useEffect(() => {
//   if (user?.company?._id) {
//     loadPermitData();
//   }
// }, [user?.company?._id]);
//   /*
//    * Handle something coming back from one of the
//    * existing Create pages.
//    */
//   useEffect(() => {
//     const state = location.state;

//     if (!state?.createdItem && !state?.returnData) return;

//     const created = state.createdItem;

//     if (created && !created.item?._id) {
//       console.error('Created item is missing its ID:', created.item);
//       return;
//     }

//     setForm(prev => ({
//       ...prev,
//       ...(state.returnData || {}),
//       ...(created ? { [created.type]: created.item._id } : {}),
//     }));

//     if (created) {
//       const { type, item } = created;

//       const addUnique = (prev) => [
//         ...prev.filter(existing => existing._id !== item._id),
//         item,
//       ];

//       switch (type) {
//         case 'mailOwner':
//           setMailOwners(addUnique);
//           break;

//         case 'product':
//           setProducts(addUnique);
//           break;

//         case 'permitHolder':
//           setPermitHolders(addUnique);
//           break;

//         case 'mailProvider':
//           setMailProviders(addUnique);
//           break;

//         default:
//           break;
//       }
//     }

//     navigate(location.pathname, {
//       replace: true,
//       state: null
//     });

//   }, [location.state, location.pathname, navigate]);

//   return (
//     <div className="job-details">

//       <div className="job-details-card">

//         <div className="job-details-header">
//           <div>
//             <h3>New Job</h3>
//             <p>Enter the details for this mailing job.</p>
//           </div>
//         </div>

//         {/* -------------------------------- */}
//         {/* JOB INFORMATION */}
//         {/* -------------------------------- */}

//         <div className="form-section">
//           <div className="form-row">

//             <div className="form-group full-width">
//               <label>Job Description / Title</label>

//               <input
//                 type="text"
//                 value={form.title}
//                 onChange={(e) =>
//                   updateField('title', e.target.value)
//                 }
//                 placeholder="Enter job description"
//               />
//             </div>

//           </div>


//           <div className="form-row">

//             <CreateSelect
//               label="Product"
//               value={form.product}
//               options={products}
//               onChange={(value) =>
//                 updateField('product', value)
//               }
//               createPath="/permits/product?tab=products"
//               placeholder="Select Product"
//               getOptionLabel={(item) => item.name}
//               returnType="product"
//               returnData={form}
//             />


//             <div className="form-group">

//               <label>Mail Class</label>

//               <select
//                 value={form.mailClass}
//                 onChange={(e) =>
//                   updateField('mailClass', e.target.value)
//                 }
//               >
//                 <option value="">Select Mail Class</option>
//                 <option value="First-Class">First-Class</option>
//                 <option value="Standard">Standard</option>
//                 <option value="Nonprofit">Nonprofit</option>
//               </select>

//             </div>


//             <div className="form-group">

//               <label>Mail Date</label>

//               <input
//                 type="date"
//                 value={form.mailDate}
//                 onChange={(e) =>
//                   updateField('mailDate', e.target.value)
//                 }
//               />

//             </div>


//             <div className="form-group">

//               <label>Job ID</label>

//               <input
//                 type="text"
//                 value={form.jobId}
//                 onChange={(e) =>
//                   updateField('jobId', e.target.value)
//                 }
//                 placeholder="Job ID"
//               />

//             </div>

//           </div>

//         </div>


//         {/* -------------------------------- */}
//         {/* PERMIT / MAILING PARTIES */}
//         {/* -------------------------------- */}

//       <div className="form-section mailing-section" >

//           <div className="form-section-title">
//             Mailing Information
//           </div>

//           <div className="form-row" style={{gridTemplateColumns:'repeat(3, minmax(0, 1fr))'}}>

//             <CreateSelect
//               label="Permit Holder"
//               value={form.permitHolder}
//               options={permitHolders}
//               onChange={(value) =>
//                 updateField('permitHolder', value)
//               }
//               createPath="/permits/permit?tab=permit-owner"
//               placeholder="Select Permit Holder"
//               getOptionLabel={(item) =>
//                 item.companyName || item.name
//               }
//               returnType="permitHolder"
//               returnData={form}
//             />


//             <CreateSelect
//               label="Mail Owner"
//               value={form.mailOwner}
//               options={mailOwners}
//               onChange={(value) =>
//                 updateField('mailOwner', value)
//               }
//               createPath="/permits/owner?tab=mail-owners"
//               placeholder="Select Mail Owner"
//               getOptionLabel={(item) =>
//                 item.mailOwnerName ||
//                 item.companyName ||
//                 item.name
//               }
//               returnType="mailOwner"
//               returnData={form}
//             />


//             <CreateSelect
//               label="Mail Service Provider"
//               value={form.mailProvider}
//               options={mailProviders}
//               onChange={(value) =>
//                 updateField('mailProvider', value)
//               }
//               createPath="/permits/provider?tab=mail-providers"
//               placeholder="Select Mail Service Provider"
//               getOptionLabel={(item) =>
//                 item.companyName || item.name
//               }
//               returnType="mailProvider"
//               returnData={form}
//             />

//           </div>

//         </div>


//         {/* -------------------------------- */}
//         {/* ENTRY / SHIPPING */}
//         {/* -------------------------------- */}

//         <div className="form-section">

//           <div className="form-section-title">
//             Entry & Shipping
//           </div>

//           <div className="form-row">

//             <div className="form-group">

//               <label>Drop Shipping</label>

//               <input
//                 type="text"
//                 value={form.dropShipCompanybId}
//                 onChange={(e) =>
//                   updateField('dropShipCompany', e.target.value)
//                 }
//                 placeholder="Name of Drop Shipper"
//               />

//             </div>


//             <div className="form-group">

//               <label>Post Office of Entry</label>

//               <select
//                 value={form.entryLocation}
//                 onChange={(e) =>
//                   updateField(
//                     'entryLocation',
//                     e.target.value
//                   )
//                 }
//               >
//                 <option value="">
//                   Select Post Office
//                 </option>

//                 <option value="Local">
//                   Local Post Office
//                 </option>

//                 <option value="SCF">
//                   SCF
//                 </option>

//                 <option value="NDC">
//                   NDC
//                 </option>

//                 <option value="DDU">
//                   DDU
//                 </option>

//                 <option value="Other">
//                   Other
//                 </option>

//               </select>

//             </div>


//             <div className="form-group">

//               <label>Pallet Size</label>

//               <select
//                 value={form.palletSize}
//                 onChange={(e) =>
//                   updateField(
//                     'palletSize',
//                     e.target.value
//                   )
//                 }
//               >
//                 <option value="Regular">
//                   Regular
//                 </option>

//                 <option value="Mini">
//                   Mini
//                 </option>

//                 <option value="Half">
//                   Half
//                 </option>

//                 <option value="Other">
//                   Other
//                 </option>

//               </select>

//             </div>


//             <div className="form-group">

//               <label>Tray Type</label>

//               <select
//                 value={form.trayType}
//                 onChange={(e) =>
//                   updateField(
//                     'trayType',
//                     e.target.value
//                   )
//                 }
//               >
//                 <option value="Auto">
//                   Auto
//                 </option>

//                 <option value="MM">
//                   MM
//                 </option>

//                 <option value="EE">
//                   EE
//                 </option>

//                 <option value="1-foot">
//                   1-foot
//                 </option>

//                 <option value="2-foot">
//                   2-foot
//                 </option>

//                 <option value="Flat">
//                   Flat
//                 </option>

//               </select>

//             </div>

//           </div>

//         </div>

//       </div>

//     </div>
//   );
// };

// export default NewJob;




