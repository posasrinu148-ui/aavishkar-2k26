import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ArtisanLayout from '../../components/layouts/ArtisanLayout';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import Icon from '../../components/common/Icon';
import QrCodeCard from '../../components/domain/QrCodeCard';
import { CardSkeleton } from '../../components/common/SkeletonLoader';
import { useApp } from '../../context/AppContext';

export default function ArtisanDashboardPage() {
  const navigate = useNavigate();
  const { currentArtisan, products, isLoading } = useApp();

  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'approved' | 'pending_review'
  const [selectedProductForCert, setSelectedProductForCert] = useState(null);
  const [selectedProductForEvidence, setSelectedProductForEvidence] = useState(null);

  // Products belonging to this artisan
  const artisanProducts = products.filter(p => p.artisanId === currentArtisan?.id);

  const filteredProducts = artisanProducts.filter(p => {
    if (activeFilter === 'all') return true;
    return p.status === activeFilter;
  });

  const approvedCount = artisanProducts.filter(p => p.status === 'approved').length;
  const pendingCount = artisanProducts.filter(p => p.status === 'pending_review').length;

  return (
    <ArtisanLayout>
      <div className="w-full flex flex-col gap-6">
        {/* Top Hero / Artisan Authority Card matching Stitch */}
        <section className="w-full bg-surface-container-lowest rounded-xl p-5 sm:p-6 border border-outline-variant/30 shadow-sm relative overflow-hidden">
          {/* Subtle watermark emblem in background */}
          <div className="absolute right-0 top-0 translate-x-10 -translate-y-8 w-64 h-64 opacity-[0.03] pointer-events-none text-primary">
            <svg fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 200 200">
              <circle cx="100" cy="100" r="90" strokeDasharray="4 4" />
              <circle cx="100" cy="100" r="70" />
              <circle cx="100" cy="100" r="30" />
              <path d="M100 10 V190 M10 100 H190" />
            </svg>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative z-10">
            {/* Identity Details */}
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-xl bg-surface-container-high p-2 flex items-center justify-center shrink-0 border border-outline-variant/30 relative">
                <Icon name="palette" size={28} className="text-secondary" />
                <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-primary flex items-center justify-center text-on-primary">
                  <Icon name="check" size={13} />
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-headline-lg text-xl sm:text-2xl text-primary font-medium">
                    {currentArtisan?.fullName || 'Master Artisan'}
                  </h1>
                  <Badge
                    status={currentArtisan?.status}
                    label={currentArtisan?.status === 'approved' ? 'Council Verified Artisan' : 'Application In Review'}
                  />
                </div>
                <p className="text-xs text-on-surface-variant mt-1">
                  Discipline: <strong className="text-on-surface">{currentArtisan?.craftType}</strong> • Cluster: {currentArtisan?.region}
                </p>
                <div className="flex items-center gap-3 mt-1.5 text-xs text-on-surface-variant font-code-data">
                  <span>Artisan ID: <strong className="text-primary">{currentArtisan?.maskedId}</strong></span>
                  <span>•</span>
                  <span>Registered: {currentArtisan?.memberSince || '2026'}</span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                variant="primary"
                size="sm"
                icon="add_circle"
                onClick={() => navigate('/artisan/products/new')}
              >
                Register New Product
              </Button>
            </div>
          </div>
        </section>

        {/* Milestone Progression Tracker matching Stitch */}
        <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl p-5 shadow-sm flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="font-headline-sm text-sm text-primary font-medium flex items-center gap-2">
              <Icon name="linear_scale" size={18} className="text-secondary" />
              Standard 5-Step Provenance Lifecycle
            </h3>
            <span className="text-[11px] font-code-data text-on-surface-variant">Council Audit Process</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1 text-center">
            <div className="p-2.5 rounded bg-emerald-50 border border-emerald-200 flex flex-col items-center">
              <span className="font-code-data text-[10px] text-emerald-800 font-bold uppercase">Step 01</span>
              <span className="text-xs font-semibold text-emerald-950 mt-0.5">Raw Sourcing</span>
              <span className="text-[10px] text-emerald-700">Artisan Weave/Clay</span>
            </div>
            <div className="p-2.5 rounded bg-emerald-50 border border-emerald-200 flex flex-col items-center">
              <span className="font-code-data text-[10px] text-emerald-800 font-bold uppercase">Step 02</span>
              <span className="text-xs font-semibold text-emerald-950 mt-0.5">Craft Creation</span>
              <span className="text-[10px] text-emerald-700">Photos & Video proof</span>
            </div>
            <div className="p-2.5 rounded bg-emerald-50 border border-emerald-200 flex flex-col items-center">
              <span className="font-code-data text-[10px] text-emerald-800 font-bold uppercase">Step 03</span>
              <span className="text-xs font-semibold text-emerald-950 mt-0.5">Finishing</span>
              <span className="text-[10px] text-emerald-700">Curing / Dye Bath</span>
            </div>
            <div className="p-2.5 rounded bg-amber-50 border border-amber-200 flex flex-col items-center">
              <span className="font-code-data text-[10px] text-amber-800 font-bold uppercase">Step 04</span>
              <span className="text-xs font-semibold text-amber-950 mt-0.5">Council Review</span>
              <span className="text-[10px] text-amber-700">Forensic Check</span>
            </div>
            <div className="p-2.5 rounded bg-surface-container-high border border-outline-variant/40 flex flex-col items-center col-span-2 sm:col-span-1">
              <span className="font-code-data text-[10px] text-on-surface-variant font-bold uppercase">Step 05</span>
              <span className="text-xs font-semibold text-primary mt-0.5">Certificate & QR</span>
              <span className="text-[10px] text-on-surface-variant">Public Verified</span>
            </div>
          </div>
        </div>

        {/* Product Catalog Section */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-headline-sm text-lg text-primary font-medium">
                Registered Artifacts & Batches ({artisanProducts.length})
              </h2>
              <p className="text-xs text-on-surface-variant">
                Manage your submitted products and view approved authenticity certificates.
              </p>
            </div>

            {/* Filter buttons */}
            <div className="flex items-center gap-1.5 bg-surface-container-high p-1 rounded-lg self-start">
              <button
                onClick={() => setActiveFilter('all')}
                className={`px-3 py-1 rounded text-xs font-label-md transition-colors ${
                  activeFilter === 'all'
                    ? 'bg-surface-container-lowest text-primary font-bold shadow-xs'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                All ({artisanProducts.length})
              </button>
              <button
                onClick={() => setActiveFilter('approved')}
                className={`px-3 py-1 rounded text-xs font-label-md transition-colors ${
                  activeFilter === 'approved'
                    ? 'bg-surface-container-lowest text-emerald-800 font-bold shadow-xs'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Approved ({approvedCount})
              </button>
              <button
                onClick={() => setActiveFilter('pending_review')}
                className={`px-3 py-1 rounded text-xs font-label-md transition-colors ${
                  activeFilter === 'pending_review'
                    ? 'bg-surface-container-lowest text-amber-800 font-bold shadow-xs'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                In Review ({pendingCount})
              </button>
            </div>
          </div>

          {/* Product Cards Grid */}
          {isLoading && filteredProducts.length === 0 ? (
            <CardSkeleton count={2} />
          ) : filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-slide-up">
              {filteredProducts.map((prod) => (
                <div
                  key={prod.id}
                  className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl p-4 flex flex-col justify-between gap-4 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                >
                  <div className="flex gap-3">
                    <img
                      src={prod.images?.[0] || 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=300&q=80'}
                      alt={prod.title}
                      className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-lg bg-surface-container shrink-0 border border-outline-variant/20"
                    />

                    <div className="flex flex-col flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <Badge status={prod.status} />
                        <span className="text-[11px] text-on-surface-variant font-code-data">
                          {prod.submissionDate}
                        </span>
                      </div>

                      <h3 className="font-semibold text-sm sm:text-base text-primary line-clamp-1 mt-1">
                        {prod.title}
                      </h3>

                      <p className="text-xs text-on-surface-variant line-clamp-2 mt-0.5 leading-relaxed">
                        {prod.description}
                      </p>

                      <div className="mt-2 flex items-center gap-2 text-xs font-code-data text-secondary">
                        {prod.verificationCode ? (
                          <span className="bg-surface-container px-2 py-0.5 rounded font-semibold">
                            Code: {prod.verificationCode}
                          </span>
                        ) : (
                          <span className="text-on-surface-variant text-[11px] italic">
                            Tag issuance pending approval
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Card Action Footer */}
                  <div className="pt-3 border-t border-outline-variant/20 flex items-center justify-between gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      icon="visibility"
                      onClick={() => setSelectedProductForEvidence(prod)}
                    >
                      Evidence ({prod.images?.length || 1} photos)
                    </Button>

                    {prod.status === 'approved' ? (
                      <Button
                        size="sm"
                        variant="primary"
                        icon="qr_code"
                        onClick={() => setSelectedProductForCert(prod)}
                      >
                        View Certificate & QR
                      </Button>
                    ) : (
                      <span className="text-xs text-amber-800 font-medium flex items-center gap-1">
                        <Icon name="hourglass_top" size={15} />
                        Awaiting Council Verification
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl p-8 text-center flex flex-col items-center justify-center gap-3">
              <Icon name="inventory_2" size={36} className="text-outline" />
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-primary">No products found in this filter</span>
                <span className="text-xs text-on-surface-variant mt-0.5">
                  Register your handmade craft artifact to submit evidence for certification.
                </span>
              </div>
              <Button
                variant="secondary"
                size="sm"
                icon="add_circle"
                onClick={() => navigate('/artisan/products/new')}
              >
                Register Product
              </Button>
            </div>
          )}
        </div>

        {/* Bottom Widgets Grid: Tag Inventory & Quick Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-on-surface-variant uppercase font-semibold">
              <span>Active Tag Certificates</span>
              <Icon name="qr_code_2" size={18} className="text-secondary" />
            </div>
            <div className="mt-2">
              <span className="font-headline-lg text-2xl text-primary font-bold">{approvedCount}</span>
              <span className="text-xs text-on-surface-variant block mt-0.5">Physical labels actively bound</span>
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-on-surface-variant uppercase font-semibold">
              <span>Pending Reviews</span>
              <Icon name="hourglass_empty" size={18} className="text-amber-700" />
            </div>
            <div className="mt-2">
              <span className="font-headline-lg text-2xl text-amber-800 font-bold">{pendingCount}</span>
              <span className="text-xs text-on-surface-variant block mt-0.5">In regional inspector queue</span>
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-on-surface-variant uppercase font-semibold">
              <span>Customer Verifications</span>
              <Icon name="sensors" size={18} className="text-emerald-700" />
            </div>
            <div className="mt-2">
              <span className="font-headline-lg text-2xl text-emerald-800 font-bold">22</span>
              <span className="text-xs text-on-surface-variant block mt-0.5">Scans across approved products</span>
            </div>
          </div>
        </div>
      </div>

      {/* Certificate & QR Code Modal */}
      {selectedProductForCert && (
        <Modal
          isOpen={!!selectedProductForCert}
          onClose={() => setSelectedProductForCert(null)}
          title="Official Authenticity Certificate & QR Code"
          subtitle={`Certificate: ${selectedProductForCert.certificateCode}`}
        >
          <div className="flex flex-col gap-4 items-center">
            <div className="w-full">
              <QrCodeCard
                verificationCode={selectedProductForCert.verificationCode}
                certificateCode={selectedProductForCert.certificateCode}
                title={selectedProductForCert.title}
              />
            </div>

            <div className="w-full bg-surface-container-low p-3 rounded-lg text-xs flex flex-col gap-1.5 border border-outline-variant/20">
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Artifact:</span>
                <span className="font-semibold text-primary">{selectedProductForCert.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Artisan:</span>
                <span className="font-semibold text-primary">{selectedProductForCert.artisanName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Approval Date:</span>
                <span className="font-code-data">{selectedProductForCert.approvalDate}</span>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => setSelectedProductForCert(null)}
            >
              Close
            </Button>
          </div>
        </Modal>
      )}

      {/* Evidence Viewer Modal */}
      {selectedProductForEvidence && (
        <Modal
          isOpen={!!selectedProductForEvidence}
          onClose={() => setSelectedProductForEvidence(null)}
          title={`Creation Evidence: ${selectedProductForEvidence.title}`}
          subtitle="Submitted photographic and video documentation"
          maxWidth="max-w-2xl"
        >
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {selectedProductForEvidence.images?.map((img, i) => (
                <div key={i} className="flex flex-col gap-1">
                  <img
                    src={img}
                    alt={`Evidence ${i + 1}`}
                    className="w-full h-28 object-cover rounded border border-outline-variant/30"
                  />
                  <span className="text-[10px] text-on-surface-variant text-center font-code-data">
                    Stage {i + 1} Proof
                  </span>
                </div>
              ))}
            </div>

            {selectedProductForEvidence.videoProof && (
              <div className="p-3 bg-surface-container-low rounded-lg border border-outline-variant/30 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded bg-primary text-on-primary flex items-center justify-center">
                    <Icon name="play_arrow" size={20} />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-primary">{selectedProductForEvidence.videoProof.title}</div>
                    <div className="text-[11px] text-on-surface-variant">
                      Recorded: {selectedProductForEvidence.videoProof.timestamp} • Duration: {selectedProductForEvidence.videoProof.duration}
                    </div>
                  </div>
                </div>
                <Badge status="approved" label="Verified Clip" />
              </div>
            )}

            <div className="flex justify-end pt-2">
              <Button variant="outline" size="sm" onClick={() => setSelectedProductForEvidence(null)}>
                Dismiss
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </ArtisanLayout>
  );
}
