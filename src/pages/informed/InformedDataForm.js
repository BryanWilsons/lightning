import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { resizeImageToBase64 } from '../../Helpers/resizeImageToBase64';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { useCampaigns } from '../../context/CampaignContext';
import { toast } from 'react-toastify';
import InformedDeliveryPhonePreview from './Informeddeliveryphonepreview';
import api from '../../Helpers/Api';
import ValidationSummary from '../../Helpers/Valiodationsummary';

import { useOutletContext } from 'react-router-dom';


const FIELD_LABELS = {
  campaignTitle: 'Campaign Title',
  campaignCode: 'Campaign Code',
  mid: 'Mailer ID (MID)',
  startDate: 'Start Date',
  endDate: 'End Date',
  targetUrl: 'Target URL',
  brandDisplayName: 'Brand Name',
  mailOwnerCRID: 'Mail Owner',
  representativeImage: 'Representative Image',
  rideAlongImage: 'Ride-Along Image',
  mailpieceShape: 'Mailpiece Shape',
  campaignType: 'Campaign Type',
  serialStart: 'Serial Start',
  serialEnd: 'Serial End',
};

// fields that map to an input with that name attribute
const FIELD_TARGETS = {
  campaignTitle: 'campaignTitle',
  campaignCode: 'campaignCode',
  mid: 'mid',
  startDate: 'startDate',
  endDate: 'endDate',
  targetUrl: 'targetUrl',
  brandDisplayName: 'brandDisplayName',
  mailpieceShape: 'mailpieceShape',
  campaignType: 'campaignType',
  serialStart: 'serialStart',
  serialEnd: 'serialEnd',
};



const InformedDeliveryCampaignForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
const { handleCampaignAction } = useOutletContext();
const handleCurrentCampaignAction = () => {
  if (!id) {
    toast.error('Campaign ID is missing.');
    return;
  }

  handleCampaignAction({
    id: id,
    campaignID: id,
    status: formData.status,
    campaignTitle: formData.campaignTitle,
    brandDisplayName: formData.brandDisplayName,
  });
};
  const { user, heroku } = useAuth();
const [showValidationSummary, setShowValidationSummary] = useState(false);
  const [isLoadingCampaign, setIsLoadingCampaign] = useState(isEdit);
  const [isSubmitting, setIsSubmitting] = useState(false);
const location = useLocation();
  const navigate = useNavigate();
const mailOwnerReturn = location.state?.createdMailOwner;
const campaignDraft = location.state?.campaignDraft;
  const [originalCampaignType, setOriginalCampaignType] = useState("");
  const [savedRecordCount, setSavedRecordCount] = useState(0);
const [removeRepresentativeImage, setRemoveRepresentativeImage] = useState(false);

const [editingImb, setEditingImb] = useState(null);
const [editingImbValue, setEditingImbValue] = useState('');


const [formData, setFormData] = useState(() => ({
  campaignType: 'A03',
  mailpieceShape: 'Letter',
        mailOwnerCRID:'',
        mailOwnerName:'',
        brandDisplayName: user.company?.name || '',
        mailpieceSize: '',
customLength: '',
customHeight: '',
       csvFile: null}))
  


const [rideAlongPreview, setRideAlongPreview] = useState(
  () => campaignDraft?.rideAlongPreview || null
);

const [repPreview, setRepPreview] = useState(
  () => campaignDraft?.repPreview || null
);

const [csvFileName, setCsvFileName] = useState(
  () => campaignDraft?.csvFileName || null
);

const [rideAlongInfo, setRideAlongInfo] = useState(
  () => campaignDraft?.rideAlongInfo || null
);

const [repInfo, setRepInfo] = useState(
  () => campaignDraft?.repInfo || null
);

const [csvResults, setCsvResults] = useState(
  () => campaignDraft?.csvResults || null
);


const resetCsvList = () => {
   setCsvFileName(null);
  setCsvResults(null);
  setSavedRecordCount(0);

  if (csvInputRef.current) {
    csvInputRef.current.value = '';
  }

  setFormData((prev) => ({
    ...prev,
    csvFile: null,
    serialStart: '',
    serialEnd: '',
    mid: '',
  }));
};
const buildImbCsvFile = (mailpieces, fileName) => {
  const csvText = [
    'IMB',
    ...mailpieces.map((m) => m.originalIMB),
  ].join('\r\n');

  return new File(
    [csvText],
    fileName || 'campaign.csv',
    { type: 'text/csv' }
  );
};

const saveMailpieceEdit = () => {
  const parsed = parseIMB(editingImbValue.trim());

  if (!parsed.valid) {
    toast.error(parsed.error || 'Invalid IMB.');
    return;
  }

  if (
    csvResults.mailpieces.some(
      (m) =>
        m.originalIMB === parsed.originalIMB &&
        m.originalIMB !== editingImb
    )
  ) {
    toast.error('That IMB already exists in this list.');
    return;
  }

  const updated = csvResults.mailpieces.map((m) =>
    m.originalIMB === editingImb
      ? { ...m, ...parsed }
      : m
  );

  setCsvResults((prev) => ({
    ...prev,
    mailpieces: updated,
    validMailpieces: updated.length,
    totalRows: updated.length,
  }));

  setFormData((prev) => ({
    ...prev,
    csvFile: buildImbCsvFile(updated, csvFileName),
  }));

  setEditingImb(null);
};

const deleteMailpiece = (imb) => {
  const updated = csvResults.mailpieces.filter(
    (m) => m.originalIMB !== imb
  );

  setCsvResults((prev) => ({
    ...prev,
    mailpieces: updated,
    validMailpieces: updated.length,
    totalRows: updated.length,
  }));

  setFormData((prev) => ({
    ...prev,
    csvFile: buildImbCsvFile(updated, csvFileName),
  }));
};


  const [errors, setErrors] = useState({});
  const [uspsErrors, setUspsErrors] = useState([]);
  const [dragOver, setDragOver] = useState({
    rideAlong: false,
    representative: false,
    csv: false,
  });
 

  const rideAlongInputRef = useRef(null);
  const repInputRef = useRef(null);
  const csvInputRef = useRef(null);
  const { campaignsList, refetchCampaigns } = useCampaigns();


  // Manual IMB entry
  const [showManualModal, setShowManualModal] = useState(false);
  const [manualText, setManualText] = useState('');
  const [manualImbs, setManualImbs] = useState([]);
  const [manualError, setManualError] = useState('');
const [manualValidated, setManualValidated] = useState(false);
  const [mailOwners, setMailOwners] = useState([]);
