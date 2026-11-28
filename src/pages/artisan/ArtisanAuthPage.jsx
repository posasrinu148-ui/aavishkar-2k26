import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import ArtisanLayout from '../../components/layouts/ArtisanLayout';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import Icon from '../../components/common/Icon';
import { useApp } from '../../context/AppContext';

export default function ArtisanAuthPage() {
  const navigate = useNavigate();
  const { currentArtisan, requestOtp, verifyOtp, registerArtisan } = useApp();

  const [activeTab, setActiveTab] = useState('login'); // 'login' | 'register'
  const [phoneNumber, setPhoneNumber] = useState('');
  const [fullName, setFullName] = useState('');
  const [craftType, setCraftType] = useState('Kalamkari Hand Painting');
  const [region, setRegion] = useState('Srikalahasti, Andhra Pradesh');
  const [idCardNumber, setIdCardNumber] = useState('');
  const [termsAgreed, setTermsAgreed] = useState(false);

  // OTP modal state
  const [isOtpModalOpen, setIsOtpModalOpen] = useState(false);
  const [enteredOtp, setEnteredOtp] = useState('');
  const [otpError, setOtpError] = useState('');
  const [otpSuccessMessage, setOtpSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadedDocName, setUploadedDocName] = useState('Govt_Artisan_Card.pdf');

  const craftOptions = [
    { label: 'Kalamkari Hand Painting (AP)', value: 'Kalamkari Hand Painting' },
    { label: 'Dabu & Bagru Handblock Print (RJ)', value: 'Dabu & Bagru Handblock Printing' },
    { label: 'Terracotta Clay Sculpting (UP)', value: 'Terracotta Clay Sculpting' },
    { label: 'Chanderi Handloom Weaving (MP)', value: 'Chanderi Handloom Weaving' },
    { label: 'Bidriware Silver Inlay (KA)', value: 'Bidriware Silver Inlay' },
    { label: 'Pochampally Ikat Weave (TS)', value: 'Pochampally Ikat Weave' }
  ];

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!phoneNumber || phoneNumber.trim().length < 8) {
      alert('Please enter a valid mobile number');
      return;
    }
    try {
      const res = await requestOtp(phoneNumber.trim());
      setOtpSuccessMessage(res.message || 'OTP dispatched to your mobile number.');
      setEnteredOtp('');
      setOtpError('');
      setIsOtpModalOpen(true);
    } catch (err) {
      alert(err.message || 'Failed to dispatch verification code.');
    }
  };

  const handleVerifyOtp = async () => {
    if (enteredOtp.length !== 6) {
      setOtpError('Please enter a valid 6-digit verification code.');
      return;
    }

    setIsSubmitting(true);
    setOtpError('');

    try {
      const res = await verifyOtp(phoneNumber.trim(), enteredOtp.trim());
      setIsSubmitting(false);

      if (res.success) {
        setIsOtpModalOpen(false);
        if (activeTab === 'register') {
          await registerArtisan({
            fullName,
            craftType,
            region,
            phoneNumber: phoneNumber.trim(),
            idCardNumber,
            idDocName: uploadedDocName
          });
          navigate('/artisan/dashboard');
        } else {
          navigate('/artisan/dashboard');
        }
      } else {
        setOtpError(res.message || 'Invalid verification code.');
      }
    } catch (err) {
      setIsSubmitting(false);
      setOtpError(err.message || 'Verification failed. Please check the code.');
    }
  };

  return (
    <ArtisanLayout>
      <div className="w-full max-w-3xl mx-auto flex flex-col gap-6">
        {/* Title Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-outline-variant/30 gap-2">
          <div>
            <div className="flex items-center gap-2 text-xs text-on-surface-variant font-code-data uppercase tracking-wider mb-1">
              <span>National Artisan Registry</span>
              <span>/</span>
              <span className="text-secondary font-semibold">Artisan Authentication</span>
            </div>
            <h1 className="font-headline-lg text-2xl text-primary font-medium tracking-tight">
              Artisan Access & Verification
            </h1>
          </div>

          {currentArtisan && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-primary font-code-data bg-surface-container px-2.5 py-1 rounded">
                Active: {currentArtisan.fullName}
              </span>
            </div>
          )}
        </div>

        {/* Tab Toggle: Login vs Register */}
        <div className="flex items-center gap-3 border-b border-outline-variant/20">
          <button
            onClick={() => setActiveTab('login')}
            className={`pb-2.5 px-3 text-xs sm:text-sm font-label-md font-medium transition-colors border-b-2 flex items-center gap-1.5 ${
              activeTab === 'login'
                ? 'border-secondary text-secondary font-bold'
                : 'border-transparent text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <Icon name="login" size={17} />
            <span>Phone OTP Login</span>
          </button>

          <button
            onClick={() => setActiveTab('register')}
            className={`pb-2.5 px-3 text-xs sm:text-sm font-label-md font-medium transition-colors border-b-2 flex items-center gap-1.5 ${
              activeTab === 'register'
                ? 'border-secondary text-secondary font-bold'
                : 'border-transparent text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <Icon name="person_add" size={17} />
            <span>Register New Artisan</span>
          </button>
        </div>

        {/* Main Card */}
        <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl p-6 sm:p-8 shadow-xs animate-slide-up">
          {activeTab === 'login' ? (
            <form onSubmit={handleSendOtp} className="flex flex-col gap-5 max-w-lg mx-auto">
              <div className="text-center sm:text-left">
                <h2 className="font-headline-sm text-base text-primary font-medium">
                  Artisan Sign In
                </h2>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  Enter your registered mobile number to receive a verification code.
                </p>
              </div>

              <Input
                label="Registered Mobile Number"
                type="tel"
                required
                placeholder="+91 98765 43210"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="text-xs sm:text-sm font-code-data"
              />

              <div className="pt-2 flex items-center justify-end">
                <Button type="submit" variant="primary" icon="key">
                  Send Verification Code
                </Button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSendOtp} className="flex flex-col gap-4">
              <div>
                <h2 className="font-headline-sm text-base text-primary font-medium">
                  Artisan Registration Application
                </h2>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  Profiles undergo human council verification prior to certificate issuance.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Legal Artisan Name"
                  required
                  placeholder="e.g. Lakshmi Devi"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />

                <Input
                  label="Craft Cluster / Region"
                  required
                  placeholder="e.g. Srikalahasti, Andhra Pradesh"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  label="Craft Discipline"
                  required
                  options={craftOptions}
                  value={craftType}
                  onChange={(e) => setCraftType(e.target.value)}
                />

                <Input
                  label="Mobile Number for OTP"
                  type="tel"
                  required
                  placeholder="+91 98765 43210"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                />
              </div>

              {/* ID Document Attachment */}
              <div className="flex flex-col gap-1.5 pt-2 border-t border-outline-variant/20">
                <label className="font-label-md text-xs font-semibold text-on-surface flex items-center gap-1">
                  Artisan ID / Document Proof
                  <span className="text-secondary">*</span>
                </label>
                <div className="border border-dashed border-outline-variant p-4 rounded-xl bg-surface-container-low/40 flex flex-col items-center justify-center gap-2 text-center">
                  <Icon name="upload_file" size={24} className="text-secondary" />
                  <span className="text-xs font-medium text-primary">{uploadedDocName}</span>
                  <label className="text-xs bg-surface-container-lowest border border-outline-variant/60 hover:bg-surface-container text-primary font-medium px-3 py-1 rounded cursor-pointer transition-colors shadow-xs">
                    Select Document
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.[0]) {
                          setUploadedDocName(e.target.files[0].name);
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              <Input
                label="Government ID Number (Masked Reference)"
                placeholder="e.g. 8921"
                value={idCardNumber}
                onChange={(e) => setIdCardNumber(e.target.value)}
              />

              <div className="flex items-start gap-2 pt-1">
                <input
                  type="checkbox"
                  id="terms"
                  checked={termsAgreed}
                  onChange={(e) => setTermsAgreed(e.target.checked)}
                  required
                  className="mt-1 accent-secondary rounded"
                />
                <label htmlFor="terms" className="text-xs text-on-surface-variant leading-relaxed">
                  I certify that all products registered under this account are authentic handcrafted artifacts.
                </label>
              </div>

              <div className="pt-3 border-t border-outline-variant/20 flex items-center justify-end">
                <Button
                  type="submit"
                  variant="primary"
                  disabled={!fullName || !phoneNumber || !termsAgreed}
                  icon="sms"
                >
                  Send OTP & Register
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* OTP Verification Modal */}
      <Modal
        isOpen={isOtpModalOpen}
        onClose={() => setIsOtpModalOpen(false)}
        title="Verification Code"
        subtitle={`Enter the 6-digit code sent to ${phoneNumber}`}
      >
        <div className="flex flex-col gap-4">
          <Input
            label="6-Digit Verification Code"
            type="text"
            maxLength={6}
            value={enteredOtp}
            onChange={(e) => setEnteredOtp(e.target.value)}
            placeholder="123456"
            className="text-center font-code-data text-lg tracking-widest"
            error={otpError}
          />

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => requestOtp(phoneNumber)}
              className="text-xs text-secondary hover:underline flex items-center gap-1 font-medium"
            >
              <Icon name="refresh" size={14} />
              <span>Resend Code</span>
            </button>

            <Button
              variant="primary"
              onClick={handleVerifyOtp}
              loading={isSubmitting}
              disabled={enteredOtp.length !== 6}
            >
              Verify & Complete
            </Button>
          </div>
        </div>
      </Modal>
    </ArtisanLayout>
  );
}
