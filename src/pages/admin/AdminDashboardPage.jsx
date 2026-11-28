import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/layouts/AdminLayout';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import Icon from '../../components/common/Icon';
import { TableRowSkeleton, StatSkeleton } from '../../components/common/SkeletonLoader';
import { useApp } from '../../context/AppContext';

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const {
    products,
    artisans,
    certificates,
    scanLogs,
    isLoading,
    adminApproveArtisan,
    adminRejectArtisan,
    adminRevokeCertificate
  } = useApp();

  // Active sub-tab
  const [activeQueueTab, setActiveQueueTab] = useState('products'); // 'products' | 'artisans' | 'scans'

  // Modal states for artisan rejection & cert revocation
  const [rejectArtisanModal, setRejectArtisanModal] = useState(null); // artisan object
  const [artisanRejectReason, setArtisanRejectReason] = useState('');

  const [revokeCertModal, setRevokeCertModal] = useState(null); // cert object
  const [certRevokeReason, setCertRevokeReason] = useState('');

  const pendingProducts = products.filter(p => p.status === 'pending_review');
  const pendingArtisans = artisans.filter(a => a.status === 'pending');
  const activeCertsCount = certificates.filter(c => c.status === 'active').length;
  const revokedCertsCount = certificates.filter(c => c.status === 'revoked').length;
  const suspiciousScans = scanLogs.filter(s => s.flaggedSuspicious);

  const handleConfirmArtisanReject = async () => {
    if (rejectArtisanModal) {
      await adminRejectArtisan(rejectArtisanModal.id, artisanRejectReason || 'Incomplete identity evidence.');
      setRejectArtisanModal(null);
      setArtisanRejectReason('');
    }
  };

  const handleConfirmCertRevoke = async () => {
    if (revokeCertModal) {
      await adminRevokeCertificate(revokeCertModal.certificateCode, certRevokeReason || 'Reported label tampering or physical counterfeit attempt.');
      setRevokeCertModal(null);
      setCertRevokeReason('');
    }
  };

  return (
    <AdminLayout>
      <div className="flex flex-col gap-6">
        {/* Title Header matching Stitch */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-outline-variant/30">
          <div>
            <div className="flex items-center gap-2 text-xs text-on-surface-variant font-code-data uppercase tracking-wider mb-1">
              <span>National Council Administration</span>
              <span>/</span>
              <span className="text-secondary font-semibold">Audit Console</span>
            </div>
            <h1 className="font-headline-lg text-2xl sm:text-3xl text-primary font-medium tracking-tight">
              Council Audit Console
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-surface-container-high rounded text-xs text-primary font-code-data">
              <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
              Verifier Node Active
            </span>
          </div>
        </div>

        {/* 4 Metric KPI Cards matching Stitch */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div
            onClick={() => setActiveQueueTab('products')}
            className={`p-4 rounded-xl border cursor-pointer transition-all ${
              activeQueueTab === 'products'
                ? 'bg-surface-container-lowest border-secondary ring-1 ring-secondary shadow-md'
                : 'bg-surface-container-lowest border-outline-variant/30 hover:border-outline'
            }`}
          >
            <div className="flex items-center justify-between text-xs text-on-surface-variant font-label-md uppercase">
              <span>Pending Products</span>
              <Icon name="inventory_2" size={18} className="text-secondary" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-headline-lg text-2xl sm:text-3xl text-primary font-bold">{pendingProducts.length}</span>
              <span className="text-xs text-amber-800 font-medium">Awaiting Inspection</span>
            </div>
          </div>

          <div
            onClick={() => setActiveQueueTab('artisans')}
            className={`p-4 rounded-xl border cursor-pointer transition-all ${
              activeQueueTab === 'artisans'
                ? 'bg-surface-container-lowest border-secondary ring-1 ring-secondary shadow-md'
                : 'bg-surface-container-lowest border-outline-variant/30 hover:border-outline'
            }`}
          >
            <div className="flex items-center justify-between text-xs text-on-surface-variant font-label-md uppercase">
              <span>Artisan ID Queue</span>
              <Icon name="how_to_reg" size={18} className="text-primary" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-headline-lg text-2xl sm:text-3xl text-primary font-bold">{pendingArtisans.length}</span>
              <span className="text-xs text-amber-800 font-medium">Applications</span>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-outline-variant/30 bg-surface-container-lowest">
            <div className="flex items-center justify-between text-xs text-on-surface-variant font-label-md uppercase">
              <span>Active Certificates</span>
              <Icon name="verified" size={18} className="text-emerald-700" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-headline-lg text-2xl sm:text-3xl text-emerald-800 font-bold">{activeCertsCount}</span>
              <span className="text-xs text-on-surface-variant">Authenticated</span>
            </div>
          </div>

          <div
            onClick={() => setActiveQueueTab('scans')}
            className={`p-4 rounded-xl border cursor-pointer transition-all ${
              activeQueueTab === 'scans'
                ? 'bg-surface-container-lowest border-error ring-1 ring-error shadow-md'
                : 'bg-surface-container-lowest border-outline-variant/30 hover:border-outline'
            }`}
          >
            <div className="flex items-center justify-between text-xs text-on-surface-variant font-label-md uppercase">
              <span>Suspicious Scans</span>
              <Icon name="warning" size={18} className="text-error" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-headline-lg text-2xl sm:text-3xl text-error font-bold">{suspiciousScans.length}</span>
              <span className="text-xs text-error font-medium">Flagged Events</span>
            </div>
          </div>
        </div>

        {/* Tab Selector for Queues */}
        <div className="flex items-center gap-2 border-b border-outline-variant/20 pt-2">
          <button
            onClick={() => setActiveQueueTab('products')}
            className={`pb-2.5 px-3 text-sm font-label-md font-medium transition-colors border-b-2 flex items-center gap-1.5 ${
              activeQueueTab === 'products'
                ? 'border-secondary text-secondary'
                : 'border-transparent text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <Icon name="inventory_2" size={17} />
            <span>Product Review Queue ({pendingProducts.length})</span>
          </button>

          <button
            onClick={() => setActiveQueueTab('artisans')}
            className={`pb-2.5 px-3 text-sm font-label-md font-medium transition-colors border-b-2 flex items-center gap-1.5 ${
              activeQueueTab === 'artisans'
                ? 'border-secondary text-secondary'
                : 'border-transparent text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <Icon name="how_to_reg" size={17} />
            <span>Artisan Identity Review ({pendingArtisans.length})</span>
          </button>

          <button
            onClick={() => setActiveQueueTab('scans')}
            className={`pb-2.5 px-3 text-sm font-label-md font-medium transition-colors border-b-2 flex items-center gap-1.5 ${
              activeQueueTab === 'scans'
                ? 'border-secondary text-secondary'
                : 'border-transparent text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <Icon name="warning" size={17} />
            <span>Scan Anomaly Alerts & Revocations</span>
          </button>
        </div>

        {/* QUEUE 1: Product Review Queue */}
        {activeQueueTab === 'products' && (
          <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl overflow-hidden shadow-sm flex flex-col animate-slide-up">
            <div className="p-4 bg-surface-container-low border-b border-outline-variant/20 flex items-center justify-between">
              <div>
                <h3 className="font-headline-sm text-base text-primary font-medium">
                  Pending Product Reviews
                </h3>
                <p className="text-xs text-on-surface-variant">
                  Inspect creation photographs, video proof, and material claims.
                </p>
              </div>
              <span className="text-xs text-on-surface-variant font-code-data font-semibold">
                {pendingProducts.length} Items in Queue
              </span>
            </div>

            {isLoading && pendingProducts.length === 0 ? (
              <TableRowSkeleton rows={3} cols={4} />
            ) : pendingProducts.length > 0 ? (
              <div className="divide-y divide-outline-variant/10">
                {pendingProducts.map((prod) => (
                  <div key={prod.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-surface-container-low/40 transition-colors">
                    <div className="flex items-start gap-3.5">
                      <img
                        src={prod.images?.[0] || 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=200&q=80'}
                        alt={prod.title}
                        className="w-16 h-16 object-cover rounded-lg border border-outline-variant/30 shrink-0 bg-surface-container"
                      />
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-sm sm:text-base text-primary">
                            {prod.title}
                          </h4>
                          <Badge status="pending_review" label="Pending Review" />
                        </div>
                        <div className="text-xs text-on-surface-variant mt-0.5">
                          Artisan: <strong className="text-primary">{prod.artisanName}</strong> • {prod.craftType} • {prod.claimedOrigin}
                        </div>
                        <div className="text-[11px] text-on-surface-variant font-code-data mt-1 flex items-center gap-2">
                          <span>Submitted: {prod.submissionDate}</span>
                          <span>•</span>
                          <span>{prod.images?.length || 1} Photos</span>
                          <span>•</span>
                          <span>Video Attached</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="secondary"
                        icon="verified"
                        onClick={() => navigate(`/admin/review/${prod.id}`)}
                      >
                        Inspect & Review
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-on-surface-variant flex flex-col items-center justify-center gap-2">
                <Icon name="check_circle" size={32} className="text-emerald-700" />
                <span className="font-semibold text-primary">No products pending inspection!</span>
                <span>All submitted products have been reviewed and processed.</span>
              </div>
            )}
          </div>
        )}

        {/* QUEUE 2: Artisan Identity Review Queue */}
        {activeQueueTab === 'artisans' && (
          <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl overflow-hidden shadow-sm flex flex-col">
            <div className="p-4 bg-surface-container-low border-b border-outline-variant/20 flex items-center justify-between">
              <div>
                <h3 className="font-headline-sm text-base text-primary font-medium">
                  Artisan Verification Queue
                </h3>
                <p className="text-xs text-on-surface-variant">
                  Verify artisan credentials and proof of identity.
                </p>
              </div>
            </div>

            <div className="divide-y divide-outline-variant/10">
              {artisans.map((art) => (
                <div key={art.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-surface-container-low/40 transition-colors">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center font-bold text-sm text-primary shrink-0">
                      {art.fullName.charAt(0)}
                    </div>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-sm text-primary">{art.fullName}</h4>
                        <Badge status={art.status} />
                      </div>
                      <div className="text-xs text-on-surface-variant mt-0.5">
                        Craft: <strong>{art.craftType}</strong> • Cluster: {art.region} • Phone: {art.phoneNumber}
                      </div>
                      <div className="text-[11px] text-on-surface-variant font-code-data mt-1 flex items-center gap-2">
                        <span>Masked ID: {art.maskedId}</span>
                        <span>•</span>
                        <span className="text-secondary underline cursor-pointer">
                          Doc: {art.idDocName}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {art.status === 'pending' ? (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setRejectArtisanModal(art)}
                        >
                          Reject
                        </Button>
                        <Button
                          size="sm"
                          variant="primary"
                          icon="check"
                          onClick={() => adminApproveArtisan(art.id)}
                        >
                          Approve Artisan
                        </Button>
                      </>
                    ) : art.status === 'approved' ? (
                      <span className="text-xs text-emerald-800 font-medium flex items-center gap-1">
                        <Icon name="check_circle" size={15} />
                        Approved Practitioner
                      </span>
                    ) : (
                      <span className="text-xs text-error font-medium flex items-center gap-1">
                        <Icon name="cancel" size={15} />
                        Rejected
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* QUEUE 3: Scan Anomaly Alerts & Revocations */}
        {activeQueueTab === 'scans' && (
          <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl overflow-hidden shadow-sm flex flex-col">
            <div className="p-4 bg-surface-container-low border-b border-outline-variant/20 flex items-center justify-between">
              <div>
                <h3 className="font-headline-sm text-base text-primary font-medium flex items-center gap-2">
                  <Icon name="warning" size={18} className="text-error" />
                  Scan Anomaly & Revocation Console
                </h3>
                <p className="text-xs text-on-surface-variant">
                  Real-time duplicate scan velocity tracking and certificate revocation.
                </p>
              </div>
            </div>

            {/* Scan Logs Table matching Stitch */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-surface-container-high/60 text-on-surface-variant font-label-md border-b border-outline-variant/20 uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4">Time</th>
                    <th className="py-3 px-4">Code / Tag UID</th>
                    <th className="py-3 px-4">Product Title</th>
                    <th className="py-3 px-4">Location</th>
                    <th className="py-3 px-4">Method</th>
                    <th className="py-3 px-4">Status / Alert</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/10 text-on-surface">
                  {scanLogs.map((log) => (
                    <tr key={log.id} className={log.flaggedSuspicious ? 'bg-red-50/50' : 'hover:bg-surface-container-low/40'}>
                      <td className="py-3 px-4 font-code-data text-on-surface-variant">{log.timestamp}</td>
                      <td className="py-3 px-4 font-code-data font-bold text-primary">{log.productCode}</td>
                      <td className="py-3 px-4 font-medium">{log.productTitle}</td>
                      <td className="py-3 px-4 text-on-surface-variant">{log.location}</td>
                      <td className="py-3 px-4 uppercase font-code-data">{log.scanMethod}</td>
                      <td className="py-3 px-4">
                        {log.flaggedSuspicious ? (
                          <div className="flex flex-col">
                            <span className="text-xs font-bold text-error flex items-center gap-1">
                              <Icon name="warning" size={14} />
                              Suspicious Velocity
                            </span>
                            <span className="text-[10px] text-red-700 leading-tight">
                              {log.warningDetail}
                            </span>
                          </div>
                        ) : (
                          <span className="text-emerald-800 font-medium">Normal Pattern</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {log.productCode && log.productCode !== 'REVOKED' && (
                          <Button
                            size="sm"
                            variant="danger"
                            className="text-xs py-0.5 px-2"
                            onClick={() => {
                              const cert = certificates.find(c => c.qrPayloadUrl?.includes(log.productCode) || c.certificateCode === log.productCode);
                              setRevokeCertModal(cert || { certificateCode: log.productCode, productTitle: log.productTitle });
                            }}
                          >
                            Revoke
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Reject Artisan Modal */}
      {rejectArtisanModal && (
        <Modal
          isOpen={!!rejectArtisanModal}
          onClose={() => setRejectArtisanModal(null)}
          title={`Reject Application: ${rejectArtisanModal.fullName}`}
          subtitle="Council Audit Discrepancy Note"
        >
          <div className="flex flex-col gap-3">
            <p className="text-xs text-on-surface-variant">
              Provide an official reason for rejecting this artisan application:
            </p>
            <textarea
              rows={3}
              className="p-2 border border-outline-variant rounded text-xs w-full bg-surface-container-lowest"
              placeholder="e.g. Identity document unreadable or mismatched cluster address."
              value={artisanRejectReason}
              onChange={(e) => setArtisanRejectReason(e.target.value)}
            />
            <div className="flex justify-end gap-2 pt-2">
              <Button size="sm" variant="outline" onClick={() => setRejectArtisanModal(null)}>
                Cancel
              </Button>
              <Button size="sm" variant="danger" onClick={handleConfirmArtisanReject}>
                Confirm Rejection
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Revoke Certificate Modal */}
      {revokeCertModal && (
        <Modal
          isOpen={!!revokeCertModal}
          onClose={() => setRevokeCertModal(null)}
          title="Revoke Certificate of Authenticity"
          subtitle={`Certificate: ${revokeCertModal.certificateCode}`}
        >
          <div className="flex flex-col gap-3">
            <div className="p-3 bg-red-50 border border-red-200 text-red-900 rounded text-xs flex items-start gap-2">
              <Icon name="error" size={16} className="text-error shrink-0 mt-0.5" />
              <div>
                <strong>Warning:</strong> Revoking will permanently invalidate the verification URL for this artifact. Anyone scanning this QR tag will be alerted to counterfeit suspicion.
              </div>
            </div>

            <textarea
              rows={3}
              className="p-2 border border-outline-variant rounded text-xs w-full bg-surface-container-lowest"
              placeholder="State reason for revocation (e.g. Physical tamper seal reported damaged, unauthorized label duplication detected)."
              value={certRevokeReason}
              onChange={(e) => setCertRevokeReason(e.target.value)}
            />

            <div className="flex justify-end gap-2 pt-2">
              <Button size="sm" variant="outline" onClick={() => setRevokeCertModal(null)}>
                Cancel
              </Button>
              <Button size="sm" variant="danger" onClick={handleConfirmCertRevoke}>
                Confirm Revocation
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </AdminLayout>
  );
}