const [isLoadingMailOwners, setIsLoadingMailOwners] = useState(true);

  const existingCampaign = isEdit
    ? campaignsList?.usps?.campaigns?.find(
        (c) => String(c.campaignID) === String(id) || String(c.id) === String(id)
      )
    : null;

  useEffect(() => {
    if (!isEdit) {
      setIsLoadingCampaign(false);
      return;
    }

    const loadCampaign = async () => {
      setIsLoadingCampaign(true);
      try {
        let y = {id:id}
        console.log(y)
        const res = await api.post(`/campaigns/getCampaignById`,y);
console.log(res.data)

        const c = res.data.campaign;
        if (!c) throw new Error('No campaign data in response');

        const savedCampaignType = c.campaignType || 'A02';
setOriginalCampaignType(savedCampaignType);
setSavedRecordCount(
  Number(
    c.recordCount ??
    c.barcodeCount ??
    c.totalRecords ??
    c.IMBs?.length ??
    0
  )
);
        setFormData({
          brandDisplayName: c.brandDisplayName || user?.company?.name || '',
          campaignTitle: c.campaignTitle || '',
          campaignCode: c.campaignCode || '',
         campaignType: savedCampaignType,
          mid: c.MID || '',
          serialStart: c.startSerial || '',
          serialEnd: c.endSerial || '',
          startDate: c.startDate ? String(c.startDate).slice(0, 10) : '',
          endDate: c.endDate ? String(c.endDate).slice(0, 10) : '',
          mailpieceShape: mapShape(c.mailpieceShape),
          targetUrl: c.targetUrl || '',
          rideAlongImage: c.rideAlong || null,
          representativeImage: c.replacementImage || "",
          csvFile: null,
          status: c?.status || '',
          mailOwnerCRID: c.mailOwnerCRID || '',
mailOwnerName: c.mailOwnerName || '',
mailpieceSize: c.mailpieceSize || '',
customLength: c.customLength || '',
customHeight: c.customHeight || '',
        });

        // Load the existing CSV from FTP when editing a campaign.
        if (c.csvStoragePath) {
          try {
            const csvResponse = await api.get(
              `/campaigns/download-csv/${encodeURIComponent(id)}`,
              {
                params: {
                  customer: user.company?._id,
                },
                responseType: 'blob',
              }
            );

            const savedCsv = new File(
              [csvResponse.data],
              c.csvFileName || 'original.csv',
              { type: 'text/csv' }
            );

            // Process it just like a newly uploaded CSV.
            await processCsv(savedCsv, savedCampaignType);

            console.log('Saved campaign CSV loaded:', savedCsv.name);

          } catch (csvError) {
            console.error('Failed to load saved campaign CSV:', csvError);
            toast.warning(
              'Campaign loaded, but its saved CSV could not be loaded.'
            );
          }
        }

        if (c.rideAlong) {
          setRideAlongPreview(`data:image/jpeg;base64,${c.rideAlong}`);
        }
        if (c.replacementImage) {
          setRepPreview(`data:image/jpeg;base64,${c.replacementImage}`);
        }
      } catch (err) {
        console.error(err);
        alert(err.response?.data?.message || err.message || 'Failed to load campaign');
        navigate('/informed');
      } finally {
        setIsLoadingCampaign(false);
      }
    };

    loadCampaign();
  }, [isEdit, id]);


const normalizeMailOwner = (raw) => {
  const owner =
    raw?.mailOwner ||
    raw?.owner ||
    raw?.data?.mailOwner ||
    raw?.data?.owner ||
    raw?.data ||
    raw;

  if (!owner || typeof owner !== 'object') return null;

  return {
    ...owner,
    _id: owner._id || owner.id || '',
    crid: String(owner.crid ?? owner.CRID ?? owner.mailOwnerCRID ?? ''),
    companyName:
      owner.companyName ??
      owner.company ??
      owner.businessName ??
      '',
    mailOwnerName:
      owner.mailOwnerName ??
      owner.ownerName ??
      owner.companyName ??
      owner.company ??
      '',
  };
};

// Select the newly created owner as soon as we return to this form.
useEffect(() => {
  if (!mailOwnerReturn) return;

  const owner = normalizeMailOwner(mailOwnerReturn);

  console.log('Returned created Mail Owner:', owner);

  if (!owner?.crid) {
    console.error(
      'The returned Mail Owner does not contain a CRID:',
      mailOwnerReturn
    );
    return;
  }

  setMailOwners((prev) => {
    const exists = prev.some(
      (item) =>
        String(item.crid ?? item.CRID ?? '') === owner.crid ||
        (owner._id &&
          String(item._id ?? item.id ?? '') === String(owner._id))
    );

    return exists
      ? prev.map((item) =>
          String(item.crid ?? item.CRID ?? '') === owner.crid
            ? { ...item, ...owner }
            : item
        )
      : [...prev, owner];
  });

  setFormData((prev) => ({
    ...prev,
    mailOwnerCRID: owner.crid,
    mailOwnerName: owner.mailOwnerName,
    brandDisplayName: user.company?.name ,
  }));

  setErrors((prev) => ({
    ...prev,
    mailOwnerCRID: undefined,
    brandDisplayName: undefined,
  }));
}, [mailOwnerReturn]);

// Load owners after the company ID becomes available.

useEffect(() => {
  const companyId = user?.company?._id;
  if (!companyId) return;

  let cancelled = false;

  const loadMailOwners = async () => {
    setIsLoadingMailOwners(true);

    try {
      const res = await api.post(
        '/permits/getmailowners',
        { id: companyId }
      );

      const data = res.data;

      const rawOwners = Array.isArray(data)
        ? data
        : Array.isArray(data?.mailOwners)
          ? data.mailOwners
          : Array.isArray(data?.owners)
            ? data.owners
            : [];

      // Normalize every API record so the dropdown uses consistent fields.
      const owners = rawOwners
        .map(normalizeMailOwner)
        .filter((owner) => owner?.crid);

      // Normalize the owner returned from the creation form.
      const createdOwner = normalizeMailOwner(mailOwnerReturn);

      // Merge by CRID so the new owner cannot be duplicated.
      const ownerMap = new Map(
        owners.map((owner) => [String(owner.crid), owner])
      );

      if (createdOwner?.crid) {
        ownerMap.set(String(createdOwner.crid), {
          ...ownerMap.get(String(createdOwner.crid)),
          ...createdOwner,
        });
      }

      if (!cancelled) {
        setMailOwners(Array.from(ownerMap.values()));
      }
    } catch (err) {
      console.error(
        'Failed to load mail owners:',
        err.response?.data || err
      );
      toast.error('Unable to load mail owners.');
    } finally {
      if (!cancelled) {
        setIsLoadingMailOwners(false);
      }
    }
  };

  loadMailOwners();

  return () => {
    cancelled = true;
  };
}, [user?.company?._id, mailOwnerReturn]);


  function mapShape(shape) {
    if (!shape) return 'Letter';
    const s = String(shape).toUpperCase();
    if (s === 'LT') return 'Letter';
    if (s === 'CD' || s === 'CARD') return 'Card';
    if (s === 'FL') return 'Flat';
    return 'Letter';
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    toast.dismiss();

    if (name === 'startDate' && value && formData?.status !== 'ACTIVE') {
      const tomorrow = getTomorrow();
      if (value < tomorrow) {
        setFormData((prev) => ({ ...prev, startDate: '', endDate: '' }));
        toast.warning('Start date must be tomorrow or later.');
        return;
      }
    }

if (name === 'targetUrl') {
  const bare = (value || '').trim().replace(/^https?:\/\//i, '');

  setFormData((prev) => ({
    ...prev,
    targetUrl: bare ? `https://${bare}` : '',
  }));

  if (errors.targetUrl) {
    setErrors((prev) => ({ ...prev, targetUrl: undefined }));
  }

  return;
}


    setFormData((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === 'startDate' && value) {
        updated.endDate = addDays(value, 14);
      }
      return updated;
    });

    if (name === 'campaignType') {
      setTimeout(() => {
        if (formData.csvFile) {
          processCsv(formData.csvFile, value);
        }
      }, 0);
    }

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const processImage = async (file, type) => {
    if (!file) return;
    try {
      const { base64, width, height } = await resizeImageToBase64( file,
  type === 'rideAlong' ? 'rideAlong' : 'representative');
      const previewUrl = `data:image/jpeg;base64,${base64}`;
      const sizeBytes = Math.ceil((base64.length * 3) / 4);
      const sizeKB = sizeBytes / 1024;
      const sizeMB = sizeKB / 1024;

      const imageInfo = {
        width,
        height,
        sizeBytes,
        sizeKB,
        sizeMB,
        originalName: file.name,
        originalSize: file.size,
      };

      if (type === 'rideAlong') {
        setRideAlongPreview(previewUrl);
        setRideAlongInfo(imageInfo);
        setFormData((prev) => ({ ...prev, rideAlongImage: base64 }));
      } else {
  setRepPreview(previewUrl);
  setRepInfo(imageInfo);

  setFormData((prev) => ({
    ...prev,
    representativeImage: base64,
  }));

  setRemoveRepresentativeImage(false);
}
    } catch (err) {
      console.error(err);
      alert(err.message);
    }
  };


  const parseIMB = (imb) => {
  const value = String(imb || '')
    .trim()
    .replace(/^"|"$/g, '');

  if (!/^\d{31}$/.test(value)) {
    return {
      valid: false,
      error: `Invalid IMb. Expected 31 digits, received "${value}"`,
    };
  }

  const barcodeId = value.substring(0, 2);
  const serviceTypeId = value.substring(2, 5);

  // USPS MID format:
  // 0–8 = 6-digit MID followed by 9-digit serial
  // 9   = 9-digit MID followed by 6-digit serial
  const midLength = value[5] === '9' ? 9 : 6;

  const MID = value.substring(5, 5 + midLength);
  const serialNumber = value.substring(5 + midLength, 20);
  const routingCode = value.substring(20, 31);

  return {
    valid: true,
    barcodeId,
    serviceTypeId,
    MID,
    midLength,
    serialNumber,
    routingCode,
    originalIMB: value,
  };
};

  // const parseIMB = (imb) => {
  //   const value = String(imb || '').trim().replace(/^"|"$/g, '');
  //   if (!/^\d{31}$/.test(value)) {
  //     return { valid: false, error: `Invalid IMb. Expected 31 digits, received "${value}"` };
  //   }
  //   return {
  //     valid: true,
  //     barcodeId: value.substring(0, 2),
  //     serviceTypeId: value.substring(2, 5),
  //     MID: value.substring(5, 14),
  //     serialNumber: value.substring(14, 20),
  //     routingCode: value.substring(20, 31),
  //     originalIMB: value,
  //   };
  // };

  const parseCSVText = (text) => {
    const rows = [];
    let row = [];
    let field = '';
    let insideQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const next = text[i + 1];

      if (char === '"' && insideQuotes && next === '"') {
        field += '"';
        i++;
        continue;
      }
      if (char === '"') {
        insideQuotes = !insideQuotes;
        continue;
      }
      if (char === ',' && !insideQuotes) {
        row.push(field);
        field = '';
        continue;
      }
      if ((char === '\n' || char === '\r') && !insideQuotes) {
        if (char === '\r' && next === '\n') i++;
        row.push(field);
        field = '';
        if (row.some((v) => v.trim() !== '')) rows.push(row);
        row = [];
        continue;
      }
      field += char;
    }

    if (field !== '' || row.length > 0) {
      row.push(field);
      if (row.some((v) => v.trim() !== '')) rows.push(row);
    }
    return rows;
  };

