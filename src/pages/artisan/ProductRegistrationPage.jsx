import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ArtisanLayout from '../../components/layouts/ArtisanLayout';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Modal from '../../components/common/Modal';
import Icon from '../../components/common/Icon';
import ClaimsBlock from '../../components/domain/ClaimsBlock';
import { useApp } from '../../context/AppContext';

export default function ProductRegistrationPage() {
  const navigate = useNavigate();
  const { currentArtisan, submitProduct } = useApp();

  // Form states
  const [title, setTitle] = useState('');
  const [craftType, setCraftType] = useState(currentArtisan?.craftType || 'Kalamkari Hand Painting');
  const [claimedOrigin, setClaimedOrigin] = useState(currentArtisan?.region || 'Srikalahasti, Andhra Pradesh');
  const [craftingHours, setCraftingHours] = useState('48');
  const [batchVolume, setBatchVolume] = useState('1');
  const [description, setDescription] = useState('');
  const [tagType, setTagType] = useState('qr'); // 'qr' | 'nfc'

  // Process stage photos
  const [photoStage1, setPhotoStage1] = useState('https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80');
  const [photoStage2, setPhotoStage2] = useState('https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&w=600&q=80');
  const [photoStage3, setPhotoStage3] = useState('https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=600&q=80');

  const [videoTitle, setVideoTitle] = useState('Hand-drawn Kalam Ink Application Proof');
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const craftOptions = [
    { label: 'Kalamkari Hand Painting', value: 'Kalamkari Hand Painting' },
    { label: 'Dabu & Bagru Handblock Printing', value: 'Dabu & Bagru Handblock Printing' },
    { label: 'Terracotta Clay Sculpting', value: 'Terracotta Clay Sculpting' },
    { label: 'Chanderi Handloom Weaving', value: 'Chanderi Handloom Weaving' },
    { label: 'Bidriware Silver Inlay', value: 'Bidriware Silver Inlay' }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setError('Please provide a product title and craft description.');
      return;
    }
    setError('');
    setIsSubmitting(true);

    try {
      const startTime = Date.now();
      await submitProduct({
        title,
        craftType,
        claimedOrigin,
        craftingHours,
        batchVolume,
        description,
        tagType,
        images: [photoStage1, photoStage2, photoStage3].filter(Boolean),
        videoTitle
      });
      setIsSubmitting(false);
      navigate('/artisan/dashboard');
    } catch (err) {
      setIsSubmitting(false);
      setError(err.message || 'Failed to submit product');
    }
  };

  return (
    <ArtisanLayout>
      <div className="w-full flex flex-col gap-6">
        {/* Header Breadcrumb matching Stitch */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-outline-variant/30 gap-2">
          <div>
            <div className="flex items-center gap-2 text-xs text-on-surface-variant font-code-data uppercase tracking-wider mb-1">
              <span>National Artisan Registry</span>
              <span>/</span>
              <span>Batches</span>
              <span>/</span>
              <span className="text-secondary font-semibold">New Artifact Registration</span>
            </div>
            <h1 className="font-headline-lg text-2xl sm:text-3xl text-primary font-medium tracking-tight">
              Register Handcrafted Product
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              icon="arrow_back"
              onClick={() => navigate('/artisan/dashboard')}
            >
              Cancel & Return
            </Button>
          </div>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-lg text-xs flex items-center gap-2">
            <Icon name="error" size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* Two-Column Registration Form matching Stitch */}
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Product Specifications (7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-5 bg-surface-container-lowest border border-outline-variant/30 rounded-xl p-5 md:p-6 shadow-sm">
            <div>
              <h2 className="font-headline-sm text-lg text-primary font-medium flex items-center gap-2">
                <Icon name="history_edu" size={20} className="text-secondary" />
                Artifact Lineage & Technical Specifications
              </h2>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Accurate technical claims will be sealed on the provenance certificate upon council inspection.
              </p>
            </div>

            <Input
              label="Masterwork Product Title"
              required
              placeholder="e.g. Hand-painted Kalamkari Silk Dupatta"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Craft Technique / Heritage Discipline"
                required
                options={craftOptions}
                value={craftType}
                onChange={(e) => setCraftType(e.target.value)}
              />

              <Input
                label="Claimed Cluster / Geographic Origin"
                required
                placeholder="e.g. Srikalahasti, AP"
                value={claimedOrigin}
                onChange={(e) => setClaimedOrigin(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Batch Quantity (Units)"
                type="number"
                min="1"
                required
                value={batchVolume}
                onChange={(e) => setBatchVolume(e.target.value)}
              />

              <Input
                label="Total Certified Crafting Hours"
                type="number"
                min="1"
                required
                value={craftingHours}
                onChange={(e) => setCraftingHours(e.target.value)}
              />
            </div>

            {/* Description Textarea */}
            <div className="flex flex-col gap-1 w-full">
              <label className="font-label-md text-xs md:text-sm font-semibold text-on-surface flex items-center gap-1">
                Technique, Raw Materials & Natural Dyes Description
                <span className="text-secondary">*</span>
              </label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe material purity, hand tools used, dye immersion baths, and artisan labor..."
                className="px-3 py-2 text-sm bg-surface-container-lowest border border-outline-variant/60 rounded text-on-surface placeholder:text-outline/60 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>

            {/* Physical Provenance Anchor Specification matching Stitch */}
            <div className="pt-2 border-t border-outline-variant/20 flex flex-col gap-2">
              <label className="font-label-md text-xs font-semibold text-on-surface">
                Physical Provenance Tag Selection
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  onClick={() => setTagType('qr')}
                  className={`p-3 rounded-lg border cursor-pointer transition-colors flex items-start gap-2.5 ${
                    tagType === 'qr'
                      ? 'bg-secondary-fixed/30 border-secondary ring-1 ring-secondary'
                      : 'bg-surface-container-low border-outline-variant/30 hover:bg-surface-container'
                  }`}
                >
                  <Icon name="qr_code_2" size={20} className={tagType === 'qr' ? 'text-secondary' : 'text-on-surface-variant'} />
                  <div>
                    <div className="text-xs font-semibold text-primary">Tamper-Evident QR Seal</div>
                    <div className="text-[11px] text-on-surface-variant mt-0.5">Destructible physical label; voids on removal.</div>
                  </div>
                </div>

                <div
                  onClick={() => setTagType('nfc')}
                  className={`p-3 rounded-lg border cursor-pointer transition-colors flex items-start gap-2.5 ${
                    tagType === 'nfc'
                      ? 'bg-secondary-fixed/30 border-secondary ring-1 ring-secondary'
                      : 'bg-surface-container-low border-outline-variant/30 hover:bg-surface-container'
                  }`}
                >
                  <Icon name="contactless" size={20} className={tagType === 'nfc' ? 'text-secondary' : 'text-on-surface-variant'} />
                  <div>
                    <div className="text-xs font-semibold text-primary">NTAG213 Contactless NFC</div>
                    <div className="text-[11px] text-on-surface-variant mt-0.5">Encoded with identical public verify URL.</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Mandatory Creation Evidence Uploads (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl p-5 md:p-6 shadow-sm flex flex-col gap-4">
              <div>
                <h3 className="font-headline-sm text-base text-primary font-medium flex items-center gap-2">
                  <Icon name="perm_media" size={18} className="text-secondary" />
                  Mandatory Process Evidence
                </h3>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  Council verifiers inspect photos and creation video before approving.
                </p>
              </div>

              {/* 3 Process Stage Photos */}
              <div className="flex flex-col gap-3">
                <span className="text-xs font-label-md font-semibold text-primary">
                  Process Stage Photographs (3 Stages Required)
                </span>

                <div className="grid grid-cols-3 gap-2">
                  <div className="flex flex-col gap-1 text-center">
                    <img src={photoStage1} alt="Stage 1" className="w-full h-20 object-cover rounded border border-outline-variant/40" />
                    <span className="text-[10px] text-on-surface-variant font-code-data font-medium">1. Raw Substrate</span>
                  </div>
                  <div className="flex flex-col gap-1 text-center">
                    <img src={photoStage2} alt="Stage 2" className="w-full h-20 object-cover rounded border border-outline-variant/40" />
                    <span className="text-[10px] text-on-surface-variant font-code-data font-medium">2. Handcrafting</span>
                  </div>
                  <div className="flex flex-col gap-1 text-center">
                    <img src={photoStage3} alt="Stage 3" className="w-full h-20 object-cover rounded border border-outline-variant/40" />
                    <span className="text-[10px] text-on-surface-variant font-code-data font-medium">3. Finished Piece</span>
                  </div>
                </div>
              </div>

              {/* Video Proof Card matching Stitch */}
              <div className="pt-2 border-t border-outline-variant/20 flex flex-col gap-2">
                <span className="text-xs font-label-md font-semibold text-primary flex items-center justify-between">
                  <span>Creation Video Proof</span>
                  <span className="text-[10px] text-secondary font-code-data font-semibold">MANDATORY</span>
                </span>

                <div className="p-3 bg-surface-container-low rounded-lg border border-outline-variant/30 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded bg-primary text-on-primary flex items-center justify-center">
                      <Icon name="videocam" size={20} />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-primary">{videoTitle}</div>
                      <div className="text-[10px] text-on-surface-variant">Timestamp & GPS Geotag Attached</div>
                    </div>
                  </div>
                  <span className="text-xs text-emerald-800 font-semibold font-code-data bg-emerald-100 px-1.5 py-0.5 rounded">
                    0:45 OK
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-outline-variant/20 flex flex-col sm:flex-row items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full sm:w-auto"
                  icon="visibility"
                  onClick={() => setIsPreviewModalOpen(true)}
                >
                  Preview Certificate
                </Button>
                <Button
                  type="submit"
                  variant="secondary"
                  size="sm"
                  className="w-full sm:flex-1"
                  loading={isSubmitting}
                  icon="lock"
                >
                  Submit for Council Review
                </Button>
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* Live Certificate Preview Modal */}
      <Modal
        isOpen={isPreviewModalOpen}
        onClose={() => setIsPreviewModalOpen(false)}
        title="Official Authenticity Certificate Preview"
        subtitle="This signed credential will be published upon Council verification"
        maxWidth="max-w-2xl"
      >
        <div className="flex flex-col gap-4">
          <div className="p-4 bg-surface-container-low rounded-xl border border-outline-variant/40 flex flex-col gap-3">
            <div className="flex items-start justify-between pb-2 border-b border-outline-variant/20">
              <div>
                <span className="text-[10px] font-code-data text-secondary uppercase font-bold tracking-wider">
                  DRAFT SPECIFICATION • PENDING REVIEW
                </span>
                <h3 className="font-headline-md text-lg text-primary font-semibold mt-0.5">
                  {title || 'Handcrafted Artisan Artifact'}
                </h3>
                <span className="text-xs text-on-surface-variant">
                  Artisan: <strong>{currentArtisan?.fullName}</strong> • Origin: {claimedOrigin}
                </span>
              </div>
              <div className="w-12 h-12 rounded bg-surface-container-high border border-outline-variant/40 flex items-center justify-center">
                <Icon name="qr_code_2" size={28} className="text-primary" />
              </div>
            </div>

            <ClaimsBlock
              verifiedClaims={["Artisan Identity Verified (Pending Council Review)", "Physical Anti-Transfer QR Label Bound"]}
              artisanClaims={[
                `Technique: ${craftType}`,
                `Origin: ${claimedOrigin}`,
                `Artisan Labor: ${craftingHours} Hours Handcrafted`
              ]}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setIsPreviewModalOpen(false)}>
              Return to Editor
            </Button>
          </div>
        </div>
      </Modal>

      {/* Submission Progress HUD Overlay */}
      {isSubmitting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-primary/60 backdrop-blur-xs p-4 animate-fade-in">
          <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-2xl flex flex-col items-center gap-5 text-center animate-stamp">
            <div className="w-16 h-16 rounded-full bg-surface-container-high border-2 border-secondary flex items-center justify-center relative">
              <Icon name="cloud_upload" size={32} className="text-secondary animate-bounce" />
              <div className="absolute inset-0 rounded-full border-2 border-secondary border-t-transparent animate-spin" />
            </div>

            <div>
              <h3 className="font-headline-sm text-lg text-primary font-bold">
                Registering Craft Artifact
              </h3>
              <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                Staging high-resolution workshop evidence & committing cryptographic provenance record to the National Council ledger...
              </p>
            </div>

            {/* Stepped Progress Ticker */}
            <div className="w-full bg-surface-container-low rounded-lg p-3 text-left flex flex-col gap-2 text-xs font-code-data border border-outline-variant/30">
              <div className="flex items-center gap-2 text-emerald-800">
                <Icon name="check_circle" size={14} className="text-emerald-600" />
                <span>Evidence Media Staged</span>
              </div>
              <div className="flex items-center gap-2 text-secondary font-semibold">
                <span className="w-2 h-2 rounded-full bg-secondary animate-ping" />
                <span>Computing Cryptographic Product Digest...</span>
              </div>
              <div className="flex items-center gap-2 text-on-surface-variant/60">
                <Icon name="hourglass_empty" size={14} />
                <span>Enqueuing for Council Audit Verification</span>
              </div>
            </div>

            {/* Shimmer Bar */}
            <div className="w-full h-1.5 bg-surface-container-high rounded-full overflow-hidden">
              <div className="w-full h-full bg-gradient-to-r from-secondary via-primary to-secondary animate-shimmer" />
            </div>
          </div>
        </div>
      )}
    </ArtisanLayout>
  );
}
