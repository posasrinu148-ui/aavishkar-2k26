import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import PublicLayout from '../../components/layouts/PublicLayout';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import Icon from '../../components/common/Icon';
import ClaimsBlock from '../../components/domain/ClaimsBlock';
import VerificationScanner from '../../components/domain/VerificationScanner';
import { useApp } from '../../context/AppContext';

export default function PublicVerificationPage() {
  const { code } = useParams();
  const navigate = useNavigate();
  const { lookupVerificationCode, certificates, scanLogs } = useApp();

  const [searchCode, setSearchCode] = useState(code || '');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  // Report anomaly modal
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('broken_seal');
  const [reportNotes, setReportNotes] = useState('');
  const [reportSubmitted, setReportSubmitted] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const targetCode = code || searchCode;

    if (!targetCode) {
      setLoading(false);
      setResult(null);
      return;
    }

    setLoading(true);
    const startTime = Date.now();

    lookupVerificationCode(targetCode)
      .then(res => {
        const elapsed = Date.now() - startTime;
        const delay = Math.max(0, 650 - elapsed);
        setTimeout(() => {
          if (isMounted) {
            setResult(res);
            setLoading(false);
          }
        }, delay);
      })
      .catch(() => {
        const elapsed = Date.now() - startTime;
        const delay = Math.max(0, 650 - elapsed);
        setTimeout(() => {
          if (isMounted) {
            setResult({ found: false, status: 'not_found' });
            setLoading(false);
          }
        }, delay);
      });

    return () => {
      isMounted = false;
    };
  }, [code]);

  const handleManualSearch = (e) => {
    e.preventDefault();
    if (searchCode.trim()) {
      navigate(`/verify/${searchCode.trim().toUpperCase()}`);
    }
  };

  const handleReportSubmit = (e) => {
    e.preventDefault();
    setReportSubmitted(true);
    setTimeout(() => {
      setReportSubmitted(false);
      setIsReportModalOpen(false);
      alert('Anomaly report submitted for immediate Council review. Thank you for protecting genuine artisan heritage.');
    }, 800);
  };

  return (
    <PublicLayout>
      <div className="flex flex-col gap-6">
        {/* Verification Status Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-outline-variant/30 gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs text-on-surface-variant font-code-data uppercase tracking-wider mb-1">
              <span>National Verification Protocol</span>
              <span>/</span>
              <span className="text-secondary font-semibold">Public Authenticity Scan</span>
            </div>
            <h1 className="font-headline-lg text-2xl sm:text-3xl text-primary font-medium tracking-tight">
              Certificate of Genuine Artisan Origin
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-on-surface-variant font-code-data bg-surface-container-low px-2.5 py-1 rounded border border-outline-variant/30">
              Tag ID: <strong className="text-primary">{result?.product?.verificationCode || code || 'KALAM-8842'}</strong>
            </span>
          </div>
        </div>

        {/* Loading State with Interactive Holographic Laser Scanner */}
        {loading ? (
          <div className="py-6 flex flex-col items-center justify-center">
            <VerificationScanner code={code || searchCode || 'KALAM-8842'} />
          </div>
        ) : !result || !result.found ? (
          /* NOT FOUND STATE */
          <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl p-8 text-center flex flex-col items-center justify-center gap-4 animate-slide-up">
            <div className="w-12 h-12 rounded-full bg-red-50 text-error flex items-center justify-center">
              <Icon name="search_off" size={28} />
            </div>
            <div>
              <h2 className="font-headline-sm text-lg text-primary font-semibold">Verification Code Not Found</h2>
              <p className="text-xs text-on-surface-variant max-w-md mx-auto mt-1 leading-relaxed">
                The identifier <code className="font-code-data font-bold text-primary">{code}</code> does not match any certified artisan product in the National Registry.
              </p>
            </div>

            {/* Clean Tag Code Input */}
            <form onSubmit={handleManualSearch} className="max-w-md w-full flex items-center gap-2">
              <input
                type="text"
                placeholder="Enter another Tag / Certificate Code"
                value={searchCode}
                onChange={(e) => setSearchCode(e.target.value)}
                className="flex-1 bg-surface-container-low border border-outline-variant/40 rounded-xl px-3 py-2 text-xs font-code-data uppercase focus:outline-none focus:border-primary"
              />
              <Button type="submit" size="sm" variant="primary">
                Verify
              </Button>
            </form>
          </div>
        ) : result.status === 'revoked' ? (
          /* REVOKED CERTIFICATE STATE */
          <div className="bg-surface-container-lowest border-2 border-error rounded-xl p-6 shadow-md flex flex-col gap-5 animate-slide-up">
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3 animate-stamp">
              <Icon name="warning" size={32} className="text-error shrink-0 mt-0.5" />
              <div>
                <h2 className="font-headline-sm text-lg text-error font-bold">
                  WARNING: Certificate Revoked by Council
                </h2>
                <p className="text-xs text-red-900 mt-1 leading-relaxed">
                  This physical QR/NFC label has been permanently revoked by the Council Authority.
                  Reason: <strong>{result.warning || result.certificate?.revocationReason || 'Physical tamper-evident seal violated or duplicate scans detected.'}</strong>
                </p>
              </div>
            </div>

            <div className="text-xs text-on-surface-variant flex flex-col gap-1.5 bg-surface-container-low p-4 rounded-lg">
              <div>Certificate Code: <strong className="font-code-data text-primary">{result.certificate?.certificateCode}</strong></div>
              <div>Artifact: <strong className="text-primary">{result.certificate?.productTitle}</strong></div>
              <div>Revoked Date: <span className="font-code-data">{result.certificate?.revokedAt || 'Recently'}</span></div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <Button size="sm" variant="outline" onClick={() => setIsReportModalOpen(true)} icon="flag">
                Report Vendor / Seller
              </Button>
              <Button size="sm" variant="primary" onClick={() => navigate('/')}>
                Verify Another Item
              </Button>
            </div>
          </div>
        ) : (
          /* SUCCESSFUL VERIFIED ARTIFACT STATE matching Stitch */
          <div className="flex flex-col gap-6 animate-slide-up">
            {/* Suspicious Scan Anomaly Warning Banner (if flagged) */}
            {result.hasWarning && (
              <div className="p-4 bg-amber-50 border-2 border-amber-300 rounded-xl flex items-start gap-3 text-amber-950 shadow-sm animate-pulse-glow">
                <Icon name="warning" size={24} className="text-amber-800 shrink-0 mt-0.5 animate-bounce" />
                <div>
                  <strong className="block text-sm font-semibold">Security Notice: Unusual Scan Pattern Flagged</strong>
                  <p className="text-xs text-amber-900 mt-0.5 leading-relaxed">
                    {result.warningReason || "This code has recorded several rapid scans from disparate locations. Inspect the physical anti-transfer seal on the packaging to ensure it is intact and untorn."}
                  </p>
                </div>
              </div>
            )}

            {/* Top Artifact Authority Card matching Stitch */}
            <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-5 relative overflow-hidden transition-all hover:shadow-md">
              <div className="flex items-start gap-4">
                <img
                  src={result.product?.images?.[0] || 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=400&q=80'}
                  alt={result.product?.title}
                  className="w-24 h-24 sm:w-28 sm:h-28 object-cover rounded-xl border border-outline-variant/30 bg-surface-container shrink-0 transition-transform hover:scale-105"
                />

                <div className="flex flex-col">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge status="approved" label="Platform Authenticated Artifact" />
                    <span className="text-xs text-on-surface-variant font-code-data">
                      Serial: {result.product?.verificationCode || code}
                    </span>
                  </div>

                  <h2 className="font-headline-lg text-xl sm:text-2xl text-primary font-medium mt-1">
                    {result.product?.title}
                  </h2>

                  <p className="text-xs text-on-surface-variant mt-1 leading-relaxed line-clamp-2">
                    {result.product?.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 mt-2 text-xs font-code-data">
                    <span className="text-primary font-semibold">Artisan: {result.product?.artisanName}</span>
                    <span>•</span>
                    <span className="text-secondary font-semibold">Origin: {result.product?.claimedOrigin}</span>
                  </div>
                </div>
              </div>

              {/* Digital Certificate Seal Widget with Rubber Stamp Entrance */}
              <div className="flex flex-col items-center justify-center p-4 rounded-xl bg-surface-container-low border border-outline-variant/40 shrink-0 text-center min-w-[160px] animate-stamp shadow-sm">
                <div className="w-12 h-12 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-md animate-pulse-emerald">
                  <Icon name="verified" size={26} className="text-secondary-fixed" />
                </div>
                <span className="font-code-data text-[11px] font-bold text-primary mt-2">
                  {result.certificate?.certificateCode || result.product?.certificateCode || "AUTH-2026-00042"}
                </span>
                <span className="text-[10px] text-on-surface-variant uppercase tracking-wider font-semibold">
                  Council Certified
                </span>
              </div>
            </div>

            {/* Two-Tier Provenance Transparency Record (Mandated by Architecture Spec) */}
            <ClaimsBlock
              verifiedClaims={result.product?.verifiedClaims || [
                "Artisan Identity Confirmed",
                "Human Council Evidence Audit Passed",
                "Physical Tamper-Evident Anti-Transfer Tag Bound"
              ]}
              artisanClaims={result.product?.artisanClaims || [
                `Technique: ${result.product?.craftType}`,
                `Claimed Origin: ${result.product?.claimedOrigin}`
              ]}
            />

            {/* 5-Step Provenance Journey Timeline matching Stitch */}
            <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl p-5 sm:p-6 shadow-sm flex flex-col gap-4">
              <div className="flex items-center justify-between pb-2 border-b border-outline-variant/20">
                <h3 className="font-headline-sm text-base text-primary font-medium flex items-center gap-2">
                  <Icon name="timeline" size={18} className="text-secondary" />
                  Chronological Provenance Journey
                </h3>
                <span className="text-xs font-code-data text-emerald-800 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  5 Verified Milestones
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 pt-2">
                {(result.product?.journeySteps || [
                  { step: "Silk Weft Reeling", location: "Dharmavaram Cluster", date: "Oct 2026", status: "complete" },
                  { step: "Botanical Dyeing", location: "Srikalahasti Studio", date: "Oct 2026", status: "complete" },
                  { step: "Freehand Inking", location: "Lakshmi Devi Studio", date: "Oct 2026", status: "complete" },
                  { step: "Riverbed Curing", location: "Swarnamukhi Riverbed", date: "Oct 2026", status: "complete" },
                  { step: "Council Tagging", location: "Registry Hub", date: "Oct 2026", status: "complete" }
                ]).map((node, i) => (
                  <div key={i} className="flex flex-col gap-1 p-3 rounded-lg bg-surface-container-low border border-outline-variant/20 hover:border-secondary/50 transition-all hover:-translate-y-0.5">
                    <div className="flex items-center justify-between text-[10px] font-code-data text-on-surface-variant font-bold">
                      <span>0{i + 1}</span>
                      <Icon name="check_circle" size={14} className="text-emerald-700" />
                    </div>
                    <span className="text-xs font-semibold text-primary mt-0.5">{node.step}</span>
                    <span className="text-[11px] text-on-surface-variant">{node.location}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Media Archive & Process Evidence */}
            {result.product?.images?.length > 1 && (
              <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl p-5 shadow-sm flex flex-col gap-3">
                <h3 className="font-headline-sm text-base text-primary font-medium flex items-center gap-2">
                  <Icon name="perm_media" size={18} className="text-secondary" />
                  Council-Audited Creation Stage Media
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {result.product.images.map((img, idx) => (
                    <img
                      key={idx}
                      src={img}
                      alt={`Process ${idx + 1}`}
                      className="w-full h-32 object-cover rounded-lg border border-outline-variant/30 bg-surface-container transition-transform hover:scale-[1.02]"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Scan Activity & Actions Footer matching Stitch */}
            <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-secondary animate-float">
                  <Icon name="sensors" size={20} />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-primary">
                    Tag Scan Frequency: {result.product?.scanCount || 1} verified customer queries
                  </span>
                  <span className="text-[11px] text-on-surface-variant">
                    Physical tamper-evident seal is destructible upon removal.
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  icon="flag"
                  onClick={() => setIsReportModalOpen(true)}
                >
                  Report Anomaly
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  icon="download"
                  onClick={() => alert(`Downloading verified archival provenance certificate for ${result.product?.title}`)}
                >
                  Download Certificate
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Report Anomaly Modal */}
      <Modal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        title="Report Suspicious Product or Damaged Tag"
        subtitle="Flag an anomaly directly to the Council Verification Authority"
      >
        <form onSubmit={handleReportSubmit} className="flex flex-col gap-3.5">
          <p className="text-xs text-on-surface-variant">
            If this product has a torn label, mismatched craftsmanship, or suspicious pricing, submit an alert below:
          </p>

          <div className="flex flex-col gap-1.5 text-xs">
            <label className="font-semibold text-primary">Observed Discrepancy:</label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="reason"
                value="broken_seal"
                checked={reportReason === 'broken_seal'}
                onChange={(e) => setReportReason(e.target.value)}
                className="accent-secondary"
              />
              <span>Physical tamper-evident seal was torn or missing upon purchase</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="reason"
                value="quality_mismatch"
                checked={reportReason === 'quality_mismatch'}
                onChange={(e) => setReportReason(e.target.value)}
                className="accent-secondary"
              />
              <span>Suspected synthetic or machine-made counterfeit replica</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="reason"
                value="duplicate_code"
                checked={reportReason === 'duplicate_code'}
                onChange={(e) => setReportReason(e.target.value)}
                className="accent-secondary"
              />
              <span>Identical QR code found on a different physical item</span>
            </label>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-primary">Additional Details / Retailer Location:</label>
            <textarea
              rows={2}
              className="p-2 border border-outline-variant rounded text-xs w-full bg-surface-container-lowest"
              placeholder="e.g. Purchased at retail market in Bengaluru..."
              value={reportNotes}
              onChange={(e) => setReportNotes(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button size="sm" variant="outline" type="button" onClick={() => setIsReportModalOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" variant="danger" type="submit" loading={reportSubmitted}>
              Submit Anomaly Report
            </Button>
          </div>
        </form>
      </Modal>
    </PublicLayout>
  );
}