const processCsv = async (file, forcedType = null, forceAuto = false) => {
  if (!file) return;

  toast.dismiss();

  const isCsv =
    file.type === 'text/csv' ||
    file.name.toLowerCase().endsWith('.csv');

  if (!isCsv) {
    alert('Please upload a CSV file.');
    return;
  }

  try {
    const text = await file.text();
    const rows = parseCSVText(text);

    if (rows.length < 2) {
      alert('The CSV does not contain any mailpieces.');
      return;
    }

    const headers = rows[0].map((h) =>
      String(h).trim().toLowerCase()
    );

    const imbIndex = headers.findIndex(
      (h) =>
        h === 'imb' ||
        h === 'imbbarcode' ||
        h === 'intelligentmailbarcode' ||
        h === 'intelligent_mail_barcode'
    );

    if (imbIndex === -1) {
      toast.error(
        <div>
          Could not find an "imb" column in the CSV.
          <br />
          Please upload one MID per campaign.
        </div>,
        {
          style: { width: '500px', maxWidth: 'unset' },
          autoClose: false,
          closeButton: true,
        }
      );
      return;
    }

    const mailpieces = [];
    const invalidRows = [];

    rows.slice(1).forEach((row, index) => {
      const csvRowNumber = index + 2;
      const imb = String(row[imbIndex] || '').trim();

      if (!imb) {
        invalidRows.push({
          row: csvRowNumber,
          error: 'IMb is empty',
        });
        return;
      }

      const parsed = parseIMB(imb);

      if (!parsed.valid) {
        invalidRows.push({
          row: csvRowNumber,
          imb,
          error: parsed.error,
        });
        return;
      }

      mailpieces.push({
        csvRow: csvRowNumber,
        ...parsed,
      });
    });

    if (mailpieces.length === 0) {
      toast.warning(
        'No valid 31-digit IMbs were found in the uploaded file.'
      );
      return;
    }

    // --------------------------------------------------
    // Validate MID consistency
    // --------------------------------------------------

    const uniqueMIDs = [
      ...new Set(mailpieces.map((m) => m.MID)),
    ];

    if (uniqueMIDs.length > 1) {
      toast.error(
        <div>
          Multiple MIDs were found in this mail list:
          <br />
          {uniqueMIDs.join(', ')}
          <br />
          Please upload one MID per campaign.
        </div>,
        {
          style: { width: '500px', maxWidth: 'unset' },
          autoClose: false,
          closeButton: true,
        }
      );
      return;
    }

    const MID = uniqueMIDs[0];
    const midLength = mailpieces[0].midLength;

    // --------------------------------------------------
    // Analyze serial numbers
    // --------------------------------------------------

    const serialNumbers = mailpieces
      .map((m) => m.serialNumber)
      .sort((a, b) => Number(a) - Number(b));

    const uniqueSerialNumbers = [
      ...new Set(serialNumbers),
    ];

    const duplicateSerials = serialNumbers.filter(
      (s, i) => serialNumbers.indexOf(s) !== i
    );

    const uniqueDuplicateSerials = [
      ...new Set(duplicateSerials),
    ];

    // Find the largest uninterrupted consecutive run.
    let largestSequentialRun = 1;
    let currentSequentialRun = 1;

    for (let i = 1; i < uniqueSerialNumbers.length; i++) {
      const previous = Number(uniqueSerialNumbers[i - 1]);
      const current = Number(uniqueSerialNumbers[i]);

      if (current === previous + 1) {
        currentSequentialRun++;
      } else {
        largestSequentialRun = Math.max(
          largestSequentialRun,
          currentSequentialRun
        );

        currentSequentialRun = 1;
      }
    }

    largestSequentialRun = Math.max(
      largestSequentialRun,
      currentSequentialRun
    );

    const sequentialPercentage =
      (largestSequentialRun / uniqueSerialNumbers.length) * 100;

    // --------------------------------------------------
    // Determine campaign type
    // --------------------------------------------------

const isAuto =
  forceAuto ||
  (!forcedType && (formData.entryMode || 'auto') === 'auto');

    const campaignType = forcedType
      ? forcedType
      : isAuto
        ? sequentialPercentage >= 90
          ? 'A03'
          : 'A03'
        : formData.campaignType;

    const isA01 = campaignType === 'A01';
    const isA03 = campaignType === 'A03';

    // --------------------------------------------------
    // Determine serial range
    // --------------------------------------------------

    let startSerial = '';
    let endSerial = '';
    let hasSerialGaps = false;

    if (isA03) {
      // Use the lowest and highest serials from the
      // entire file, not just the largest consecutive run.
      startSerial = uniqueSerialNumbers[0];
      endSerial =
        uniqueSerialNumbers[uniqueSerialNumbers.length - 1];

      hasSerialGaps =
        largestSequentialRun !== uniqueSerialNumbers.length;
    }

    // A03 cannot use duplicate serial numbers.
    if (isA03 && uniqueDuplicateSerials.length > 0) {
      toast.warning(
        `CSV cannot contain duplicate serial numbers: ${
          uniqueDuplicateSerials.join(', ')
        }. The CSV list has been cleared.`,
        { autoClose: false }
      );

      resetCsvList();
      return;
    }

    // --------------------------------------------------
    // Save results
    // --------------------------------------------------

    setCsvResults({
      fileName: file.name,
      totalRows: rows.length - 1,
      validMailpieces: mailpieces.length,
      invalidMailpieces: invalidRows.length,

      MID,
      midLength,

      campaignType,

      startSerial: isA03 ? startSerial : '',
      endSerial: isA03 ? endSerial : '',

      serialCount: uniqueSerialNumbers.length,
      largestSequentialRun,
      sequentialPercentage: Number(
        sequentialPercentage.toFixed(2)
      ),

      hasSerialGaps,
      duplicateSerials: uniqueDuplicateSerials,

      mailpieces,
      invalidRows,
    });

    setFormData((prev) => ({
      ...prev,
      mid: MID,
      serialStart: isA03 ? startSerial : '',
      serialEnd: isA03 ? endSerial : '',
      csvFile: file,
      campaignType,
    }));

    setCsvFileName(file.name);

    if (isAuto) {
    
    //   toast.success(
    //     `CSV analyzed: ${midLength}-digit MID detected. ${
    //       sequentialPercentage.toFixed(2)
    //     }% sequential. Campaign selected: ${campaignType}.`
    //   );
     }
  } catch (err) {
    console.error('CSV processing error:', err);
    toast.error(err.message || 'Unable to process the CSV file.');
  }
};


  // ── Manual IMB helpers ──────────────────────────────────────────
  const openManualModal = () => {
    setManualText('');
    setManualImbs([]);
    setManualError('');
    setShowManualModal(true);
  };

  const closeManualModal = () => {
    setShowManualModal(false);
    setManualText('');
    setManualImbs([]);
    setManualError('');
  };

  const processManualText = () => {
    setManualValidated(false);
setManualImbs([]);
setManualError('');
    setManualError('');
    const raw = manualText
      .split(/[\n,\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (raw.length === 0) {
      setManualError('Please enter at least one IMB.');
      return;
    }

    const parsed = [];
    const errors = [];
    const seen = new Set();

    raw.forEach((val, idx) => {
      const result = parseIMB(val);
      if (!result.valid) {
        errors.push(`Line ${idx + 1}: ${result.error}`);
        return;
      }
      if (seen.has(result.originalIMB)) {
        errors.push(`Line ${idx + 1}: Duplicate IMB ${result.originalIMB}`);
        return;
      }
      seen.add(result.originalIMB);
      parsed.push(result);
    });

    if (errors.length) {
      setManualError(
        errors.slice(0, 5).join('\n') +
          (errors.length > 5 ? `\n… and ${errors.length - 5} more` : '')
      );
      return;
    }

    const uniqueMIDs = [...new Set(parsed.map((p) => p.MID))];
    if (uniqueMIDs.length > 1) {
      setManualError(
        `Multiple MIDs found: ${uniqueMIDs.join(', ')}\nPlease use only one MID per campaign.`
      );
      return;
    }

    setManualImbs(parsed);
    setManualValidated(true);
  };

  const applyManualImbs = async () => {
    if (manualImbs.length === 0) {
      setManualError('No valid IMBs to apply.');
      return;
    }

    const newMID = manualImbs[0].MID;

    // Check if we already have an A01 list → add to it
    const hasExisting =
      formData.campaignType === 'A01' &&
      csvResults?.mailpieces &&
      csvResults?.mailpieces.length > 0;

    let finalMailpieces = [];
    let finalMID = newMID;
    let addedCount = 0;
    let skippedDuplicates = 0;

    if (hasExisting) {
      // Must be the same MID
      if (csvResults?.MID !== newMID) {
        setManualError(
          `Existing list uses MID ${csvResults?.MID}.\nThe IMBs you entered use MID ${newMID}.\nPlease use the same MID.`
        );
        return;
      }

      const existingSet = new Set(csvResults?.mailpieces.map((m) => m.originalIMB));
      finalMailpieces = [...csvResults?.mailpieces];

      manualImbs.forEach((m) => {
        if (existingSet.has(m.originalIMB)) {
          skippedDuplicates++;
        } else {
          finalMailpieces.push({ csvRow: null, ...m });
          existingSet.add(m.originalIMB);
          addedCount++;
        }
      });

      if (addedCount === 0) {
        setManualError(
          skippedDuplicates > 0
            ? `All ${skippedDuplicates} IMB(s) already exist in the current list.`
            : 'No new IMBs to add.'
        );
        return;
      }
    } else {
      // Brand new list
      finalMailpieces = manualImbs.map((m) => ({ csvRow: null, ...m }));
      addedCount = finalMailpieces.length;
    }

    const serialNumbers = finalMailpieces
      .map((m) => m.serialNumber)
      .sort((a, b) => Number(a) - Number(b));

    let hasSerialGaps = false;
    for (let i = 1; i < serialNumbers.length; i++) {
      if (Number(serialNumbers[i]) !== Number(serialNumbers[i - 1]) + 1) {
        hasSerialGaps = true;
        break;
      }
    }

    // Sequential confirmation only for brand-new lists
    // if (!hasExisting && !hasSerialGaps && serialNumbers.length > 1) {
    //   const confirmed = await confirm({
    //     title: 'Sequential barcodes detected',
    //     message:
    //       `The serial numbers appear sequential:\n\n` +
    //       `${serialNumbers[0]} → ${serialNumbers[serialNumbers.length - 1]} (${serialNumbers.length} pieces)\n\n` +
    //       `Non-sequential (A01) campaigns are intended for individual barcodes.\n` +
    //       `Do you still want to use A01 with this list?`,
    //   });
    //   if (!confirmed) return;
    // }

const baseFileName = (csvResults?.fileName || 'campaign.csv')
  .replace(/\.csv$/i, '')
  .replace(/\s*-\s*Updated$/i, '');

const newFileName = hasExisting
  ? `${baseFileName} - Updated.csv`
  : 'Manual Entry.csv';

    setCsvResults({
      fileName: newFileName,
      totalRows: finalMailpieces.length,
      validMailpieces: finalMailpieces?.length,
      invalidMailpieces: 0,
      MID: finalMID,
      campaignType: 'A01',
      startSerial: '',
      endSerial: '',
      serialCount: serialNumbers.length,
      hasSerialGaps,
      duplicateSerials: [],
      mailpieces: finalMailpieces,
      invalidRows: [],
    });

    setFormData((prev) => ({
      ...prev,
      mid: finalMID,
      serialStart: '',
      serialEnd: '',
      campaignType: 'A01',
        csvFile: buildImbCsvFile(finalMailpieces, newFileName),
    }));

    setCsvFileName(newFileName);

    if (hasExisting) {
      toast.success(
        `Added ${addedCount} IMB${addedCount !== 1 ? 's' : ''}${
          skippedDuplicates > 0
            ? ` (${skippedDuplicates} duplicate${skippedDuplicates !== 1 ? 's' : ''} skipped)`
            : ''
        }`
      );
    }

    closeManualModal();
  };

  const removeManualImb = (imb) => {
    setManualImbs((prev) => prev.filter((m) => m.originalIMB !== imb));
  };

  const handleImageChange = async (e, type) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await processImage(file, type);
  };

  const handleCsvChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await processCsv(file);
  };

  const handleDragOver = (e, type) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver((prev) => ({ ...prev, [type]: true }));
  };

  const handleDragLeave = (e, type) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver((prev) => ({ ...prev, [type]: false }));
  };

  const handleDrop = async (e, type) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver((prev) => ({ ...prev, [type]: false }));
    const file = e.dataTransfer.files?.[0];
    if (type === 'csv') {
      await processCsv(file);
    } else {
      await processImage(file, type);
    }
  };

  const removeImage = (type) => {
    if (type === 'rideAlong') {
      setRideAlongPreview(null);
      setRideAlongInfo(null);
      setFormData((prev) => ({ ...prev, rideAlongImage: "" }));
      if (rideAlongInputRef.current) rideAlongInputRef.current.value = '';
    } else if (type === 'representative') {
  setRepPreview(null);
  setRepInfo(null);

  setFormData((prev) => ({
    ...prev,
    representativeImage: "",
  }));

  // Only flag removal when editing an existing campaign.
  if (isEdit) {
    setRemoveRepresentativeImage(true);
  }

  if (repInputRef.current) repInputRef.current.value = '';
} else if (type === 'csv') {
      setCsvFileName(null);
      setCsvResults(null);
        setSavedRecordCount(0);
      setFormData((prev) => ({
        ...prev,
        csvFile: null,
        mid: '',
        serialStart: '',
        serialEnd: '',
      }));
      if (csvInputRef.current) csvInputRef.current.value = '';
    }
  };

