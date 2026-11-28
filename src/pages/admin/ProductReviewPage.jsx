import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import AdminLayout from '../../components/layouts/AdminLayout';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import Icon from '../../components/common/Icon';
import ClaimsBlock from '../../components/domain/ClaimsBlock';
import { useApp } from '../../context/AppContext';

export default function ProductReviewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    products,
    artisans,
    adminApproveProduct,
    adminRejectProduct,
    adminRequestCorrection
  } = useApp();

  const product = products.find(p => p.id === id) || products[0];
  const artisan = artisans.find(a => a.id === product?.artisanId);

  // Verification checks state
  const [substrateCheck, setSubstrateCheck] = useState(true);
  const [naturalDyeCheck, setNaturalDyeCheck] = useState(true);
  const [techniqueCheck, setTechniqueCheck] = useState(true);

  // Modal dialogs
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  const [isCorrectionModalOpen, setIsCorrectionModalOpen] = useState(false);
  const [correctionNote, setCorrectionNote] = useState('');

  const [approvalSuccess, setApprovalSuccess] = useState(false);
  const [issuedCertInfo, setIssuedCertInfo] = useState(null);

  const handleApprove = async () => {
    try {
      const res = await adminApproveProduct(product.id);
      if (res?.certificate) {
        setIssuedCertInfo(res.certificate);
      }
      setApprovalSuccess(true);
    } catch (err) {
      alert('Approval failed: ' + err.message);
    }
  };

  const handleConfirmReject = async () => {
    try {
      await adminRejectProduct(product.id, rejectReason || 'Craft evidence did not meet traditional handcraft standards.');
      setIsRejectModalOpen(false);
    } catch (err) {
      alert('Reject failed: ' + err.message);
    }
  };

  const handleConfirmCorrection = async () => {
    try {
      await adminRequestCorrection(product.id, correctionNote || 'Please provide clearer close-up video of the hand-inking stage.');
      setIsCorrectionModalOpen(false);
    } catch (err) {
      alert('Correction request failed: ' + err.message);
    }
  };

  if (!product) {
    return (
      <AdminLayout>
        <div className="p-8 text-center">
          <p className="text-sm text-on-surface-variant">Product not found in queue.</p>
          <Button size="sm" variant="outline" className="mt-4" onClick={() => navigate('/admin/dashboard')}>
            Return to Dashboard
          </Button>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="flex flex-col gap-6">
        {/* Top Header & Navigation Bar matching Stitch */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-outline-variant/30 gap-3">
          <div className="flex items-center gap-3">
            <Button
              size="sm"
              variant="outline"
              icon="arrow_back"
              onClick={() => navigate('/admin/dashboard')}
            >
              Queue
            </Button>
            <div>
              <div className="flex items-center gap-2 text-xs text-on-surface-variant font-code-data uppercase tracking-wider mb-0.5">
                <span>Council Review</span>
                <span>/</span>
                <span className="text-secondary font-semibold">Verification</span>
              </div>
              <h1 className="font-headline-lg text-xl sm:text-2xl text-primary font-medium tracking-tight">
                {product.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge status={product.status} />
          </div>
        </div>

        {/* Approval Success Banner */}
        {approvalSuccess && (
          <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-emerald-950 shadow-sm animate-fade-in">
            <div className="flex items-center gap-2.5">
              <Icon name="check_circle" size={24} className="text-emerald-700" />
              <div>
                <strong className="block text-sm">Product Approved & Authenticity Certificate Issued!</strong>
                <span className="text-xs text-emerald-800">
                  Certificate: <strong>{issuedCertInfo?.certificateCode || product.certificateCode || 'AUTH-2026-00019'}</strong> • Public QR Verification Code: <strong>{issuedCertInfo?.productCode || product.verificationCode || product.productCode}</strong>
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="primary"
                icon="open_in_new"
                onClick={() => window.open(`/verify/${product.verificationCode}`, '_blank')}
              >
                View Public Verification Page
              </Button>
            </div>
          </div>
        )}

        {/* Two-Column Review Deck matching Stitch */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Artifact Media & Creation Video Evidence (7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            {/* Photographic Evidence Deck */}
            <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl p-5 shadow-sm flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="font-headline-sm text-base text-primary font-medium flex items-center gap-2">
                  <Icon name="photo_library" size={18} className="text-secondary" />
                  Photographic Evidence Deck
                </h3>
                <span className="text-xs text-on-surface-variant font-code-data font-semibold">
                  {product.images?.length || 1} Photographic Proofs
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                {product.images?.map((img, i) => (
                  <div key={i} className="flex flex-col gap-1.5 group">
                    <div className="relative overflow-hidden rounded-lg border border-outline-variant/40 bg-surface-container h-44">
                      <img
                        src={img}
                        alt={`Evidence ${i + 1}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute bottom-1.5 left-1.5 text-[10px] bg-primary/80 text-on-primary px-1.5 py-0.5 rounded font-code-data">
                        Stage {i + 1}
                      </span>
                    </div>
                    <span className="text-xs text-center font-medium text-primary">
                      {i === 0 ? 'Raw Material Substrate' : i === 1 ? 'Handcraft Inking Stage' : 'Finished Artifact'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Video Proof Player matching Stitch */}
            <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl p-5 shadow-sm flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="font-headline-sm text-base text-primary font-medium flex items-center gap-2">
                  <Icon name="videocam" size={18} className="text-secondary" />
                  Creation Video Proof
                </h3>
                <span className="text-xs text-emerald-800 font-semibold font-code-data bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  GEOTAG VERIFIED
                </span>
              </div>

              <div className="w-full bg-primary/95 text-on-primary rounded-lg p-6 flex flex-col items-center justify-center gap-3 relative min-h-[180px]">
                <div className="w-14 h-14 rounded-full bg-secondary flex items-center justify-center cursor-pointer hover:scale-105 transition-transform shadow-lg">
                  <Icon name="play_arrow" size={32} className="text-on-secondary" />
                </div>
                <div className="text-center">
                  <div className="font-semibold text-sm">{product.videoProof?.title || 'Artisan Workshop Video Recording'}</div>
                  <div className="text-xs text-outline-variant font-code-data mt-0.5">
                    Duration: {product.videoProof?.duration || '0:45'} • Timestamp: {product.videoProof?.timestamp || '2026-10-14 11:24 IST'}
                  </div>
                </div>
              </div>
            </div>

            {/* Two-Tier Claims Component */}
            <ClaimsBlock
              verifiedClaims={product.verifiedClaims}
              artisanClaims={product.artisanClaims}
            />
          </div>

          {/* Right Column: Artisan Dossier & Decision Controls (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            {/* Artisan Dossier Card matching Stitch */}
            <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl p-5 shadow-sm flex flex-col gap-3">
              <h3 className="font-headline-sm text-base text-primary font-medium flex items-center gap-2">
                <Icon name="account_box" size={18} className="text-secondary" />
                Artisan Credential Dossier
              </h3>

              <div className="p-3 bg-surface-container-low rounded-lg border border-outline-variant/30 flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold text-sm shrink-0">
                  {product.artisanName?.charAt(0) || 'A'}
                </div>
                <div className="flex flex-col flex-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-primary">{product.artisanName}</span>
                    <Badge status={artisan?.status || 'approved'} label={artisan?.status === 'approved' ? 'ID Verified' : 'ID Pending'} />
                  </div>
                  <span className="text-on-surface-variant mt-0.5">
                    Discipline: <strong>{product.craftType}</strong>
                  </span>
                  <span className="text-on-surface-variant">
                    Cluster: {product.claimedOrigin}
                  </span>
                  <span className="font-code-data text-primary mt-1">
                    Masked ID: {artisan?.maskedId || 'XXXX-XXXX-8921'}
                  </span>
                </div>
              </div>

              <div className="text-xs text-on-surface-variant leading-relaxed">
                <strong>Craft Description:</strong>
                <p className="mt-1 text-on-surface italic bg-surface-container-low/50 p-2.5 rounded border border-outline-variant/20">
                  "{product.description}"
                </p>
              </div>
            </div>

            {/* Verification Checklist */}
            <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl p-5 shadow-sm flex flex-col gap-3">
              <h3 className="font-headline-sm text-sm text-primary font-medium">
                Council Compliance Checklist
              </h3>

              <div className="flex flex-col gap-2.5 text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={substrateCheck}
                    onChange={(e) => setSubstrateCheck(e.target.checked)}
                    className="accent-secondary rounded"
                  />
                  <span>Pure artisan substrate verified (No synthetic blend detected)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={naturalDyeCheck}
                    onChange={(e) => setNaturalDyeCheck(e.target.checked)}
                    className="accent-secondary rounded"
                  />
                  <span>Traditional handcraft technique documented in video</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={techniqueCheck}
                    onChange={(e) => setTechniqueCheck(e.target.checked)}
                    className="accent-secondary rounded"
                  />
                  <span>Tamper-evident anti-transfer label ready for association</span>
                </label>
              </div>
            </div>

            {/* Decision Actions Suite matching Stitch */}
            <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl p-5 shadow-sm flex flex-col gap-3">
              <h3 className="font-headline-sm text-sm text-primary font-medium">
                Council Decision Suite
              </h3>

              {product.status === 'approved' ? (
                <div className="flex flex-col gap-2">
                  <div className="p-3 bg-emerald-50 text-emerald-900 rounded text-xs flex items-center gap-2">
                    <Icon name="verified" size={18} className="text-emerald-700" />
                    <span>Approved & Certificate Generated</span>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    icon="open_in_new"
                    onClick={() => window.open(`/verify/${product.verificationCode}`, '_blank')}
                  >
                    View Public Verification Page
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <Button
                    variant="secondary"
                    icon="verified_user"
                    onClick={handleApprove}
                    disabled={!substrateCheck || !naturalDyeCheck || !techniqueCheck}
                  >
                    Approve & Issue Certificate
                  </Button>

                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      icon="contact_support"
                      onClick={() => setIsCorrectionModalOpen(true)}
                    >
                      Request Proof
                    </Button>

                    <Button
                      variant="danger"
                      size="sm"
                      icon="gavel"
                      onClick={() => setIsRejectModalOpen(true)}
                    >
                      Reject Artifact
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Reject Modal */}
      <Modal
        isOpen={isRejectModalOpen}
        onClose={() => setIsRejectModalOpen(false)}
        title="Reject Artifact Application"
        subtitle="Council Verification Discrepancy Notice"
      >
        <div className="flex flex-col gap-3">
          <p className="text-xs text-on-surface-variant">
            State reason for rejection. This will be logged on the artifact record:
          </p>
          <textarea
            rows={3}
            className="p-2 border border-outline-variant rounded text-xs w-full bg-surface-container-lowest"
            placeholder="e.g. Video proof does not demonstrate individual artisan handcrafting."
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button size="sm" variant="outline" onClick={() => setIsRejectModalOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" variant="danger" onClick={handleConfirmReject}>
              Confirm Rejection
            </Button>
          </div>
        </div>
      </Modal>

      {/* Request Correction Modal */}
      <Modal
        isOpen={isCorrectionModalOpen}
        onClose={() => setIsCorrectionModalOpen(false)}
        title="Request Supplementary Proof"
        subtitle="Artisan Evidence Inquiry"
      >
        <div className="flex flex-col gap-3">
          <p className="text-xs text-on-surface-variant">
            Specify the additional evidence or clarification needed from the artisan:
          </p>
          <textarea
            rows={3}
            className="p-2 border border-outline-variant rounded text-xs w-full bg-surface-container-lowest"
            placeholder="e.g. Please upload an unedited video clip showing the dye preparation."
            value={correctionNote}
            onChange={(e) => setCorrectionNote(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button size="sm" variant="outline" onClick={() => setIsCorrectionModalOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" variant="primary" onClick={handleConfirmCorrection}>
              Send Inquiry
            </Button>
          </div>
        </div>
      </Modal>
    </AdminLayout>
  );
}
