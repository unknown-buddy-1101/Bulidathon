import { useState } from 'react';
import { FileBadge2, Printer, Search, CheckCircle2 } from 'lucide-react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../firebase';
import { useCodeArena } from '../../context/CodeArenaContext';

export default function CodeArenaCertificates() {
  const { certificates } = useCodeArena();
  const [verifyCode, setVerifyCode] = useState('');
  const [verifiedCert, setVerifiedCert] = useState(null);
  const [verifyMsg, setVerifyMsg] = useState('');

  const handleVerify = async (e) => {
    e.preventDefault();
    setVerifyMsg('');
    setVerifiedCert(null);
    const code = verifyCode.trim();
    if (!code) return;

    const localMatch = certificates.find((c) => c.certificateCode === code);
    if (localMatch) {
      setVerifiedCert(localMatch);
      return;
    }

    try {
      const q = query(
        collection(db, 'codearena_certificates'),
        where('certificateCode', '==', code)
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        setVerifiedCert({ id: snap.docs[0].id, ...snap.docs[0].data() });
      } else {
        setVerifyMsg('No certificate found with that ID.');
      }
    } catch {
      setVerifyMsg('Could not verify certificate ID.');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2">
          <FileBadge2 className="w-5 h-5" style={{ color: 'var(--ds-primary)' }} />
          Certificates &amp; Verification
        </h1>
        <p className="text-xs mt-0.5" style={{ color: 'var(--ds-text-muted)' }}>
          Earned by completing official Learning Paths or verified coding milestones (never from XP alone).
        </p>
      </div>

      {/* Certificate Verification Lookup */}
      <form
        onSubmit={handleVerify}
        className="rounded-2xl p-4 border flex flex-col sm:flex-row gap-2"
        style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-2.5 opacity-50" />
          <input
            value={verifyCode}
            onChange={(e) => setVerifyCode(e.target.value)}
            placeholder="Verify Certificate ID (e.g. DS-CA-PYTH-...)"
            className="w-full pl-9 pr-3 py-2 rounded-xl border text-xs"
            style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
          style={{ backgroundColor: 'var(--ds-primary)' }}
        >
          Verify
        </button>
      </form>

      {verifyMsg && <p className="text-xs text-rose-400">{verifyMsg}</p>}
      {verifiedCert && (
        <div className="p-4 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 text-xs flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <div>
            <p className="font-bold">
              Valid Certificate: {verifiedCert.title}
            </p>
            <p>
              Awarded to <strong>{verifiedCert.studentName}</strong> on {verifiedCert.issuedAt} · ID:{' '}
              <code>{verifiedCert.certificateCode}</code>
            </p>
          </div>
        </div>
      )}

      {/* Earned Certificates */}
      {certificates.length === 0 ? (
        <div
          className="rounded-2xl p-10 border text-center text-xs"
          style={{
            backgroundColor: 'var(--ds-surface)',
            borderColor: 'var(--ds-border)',
            color: 'var(--ds-text-muted)',
          }}
        >
          Complete an official Learning Path to earn your first verifiable certificate.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {certificates.map((cert) => (
            <div
              key={cert.id}
              className="rounded-2xl p-6 border space-y-3"
              style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-primary)' }}
            >
              <span className="text-[10px] uppercase tracking-widest font-bold" style={{ color: 'var(--ds-primary)' }}>
                DevSphere CodeArena Certificate
              </span>
              <h2 className="text-lg font-bold">{cert.title}</h2>
              <p className="text-xs">
                Awarded to <strong>{cert.studentName}</strong>
              </p>
              <p className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                Issued: {cert.issuedAt} · ID: <code>{cert.certificateCode}</code>
              </p>
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer"
                style={{ borderColor: 'var(--ds-border)' }}
              >
                <Printer className="w-3.5 h-3.5" />
                Download / Print PDF
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