const determineUspsShape = (length, height) => {
  const l = Number(length);
  const h = Number(height);

  if (!l || !h || l <= 0 || h <= 0) {
    return null;
  }

  const longSide = Math.max(l, h);
  const shortSide = Math.min(l, h);
  const aspectRatio = longSide / shortSide;

  // USPS postcard size range
  if (
    longSide >= 5 &&
    longSide <= 6 &&
    shortSide >= 3.5 &&
    shortSide <= 4.25
  ) {
    return 'Card';
  }

  // USPS letter size range
  if (
    longSide >= 5 &&
    longSide <= 11.5 &&
    shortSide >= 3.5 &&
    shortSide <= 6.125 &&
    aspectRatio >= 1.3 &&
    aspectRatio <= 2.5
  ) {
    return 'Letter';
  }

  // USPS flat size range
  if (
    longSide >= 11.5 &&
    longSide <= 15 &&
    shortSide >= 6.125 &&
    shortSide <= 12 &&
    aspectRatio >= 1.3 &&
    aspectRatio <= 2.5
  ) {
    return 'Flat';
  }

  return 'Review';
};


const validate = () => {
  const newErrors = {};

  if (!formData.campaignTitle?.trim()) {
    newErrors.campaignTitle = 'Campaign title is required';
  }



  if (!formData.mid?.trim()) {
    newErrors.mid = 'Mailer ID (MID) is required';
  }

  if (
    !['A01', 'A02', 'A03'].includes(formData.campaignType)
  ) {
    newErrors.campaignType = 'Please select a valid campaign type';
  }
const selectedShape = getMailpieceShape();

if (!formData.mailpieceSize) {
  newErrors.mailpieceSize = 'Please select a mailpiece size';
} else if (!selectedShape || selectedShape === 'Review') {
  newErrors.mailpieceSize = 'Please enter a valid USPS mailpiece size';
}
  // Active campaigns do not require start-date validation.
  if (formData?.status !== 'ACTIVE' && !formData.startDate) {
    newErrors.startDate = 'Start date is required';
  }

  if (!formData.endDate) {
    newErrors.endDate = 'End date is required';
  }

  if (
    formData?.status !== 'ACTIVE' &&
    formData.startDate &&
    formData.startDate < getTomorrow()
  ) {
    newErrors.startDate = 'Start date must be tomorrow or later';
  }

  if (!formData.targetUrl?.trim()) {
    newErrors.targetUrl = 'Target URL is required';
  } else if (!/^https:\/\/.+/i.test(formData.targetUrl.trim())) {
    newErrors.targetUrl = 'URL must start with https://';
  }

  if (!formData.brandDisplayName) {
    newErrors.brandDisplayName = 'Please Enter A Brand Name';
  }

  if (
    formData.mailpieceShape === 'Flat' &&
    !formData.representativeImage
  ) {
    newErrors.representativeImage =
      'Representative image is required for flats';
  }

  if (!formData.rideAlongImage) {
    newErrors.rideAlongImage = 'Ride-Along image is required';
  }

  if (
    formData.campaignType === 'A03' &&
    !formData.csvFile &&
    (!formData.serialStart || !formData.serialEnd)
  ) {
    if (!formData.serialStart) {
      newErrors.serialStart = 'Serial start is required for A03 campaigns';
    }

    if (!formData.serialEnd) {
      newErrors.serialEnd = 'Serial end is required for A03 campaigns';
    }
  }

  setErrors(newErrors);

  return Object.keys(newErrors).length === 0;
};



