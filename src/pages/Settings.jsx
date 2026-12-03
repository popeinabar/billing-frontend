import { useEffect, useState } from 'react';
import { api } from '../api';

const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;

export default function Settings() {
  const [form, setForm] = useState({
    companyName: '', gstNumber: '', panNumber: '', address: '',
    phoneNumber: '', email: '', website: '', upiId: '',
    bankName: '', accountHolderName: '', accountNumber: '', ifscCode: '',
    invoicePrefix: '', gstPercentage: '',
  });
  const [logoPreview, setLogoPreview] = useState(null);
  const [qrPreview, setQrPreview] = useState(null);
  const [logoUploading, setLogoUploading] = useState(false);
  const [qrUploading, setQrUploading] = useState(false);
  const [logoError, setLogoError] = useState('');
  const [qrError, setQrError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isNew, setIsNew] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState([]);

  useEffect(() => {
    api.getCompany()
      .then(data => {
        if (data) {
          setForm(f => ({
            ...f,
            ...data,
            phoneNumber: (data.phoneNumber ?? '').replace(/[+()\s-]/g, ''),
          }));
          if (data.logoPath) setLogoPreview({ path: data.logoPath });
          if (data.qrCodePath) setQrPreview({ path: data.qrCodePath });
        }
      })
      .catch(() => setIsNew(true))
      .finally(() => setLoading(false));
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  }

  async function handleLogoUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = '';
    setLogoError('');
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setLogoError('Choose an image that is 10 MB or smaller.');
      return;
    }
    if (isNew || logoPreview?.file) {
      setLogoPreview({ file });
      return;
    }
    await uploadLogo(file);
  }

  async function uploadLogo(file) {
    setLogoError('');
    setLogoUploading(true);
    try {
      const data = await api.uploadCompanyLogo(file);
      if (data) setLogoPreview({ path: data.logoPath });
      return Boolean(data);
    } catch (err) {
      setLogoError(err.message);
      return false;
    } finally {
      setLogoUploading(false);
    }
  }

  async function handleQrUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = '';
    setQrError('');
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setQrError('Choose an image that is 10 MB or smaller.');
      return;
    }
    if (isNew || qrPreview?.file) {
      setQrPreview({ file });
      return;
    }
    await uploadQr(file);
  }

  async function uploadQr(file) {
    setQrError('');
    setQrUploading(true);
    try {
      const data = await api.uploadCompanyQr(file);
      if (data) setQrPreview({ path: data.qrCodePath });
      return Boolean(data);
    } catch (err) {
      setQrError(err.message);
      return false;
    } finally {
      setQrUploading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving || logoUploading || qrUploading) return;
    setSaving(true);
    setError('');
    setValidationErrors([]);
    setSuccess('');
    try {
      let saved;
      if (isNew) {
        saved = await api.createCompany(form);
        setIsNew(false);
      } else {
        saved = await api.updateCompany(form);
      }
      if (!saved) return;
      if (saved.logoPath && !logoPreview?.file) setLogoPreview({ path: saved.logoPath });
      if (saved.qrCodePath && !qrPreview?.file) setQrPreview({ path: saved.qrCodePath });

      const logoSaved = logoPreview?.file
        ? await uploadLogo(logoPreview.file)
        : true;
      const qrSaved = qrPreview?.file
        ? await uploadQr(qrPreview.file)
        : true;

      if (logoSaved && qrSaved) {
        setSuccess('Company details saved successfully.');
      } else {
        setError('Company details were saved. Check the image errors and click Save Changes to retry.');
      }
    } catch (err) {
      setError(err.message || 'Failed to save.');
      setValidationErrors(Object.values(err.validationErrors ?? {}));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="p-8 text-[#444653]">Loading...</div>;
  }

  return (
    <div className="p-4 md:p-8 max-w-3xl">
      <div className="mb-6">
        <h1 className="text-[#1a1b22] font-extrabold text-2xl md:text-3xl">Settings</h1>
        <p className="text-[#444653] text-sm mt-1">Company details used on invoices</p>
      </div>

      {success && <div className="bg-[#d1fae5] text-[#065f46] px-4 py-3 rounded-xl mb-4 text-sm font-semibold">{success}</div>}
      {error && (
        <div role="alert" className="bg-red-50 text-red-700 px-4 py-3 rounded-xl text-sm">
          {error}
          {validationErrors.length > 0 && (
            <ul className="mt-2 list-disc pl-5">
              {validationErrors.map(message => <li key={message}>{message}</li>)}
            </ul>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <Section title="Company Info">
          <Field label="Company Name" name="companyName" value={form.companyName} onChange={handleChange} required />
          <Field label="GST Number" name="gstNumber" value={form.gstNumber} onChange={handleChange} required />
          <Field label="PAN Number" name="panNumber" value={form.panNumber} onChange={handleChange} required />
          <Field label="Address" name="address" value={form.address} onChange={handleChange} required textarea />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field
              label="Phone Number"
              name="phoneNumber"
              type="tel"
              inputMode="numeric"
              pattern="[0-9]{7,20}"
              hint="Enter 7 to 20 digits only."
              value={form.phoneNumber}
              onChange={handleChange}
              required
            />
            <Field label="Email" name="email" type="email" value={form.email} onChange={handleChange} required />
          </div>
          <Field label="Website" name="website" value={form.website} onChange={handleChange} />
        </Section>

        <Section title="Invoice Settings">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Invoice Prefix" name="invoicePrefix" value={form.invoicePrefix} onChange={handleChange} required placeholder="e.g. NSPL-INV" />
            <Field label="GST Percentage (%)" name="gstPercentage" type="number" value={form.gstPercentage} onChange={handleChange} required placeholder="e.g. 18" />
          </div>
        </Section>

        <Section title="Assets">
          <p className="text-xs text-[#444653]">{(isNew || logoPreview?.file || qrPreview?.file) ? 'Selected images are uploaded when you save.' : 'New images are uploaded on selection.'} Max 10 MB, PNG/JPG only.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <UploadField
              label="Company Logo"
              preview={logoPreview}
              disabled={saving || logoUploading || qrUploading}
              uploading={logoUploading}
              uploadError={logoError}
              onChange={handleLogoUpload}
              onClear={() => setLogoPreview(null)}
              hint="PNG or JPG, shown on invoice header"
            />
            <UploadField
              label="QR Code (Payment)"
              preview={qrPreview}
              disabled={saving || logoUploading || qrUploading}
              uploading={qrUploading}
              uploadError={qrError}
              onChange={handleQrUpload}
              onClear={() => setQrPreview(null)}
              hint="PNG or JPG, shown on invoice for UPI payment"
            />
          </div>
        </Section>

        <Section title="Bank Details">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Bank Name" name="bankName" value={form.bankName} onChange={handleChange} required />
            <Field label="Account Holder Name" name="accountHolderName" value={form.accountHolderName} onChange={handleChange} required />
            <Field label="Account Number" name="accountNumber" value={form.accountNumber} onChange={handleChange} required />
            <Field label="IFSC Code" name="ifscCode" value={form.ifscCode} onChange={handleChange} required />
          </div>
          <Field label="UPI ID" name="upiId" value={form.upiId} onChange={handleChange} required placeholder="e.g. company@upi" />
        </Section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving || logoUploading || qrUploading}
            className="flex items-center gap-2 bg-[#1e40af] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#1d3a9e] transition-colors disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="bg-white border border-[#c4c5d5] rounded-2xl p-4 md:p-6">
      <h2 className="text-[#1a1b22] font-bold text-lg mb-4">{title}</h2>
      <div className="flex flex-col gap-4">{children}</div>
    </div>
  );
}

function UploadField({ label, preview, uploading, uploadError, onChange, onClear, hint, disabled }) {
  const [imageUrl, setImageUrl] = useState(null);
  const [imageError, setImageError] = useState('');
  useEffect(() => {
    setImageUrl(null);
    setImageError('');
    if (!preview) return;

    if (preview.file) {
      const url = URL.createObjectURL(preview.file);
      setImageUrl(url);
      return () => URL.revokeObjectURL(url);
    }

    const controller = new AbortController();
    let url;
    api.getCompanyImage(preview.path, controller.signal)
      .then(blob => {
        if (!blob || controller.signal.aborted) return;
        url = URL.createObjectURL(blob);
        setImageUrl(url);
      })
      .catch(err => {
        if (controller.signal.aborted) return;
        setImageError(err.status === 404
          ? 'The saved image is missing. Select the file again to replace it.'
          : 'Could not load the saved image.');
      });
    return () => {
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [preview]);

  return (
    <div>
      <label className="block text-xs font-semibold text-[#444653] tracking-[0.6px] uppercase mb-1">
        {label}
      </label>
      <label className={`flex flex-col items-center justify-center w-full h-36 border-2 border-dashed rounded-xl cursor-pointer transition-colors ${
        preview ? 'border-[#1e40af] bg-[#eff6ff]' : 'border-[#c4c5d5] bg-[#fafafa] hover:border-[#1e40af]'
      }`}>
        {uploading ? (
          <div className="flex flex-col items-center gap-2 text-[#444653]">
            <div className="w-6 h-6 border-2 border-[#1e40af] border-t-transparent rounded-full animate-spin" />
            <span className="text-xs">Uploading...</span>
          </div>
        ) : imageUrl ? (
          <img src={imageUrl} alt={label} className="h-28 w-full object-contain p-2 rounded-xl" />
        ) : (
          <div className="flex flex-col items-center gap-1 text-[#444653]">
            <svg className="w-8 h-8 text-[#c4c5d5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
            </svg>
            <span className="text-xs font-semibold">Click to upload</span>
            <span className="text-[10px] text-[#999]">{hint}</span>
          </div>
        )}
        <input type="file" accept="image/png,image/jpeg" className="hidden" disabled={disabled} onChange={onChange} />
      </label>
      {(uploadError || imageError) && (
        <p role="alert" className="mt-1 text-xs text-red-600">{uploadError || imageError}</p>
      )}
      {preview && !uploading && (
        <button type="button" disabled={disabled} onClick={onClear} className="mt-1 text-xs text-red-500 hover:underline">
          {preview.file ? 'Remove selected image' : 'Remove image'}
        </button>
      )}
    </div>
  );
}

function Field({ label, name, value, onChange, required, type = 'text', textarea, placeholder, inputMode, pattern, hint }) {
  const cls = "w-full px-4 py-3 border border-[#c4c5d5] rounded-xl bg-white text-[#1a1b22] placeholder-[#999] focus:outline-none focus:border-[#1e40af] text-sm";
  return (
    <div>
      <label className="block text-xs font-semibold text-[#444653] tracking-[0.6px] uppercase mb-1">
        {label}{required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {textarea ? (
        <textarea
          name={name} value={value} onChange={onChange} required={required}
          placeholder={placeholder} rows={3} className={cls}
        />
      ) : (
        <input
          name={name} value={value} onChange={onChange} required={required}
          type={type} placeholder={placeholder} className={cls}
          inputMode={inputMode} pattern={pattern} title={hint}
          aria-describedby={hint ? `${name}-hint` : undefined}
        />
      )}
      {hint && <p id={`${name}-hint`} className="mt-1 text-xs text-[#444653]">{hint}</p>}
    </div>
  );
}