const handleSubmit = async (e) => {
  e.preventDefault();

  setUspsErrors([]);

  const isValid = validate();

  if (!isValid) {
    setShowValidationSummary(true);
    toast.dismiss();

    setTimeout(() => {
      document.getElementById('validation-summary')?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 100);

    return;
  }

  setShowValidationSummary(false);

    const shape = getMailpieceShape();

  if (!shape || shape === 'Review') {
    toast.error('Please enter a valid USPS mailpiece size.');
    return;
  }

  const mailpieceShape =
    shape === 'Letter' ? 'LT' :
    shape === 'Card' ? 'CD' :
    shape === 'Flat' ? 'FL' : null;

  const isA01 = formData.campaignType === 'A01';
  const isA03 = formData.campaignType === 'A03';

  // Keep the CSV file separate from the USPS payload.
 const {
  csvFile,
  rideAlongImage,
  representativeImage,
  mailpieceSize,
  customLength,
  customHeight,
  ...campaignFields
} = formData;

  // A01 campaigns use IMBs rather than an A03 serial range.
  const barcodes =
    isA01 && csvResults?.mailpieces
      ? csvResults?.mailpieces
          .map((m) => m.originalIMB)
          .filter(Boolean)
      : undefined;

  // ---------------------------------------------
  // 1. Build the USPS payload
  // ---------------------------------------------
  const payload = {
    ...campaignFields,

     ...(isEdit
    ? {
        campaignID: id,
        originalCampaignType,
      }
    : {}),

    MID: formData.mid,

    // Serial ranges apply only to A03.
    startSerial: isA03
      ? formData.serialStart || ''
      : undefined,

    endSerial: isA03
      ? formData.serialEnd || ''
      : undefined,

    IMBs: barcodes,

    submitterName: 'Lightning Presort Services',

    mailOwnerCRID: '',
    mailOwnerName:'',
    brandDisplayName: formData.brandDisplayName || '',
customer:user.company?._id,
    // Keep the image fields USPS needs.
rideAlong:
  rideAlongImage === null
    ? null
    : rideAlongImage,

...(representativeImage && {
  replacementImage: representativeImage,
}),
    mailpieceSize: formData.mailpieceSize,

  // USPS-compatible value
  mailpieceShape: getMailpieceShape() === 'Letter'
    ? 'LT'
    : getMailpieceShape() === 'Card'
      ? 'CD'
      : 'FL',

  // Keep custom dimensions if applicable
  customLength: formData.customLength,
  customHeight: formData.customHeight,
            ...(removeRepresentativeImage && {
  removeRepresentativeImage: true,
}),
  };

  // Remove undefined values.
  Object.keys(payload).forEach((key) => {
    if (payload[key] === undefined) {
      delete payload[key];
    }
  });

 setIsSubmitting(true);
console.log(payload)
  try {
    console.log('Campaign form data:', formData);
    console.log('USPS submission payload:', payload);

         // ---------------------------------------------
          // 2. Submit to USPS first
          // ---------------------------------------------
    const uspsResponse = isEdit
      ? await axios.put(
          `${heroku}/usps/edit-campaign`,
          payload
        )
      : await axios.post(
          `${heroku}/usps/campaign`,
          payload
        );

    console.log(
      'USPS campaign response:',
      uspsResponse.data
    );

    // ---------------------------------------------
    // 3. USPS succeeded. Prepare MongoDB payload.
    // ---------------------------------------------
// Upload original CSV after USPS and MongoDB save successfully
let csvUploadFailed = false;

if (csvFile) {
  const campaignID =
    uspsResponse.data?.campaign?.campaignID ||
    uspsResponse.data?.usps?.campaignID ||
    uspsResponse.data?.campaignID ||
    id;

  const recordCount =
    csvResults?.validMailpieces ??
    csvResults?.mailpieces?.length ??
    0;

  if (!campaignID) {
    csvUploadFailed = true;
    console.error("Could not determine campaign ID for CSV upload.");
  } else {
    const csvFormData = new FormData();

    csvFormData.append("csvFile", csvFile);
    csvFormData.append("campaignID", campaignID);
    csvFormData.append("customer", user.company?._id);
    csvFormData.append("recordCount", String(recordCount));

    console.log("CSV upload FormData:");

for (const [key, value] of csvFormData.entries()) {
  console.log(
    key,
    value instanceof File
      ? {
          name: value.name,
          size: value.size,
          type: value.type,
        }
      : value
  );
}

    try {
      await api.post(`campaigns/upload-csv`,csvFormData);
      // await axios.post(
      //   `http://localhost:5009/campaigns/upload-csv`,
      //   csvFormData
      // );

      console.log("Campaign CSV uploaded successfully.");

    } catch (uploadError) {
      csvUploadFailed = true;
      console.error("CSV upload failed:", uploadError);
    }
  }
}


 await refetchCampaigns({ silent: true });

if (csvUploadFailed) {
  toast.warning(
    "Campaign saved successfully, but the CSV upload failed. You will need to retry the CSV upload."
  );
} else {
  toast.success(
    isEdit
      ? "Campaign updated successfully."
      : "Campaign created successfully."
  );
}

navigate("/informed");


    
} catch (error) {
  console.error('Campaign submission failed:', error);

  const responseData = error.response?.data;

  console.error(
    'USPS response:',
    JSON.stringify(responseData, null, 2)
  );

  // USPS errors can be nested in different response structures.
  let apiErrors =
    responseData?.errors ||
    responseData?.details?.error?.errors ||
    responseData?.error?.errors ||
    responseData?.data?.errors ||
    responseData?.details?.errors ||
    responseData?.validationErrors ||
    responseData?.data?.validationErrors ||
    responseData?.data?.data?.errors ||
    [];

  // Handle a response where errors is a single object.
  if (apiErrors && !Array.isArray(apiErrors)) {
    apiErrors = [apiErrors];
  }

  if (Array.isArray(apiErrors) && apiErrors.length > 0) {
    setUspsErrors(
      apiErrors.map((item) => ({
        title:
          item?.title ||
          item?.code ||
          item?.error ||
          'USPS Validation Error',

        detail:
          item?.detail ||
          item?.message ||
          item?.description ||
          'The USPS API rejected this field.',
      }))
    );
  } else {
    // Fall back to the backend error if USPS supplied no error array.
    setUspsErrors([
      {
        title:
          responseData?.error ||
          responseData?.message ||
          'Campaign Submission Failed',

        detail:
          responseData?.details?.error?.message ||
          responseData?.details?.message ||
          responseData?.details ||
          responseData?.message ||
          error.message ||
          'An unexpected error occurred while submitting the campaign.',
      },
    ]);
  }

  setShowValidationSummary(true);

  toast.error(
    'Campaign submission failed. Review the errors below.'
  );

  setTimeout(() => {
    document.getElementById('validation-summary')?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
  }, 100);
}finally {
    setIsSubmitting(false);
  }
};

  const getTomorrow = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const addDays = (dateStr, days) => {
    if (!dateStr) return '';
    const d = new Date(dateStr + 'T00:00:00');
    d.setDate(d.getDate() + days);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };


    if (isLoadingCampaign) {
    return (
      <div className="dashboard">
        <div className="flex flex-col items-center justify-center py-24 text-slate-500">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-slate-800 mb-4" />
          <p className="text-lg font-medium">Loading campaign…</p>
        </div>
      </div>
    );
  }


  const getMailpieceShape = () => {
  if (formData.mailpieceSize === 'CUSTOM') {
    return determineUspsShape(
      formData.customLength,
      formData.customHeight
    );
  }

  if (formData.mailpieceSize?.startsWith('CARD_')) {
    return 'Card';
  }

  if (formData.mailpieceSize?.startsWith('LETTER_')) {
    return 'Letter';
  }

  if (formData.mailpieceSize?.startsWith('FLAT_')) {
    return 'Flat';
  }

  return null;
};


console.log(formData)

  return (
    <div className="dashboard">
       {isSubmitting && (
      <div
        className="submission-overlay"
        role="status"
        aria-live="assertive"
      >
        <div className="submission-overlay-card">
          <div className="submission-spinner" />

          <h2>
            {isEdit ? 'Updating Campaign' : 'Submitting Campaign'}
          </h2>

          <p>
            Your campaign is being submitted to USPS.
            Please wait and do not refresh or close this page.
          </p>

          <div className="submission-progress">
            <div />
          </div>

          <p className="submission-status">
            <span className="submission-status-dot" />
            Processing your request…
          </p>
        </div>
      </div>
    )}

{formData?.status === "ACTIVE" && (
  <div className="campaign-locked-notice">
    <strong>Campaign is Active</strong>
  <p>
  This campaign is currently Active. No changes may be made at this time.
  <br />
  If you need to cancel this campaign, you may do so from the{' '}
  <span
    className="hand underline"
    role="button"
    tabIndex={0}
    onClick={() => navigate('/informed')}
    onKeyDown={(e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        navigate('/informed');
      }
    }}
  >
    Campaign Dashboard
  </span>
  {' '}or by clicking{' '}
 <span
  className="hand underline"
  role="button"
  tabIndex={0}
  onClick={handleCurrentCampaignAction}
  onKeyDown={(e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleCurrentCampaignAction();
    }
  }}
>
  HERE
</span>
  .
</p>
  </div>
)}
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1>{isEdit ? 'Edit Campaign' : 'New Informed Delivery Campaign'}</h1>
          <p>Fill in the required campaign details and upload your images.</p>
        </div>
        <button
          type="button"
          className="btn-primary"
          onClick={() => navigate('/informed')}
        >
          ← Back to Campaigns
        </button>
      </div>

     <form onSubmit={handleSubmit} className="space-y-6">
      
 {showValidationSummary && (
  <ValidationSummary
    errors={errors}
    apiErrors={uspsErrors}
    apiErrorsTitle="USPS Validation Errors"
    apiErrorsSubtitle="USPS could not accept this campaign. Review the messages below."
    title="Please review your campaign"
    message="Your campaign hasn't been submitted yet. Please correct the following items."
    fieldLabels={FIELD_LABELS}
    fieldTargets={FIELD_TARGETS}
    fallbackTargetId="campaign-images"
    onDismiss={() => setShowValidationSummary(false)}
  />
)}


        {/* ── Campaign Description ─────────────────────────── */}
        <section className="card">
          <div className="card-header">
            <h2>Campaign Description</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
            <div className="form-group col-span-2 " >
<div className="flex flex-wrap items-center justify-between gap-3  ">
  <label className="mb-[-2]font-semibold text-gray-700">
    Display Brand Name
    <span className="required"> *</span>
  </label>

 
</div>

    <input
                style={{ textTransform: 'capitalize' }}
                type="text"
                name="brandDisplayName"
                value={formData.brandDisplayName}
                onChange={handleChange}
                maxLength={40}
                placeholder="Brand Display Name"
              />




  {errors.mailOwnerCRID && (
    <p className="field-error">{errors.mailOwnerCRID}</p>
  )}
</div>
            <div className="form-group">
              <label>
                Campaign Title <span className="required">*</span>
              </label>
              <input
                style={{ textTransform: 'capitalize' }}
                type="text"
                name="campaignTitle"
                value={formData.campaignTitle}
                onChange={handleChange}
                maxLength={40}
                placeholder="Internal title"
              />
              {errors.campaignTitle && (
                <p className="field-error">{errors.campaignTitle}</p>
              )}
            </div>
                  <div className="form-group">
                    {
                      formData.campaignCode  && <>
                    
              <label>
                Campaign Code <span className="required">*</span>
              </label>
              <input
                style={{ textTransform: 'capitalize' }}
                type="text"
                name="campaignCode"
                value={formData.campaignCode}
                onChange={handleChange}
                maxLength={40}
                placeholder="e.g. BRAND-20260928-1"
              />
              {errors.campaignCode && (
                <p className="field-error">{errors.campaignCode}</p>
              )}
              </>}
            </div>
</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-5">

<div className="form-group">
  <label htmlFor="mailpieceSize">
    Mailpiece Size <span className="required">*</span>
  </label>

  <select
    name="mailpieceSize"
    id="mailpieceSize"
    value={formData.mailpieceSize || ''}
    onChange={handleChange}
  >
    <option value="">Select Mailpiece Size</option>

    <optgroup label="Cards / Postcards">
      <option value="CARD_4X6">4 × 6 – Standard Postcard</option>
      <option value="CARD_5X7">5 × 7 – Oversized Postcard</option>
      <option value="CARD_6X9">6 × 9 – Large Postcard</option>
    </optgroup>

    <optgroup label="Letters">
      <option value="LETTER_10">#10 Envelope – 9.5 × 4.125</option>
      <option value="LETTER_6X9">6 × 9 – Standard Envelope</option>
      <option value="LETTER_6X11">6 × 11 – Large Letter</option>
    </optgroup>

    <optgroup label="Flats">
      <option value="FLAT_9X12">9 × 12 – Large Envelope</option>
      <option value="FLAT_10X13">10 × 13 – Catalog / Large Flat</option>
    </optgroup>

    <option value="CUSTOM">Custom Size</option>
  </select>
{formData.mailpieceSize === 'CUSTOM' && (
  <div className="custom-mailpiece-size">
    <div className="custom-size-fields">

      <div className="form-group">
        <label htmlFor="customHeight">
          Height (inches)
        </label>

        <input
          type="number"
          name="customHeight"
          id="customHeight"
          min="0"
          step="0.001"
          value={formData.customHeight || ''}
          onChange={handleChange}
          placeholder="Enter height"
        />
      </div>

      <div className="form-group">
        <label htmlFor="customLength">
          Length (inches)
        </label>

        <input
          type="number"
          name="customLength"
          id="customLength"
          min="0"
          step="0.001"
          value={formData.customLength || ''}
          onChange={handleChange}
          placeholder="Enter length"
        />
      </div>

      <div className="usps-shape-result">
        <label>&nbsp;</label>

        {(() => {
          const shape = determineUspsShape(
            formData.customLength,
            formData.customHeight
          );

          return (
            <div className="shape-value">
              {shape === 'Letter' && 'Letter'}
              {shape === 'Card' && 'Card'}
              {shape === 'Flat' && 'Flat'}
              {shape === 'Review' && 'N/A'}
              {!shape && 'Enter dimensions'}
            </div>
          );
        })()}
      </div>

    </div>
  </div>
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
                disabled={formData?.status === 'ACTIVE'}
              />

              {errors.startDate && (
                <p className="field-error">
                  {errors.startDate}
                </p>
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
                <p className="field-error">
                  {errors.endDate}
                </p>
              )}
            </div>

          </div>
  
          <div className="form-group mt-5" >
            <label>
              Target URL <span className="required">*</span>
            </label>
          <div style={{ display: 'flex', alignItems: 'stretch' }}>
  <span
    style={{
      display: 'flex',
      alignItems: 'center',
      padding: '0 10px',
      background: '#f1f5f9',
      border: '1px solid #cbd5e1',
      borderRight: 'none',
      borderRadius: '6px 0 0 6px',
      color: '#64748b',
      fontSize: '.9rem',
      whiteSpace: 'nowrap',
    }}
  >
    https://
  </span>
  <input
    type="text"
    inputMode="url"
    name="targetUrl"
  value={(formData.targetUrl || '').replace(/^https:\/\//i, '')}
    onChange={handleChange}
    placeholder="www.example.com/landing-page"
   className="rounded-r-md flex-1 min-w-0 max-w-[90vw] md:max-w-[40vw]"
  />
</div>
            {errors.targetUrl && <p className="field-error">{errors.targetUrl}</p>}
            <p className="help-text mt-1" style={{ fontSize: '.9rem' }}>
  Must lead to a page related to the mailpiece. Test link{' '}
  <a
    style={{ fontWeight: 'bold', textDecoration: 'underline', color: '#1a4f9c' }}
    href={formData?.targetUrl || 'about:blank'}
    target="_blank"
    rel="noopener noreferrer"
  >
    HERE
  </a>{' '}
  or click ridealong image in phone preview.
</p>
            
          </div>
       
        </section>

        {/* ── Campaign Images ──────────────────────────────── */}
      <section id="campaign-images" className="card" >
  <div className="card-header" style={{marginBottom:'-10px'}}>
    <h2>Campaign Images</h2>
  </div>

         <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
  <div className="grid grid-cols-1 gap-4 content-start">
            {/* Representative */}
            <div className="mt-6">
              <label>Representative Image</label>
              <p className="help-text">Max 780×500 • JPEG • Under 200KB • Optional for letters/cards, required for flats</p>
 <div className="flex gap-3 items-start">
              <div style={{flex:'1'}}
                onClick={() => repInputRef.current?.click()}
                onDragOver={(e) => handleDragOver(e, 'representative')}
                onDragLeave={(e) => handleDragLeave(e, 'representative')}
                onDrop={(e) => handleDrop(e, 'representative')}
                className={`dropzone ${dragOver.representative ? 'dropzone-active' : ''}`}
              >
                <input
                  ref={repInputRef}
                  type="file"
                  accept="image/jpeg,image/jpg,image/png"
                  className="hidden"
                  onChange={(e) => handleImageChange(e, 'representative')}
                />
                <svg className="dropzone-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p className="dropzone-text">
                  {dragOver.representative ? 'Drop image here' : 'Drag & drop or click'}
                </p>
              </div>

              {repPreview && (
                <div className="preview-row" style={{flex:'1'}}>
                  <div className="preview-image-wrap">
                    <img src={repPreview} alt="Representative preview" />
                    <button type="button" onClick={() => removeImage('representative')} className="remove-btn">×</button>
                  </div>
                  {repInfo && (
                    <div className="image-info">
                      <div className="image-info-title">Image Info</div>
                      <div>{repInfo.width} × {repInfo.height}px</div>
                      <div>
                        {repInfo.sizeKB < 1024
                          ? `${repInfo.sizeKB.toFixed(1)} KB`
                          : `${repInfo.sizeMB.toFixed(2)} MB`}
                      </div>
                      <div className="truncate">{repInfo.originalName}</div>
                    </div>
                  )}
                </div>
              )}
            </div>
</div>


                       <div>
              <label>
                Ride-Along Image <span className="required">*</span>
              </label>
              <p className="help-text">Required • Max 300×200 • JPEG • Under 200KB.</p>
 <div className="flex gap-3 content-start items-start">
              <div style={{flex:'1'}}
                onClick={() => rideAlongInputRef.current?.click()}
                onDragOver={(e) => handleDragOver(e, 'rideAlong')}
                onDragLeave={(e) => handleDragLeave(e, 'rideAlong')}
                onDrop={(e) => handleDrop(e, 'rideAlong')}
                className={`dropzone ${dragOver.rideAlong ? 'dropzone-active' : ''}`}
              >
                <input
                  ref={rideAlongInputRef}
                  type="file"
                  accept="image/jpeg,image/jpg,image/png"
                  className="hidden"
                  onChange={(e) => handleImageChange(e, 'rideAlong')}
                />
                <svg className="dropzone-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p className="dropzone-text">
                  {dragOver.rideAlong ? 'Drop image here' : 'Drag & drop or click'}
                </p>
              </div>

              {rideAlongPreview && (
                <div className="preview-row" style={{flex:'1'}}>
                  <div className="preview-image-wrap">
                    <img src={rideAlongPreview} alt="Ride-Along preview" />
                    <button type="button" onClick={() => removeImage('rideAlong')} className="remove-btn">×</button>
                  </div>
                  {rideAlongInfo && (
                    <div className="image-info">
                      <div className="image-info-title">Image Info</div>
                      <div>{rideAlongInfo.width} × {rideAlongInfo.height}px</div>
                      <div>
                        {rideAlongInfo.sizeKB < 1024
                          ? `${rideAlongInfo.sizeKB.toFixed(1)} KB`
                          : `${rideAlongInfo.sizeMB.toFixed(2)} MB`}
                      </div>
                      <div className="truncate">{rideAlongInfo.originalName}</div>
                    </div>
                  )}
                </div>
              )}
              </div>


              {errors.rideAlongImage && (
                <p className="field-error">{errors.rideAlongImage}</p>
              )}
              {errors.representativeImage && <p className="field-error">{errors.representativeImage}</p>}
            </div>

  
          </div>
  <div className="lg:sticky lg:top-4 self-start">
    <InformedDeliveryPhonePreview
      brandDisplayName={formData.brandDisplayName}
      rideAlongPreview={rideAlongPreview}
      repPreview={repPreview}
      mailpieceShape={formData.mailpieceShape}
      targetUrl={formData.targetUrl}
    />
  </div>
          </div>
        </section>

        {/* ── Mailer ID & Serial Range ─────────────────────── */}
    


<section className="card" >
  <div className="card-header">
    <h2>Mailer ID & Serial Range</h2>
  </div>

 <div className="flex items-center  gap-3">

          <div style={{maxWidth:'60%'}}>
            <p className="font-semibold text-slate-700">
              Processing Mode
            </p>
              <p className="text-sm text-slate-500">
{
  formData.entryMode === "auto" ? "Automatically selects the appropriate campaign type for you. If you need to target an entire Mailer ID (MID), select that campaign type manually."
 : "Manually enter the Mailer ID and campaign type for this mailing. Use this option when you already know the campaign details to set up a MID-level campaign." 
 }
</p>
          </div>

          <div className="flex flex-shrink-0 rounded-lg bg-slate-100 p-1">

            <button
            type="button"
          onClick={() => {
  setFormData(prev => ({
    ...prev,
    entryMode: 'auto',
    ...(csvResults?.campaignType
      ? { campaignType: csvResults.campaignType }
      : {})
  }));

  if (formData.csvFile) {
    processCsv(formData.csvFile, null, true);
  }
}}
              className={`rounded-md px-4 py-2 text-sm font-semibold transition ${
                (formData.entryMode || 'auto') === 'auto'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-200'
              }`}
            >
              Auto
            </button>

            <button
              type="button"
              onClick={() =>
                setFormData(prev => ({
                  ...prev,
                  entryMode: 'manual',
                  campaignType: 'A02',
                  serialStart: '',
                  serialEnd: ''
                }))
              }
              className={`rounded-md px-4 py-2 text-sm font-semibold transition ${
                formData.entryMode === 'manual'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-200'
              }`}
            >
              Manual
            </button>

          </div>
        </div>
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-3">

    {/* LEFT COLUMN: CSV UPLOAD */}
    <div >

{formData.campaignType}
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
            accept=".csv,text/csv,.xlsx,.xls"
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

        {/* UPLOADED FILE INFORMATION */}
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

      {/* NUMBER OF RECORDS */}
      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4" style={{marginTop:'-20px'}}>

        <span className="font-semibold text-slate-600">
          Number of Records
        </span>

        <span className="text-lg font-bold text-emerald-700">
          {csvResults
            ? (csvResults.validMailpieces ??
               csvResults.mailpieces?.length ??
               0)
            : savedRecordCount}
        </span>

      </div>

    </div>



    {/* RIGHT COLUMN: MODE AND CAMPAIGN INFORMATION */}
    <div className="space-y-6 pt-5">
   {/* ROW 1: MAILPIECE SHAPE AND CAMPAIGN DATES */}


      {/* ORIGINAL CAMPAIGN FIELDS */}
      {formData.entryMode === 'manual' && (
        <div className="space-y-6 ">

       
          {/* ROW 2: MAILER ID AND CAMPAIGN TYPE */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" >

            <div className="form-group" style={{marginTop:'10px'}}>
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
                <p className="field-error">
                  {errors.mid}
                </p>
              )}
            </div>

<div className="form-group" style={{ marginTop: '10px' }}>
  <label>
    Campaign Type <span className="required">*</span>
  </label>

  <div className="flex rounded-lg bg-slate-100 p-1 gap-1">
    <button
      type="button"
      onClick={() => {
        setFormData((prev) => ({
          ...prev,
          campaignType: 'A03',
        }));

        setErrors((prev) => ({
          ...prev,
          campaignType: undefined,
        }));

        if (formData.csvFile) {
          processCsv(formData.csvFile, 'A03');
        }
      }}
      className={`flex-1 rounded-md px-4 py-2 text-sm font-semibold transition ${
        formData.campaignType === 'A03'
          ? 'bg-emerald-600 text-white shadow-sm'
          : 'text-slate-600 hover:bg-slate-200'
      }`}
    >
      1 to 1
    </button>

    <button
      type="button"
      onClick={() => {
        setFormData((prev) => ({
          ...prev,
          campaignType: 'A02',
          serialStart: '',
          serialEnd: '',
        }));

        setErrors((prev) => ({
          ...prev,
          campaignType: undefined,
          serialStart: undefined,
          serialEnd: undefined,
        }));

        if (formData.csvFile) {
          processCsv(formData.csvFile, 'A02');
        }
      }}
      className={`flex-1 rounded-md px-4 py-2 text-sm font-semibold transition ${
        formData.campaignType === 'A02'
          ? 'bg-emerald-600 text-white shadow-sm'
          : 'text-slate-600 hover:bg-slate-200'
      }`}
    >
      1 to Many
    </button>
  </div>

  {errors.campaignType && (
    <p className="field-error">{errors.campaignType}</p>
  )}
</div>
            {/* <div className="form-group" style={{marginTop:'10px'}}>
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
               
 <option value="A03">
                 1 To 1
                </option>
                <option value="A02">
                 1 to Many
                </option>

               

              </select>

              {errors.campaignType && (
                <p className="field-error">
                  {errors.campaignType}
                </p>
              )}
            </div> */}

          </div>


          {/* ROW 3: SERIAL FIELDS AND RECORD COUNT */}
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
                    <p className="field-error">
                      {errors.serialStart}
                    </p>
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
                    <p className="field-error">
                      {errors.serialEnd}
                    </p>
                  )}
                </div>
              </>
            )}



          </div>


        
          {/* {csvResults && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm">

              <p>
                <span>
                  {formData.campaignType === 'A01' && (
                    <button
                      type="button"
                      onClick={openManualModal}
                      className="manual-btn"
                    >
                      Enter IMBs Manually
                    </button>
                  )}
                </span>
              </p>

            </div>
          )} */}

        </div>
      )}

    </div>

  </div>
</section>



        {/* ── Target URL ───────────────────────────────────── */}


        {/* Submit */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting || isLoadingCampaign || formData?.status === "ACTIVE" }
           className="px-5 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition "
          >
            {isSubmitting ? 'Saving…' : isEdit ? 'Update Campaign' : 'Submit Campaign'}
          </button>
        </div>
      </form>

      {/* ── Manual IMB Modal (unchanged logic) ─────────────── */}
      {showManualModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div>
                <h3>Enter Intelligent Mail Barcodes</h3>
                <p>
                  {csvResults?.mailpieces?.length > 0
                    ? `Adding to existing list (${csvResults?.validMailpieces} barcodes)`
                    : 'Paste one 31-digit IMB per line (or separate with commas / spaces)'}
                </p>
              </div>
              <button type="button" onClick={closeManualModal} className="modal-close">
                ×
              </button>
            </div>

            <div className="modal-body">
              <textarea
                value={manualText}
                onChange={(e) => {
    setManualText(e.target.value);
    setManualValidated(false);
    setManualImbs([]);
    setManualError('');
  }}
                rows={6}
                placeholder={`00000123456789012345678901234\n00000123456789012345678901235\n...`}
                className="manual-textarea"
              />

              <div className="flex gap-3">
                <button type="button" onClick={processManualText} className="btn-primary">
                  Validate & Preview
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setManualText('');
                    setManualImbs([]);
                    setManualError('');
                  }}
                  className="btn-ghost"
                >
                  Clear
                </button>
              </div>

              {manualError && (
                <div className="manual-error">{manualError}</div>
              )}

              {manualImbs.length > 0 && (
                <div>
                  <div className="manual-count">
                    {manualImbs.length} valid IMB{manualImbs.length !== 1 ? 's' : ''}
                    {manualImbs[0] && (
                      <span className="text-slate-500"> · MID {manualImbs[0].MID}</span>
                    )}
                  </div>
                  <div className="manual-list">
                    {manualImbs.map((m) => (
                      <div key={m.originalIMB} className="manual-list-item">
                        <span>{m.originalIMB}</span>
                        <button
                          type="button"
                          onClick={() => removeManualImb(m.originalIMB)}
                          className="remove-text-btn"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button type="button" onClick={closeManualModal} className="btn-ghost">
                Cancel
              </button>
            <button
  type="button"
  onClick={applyManualImbs}
  disabled={!manualValidated || manualImbs.length === 0}
  className={`rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors ${
    !manualValidated || manualImbs.length === 0
      ? 'cursor-not-allowed bg-slate-200 text-slate-400'
      : 'bg-emerald-600 text-white hover:bg-emerald-700'
  }`}
>
  Add to List
</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

};

export default InformedDeliveryCampaignForm;