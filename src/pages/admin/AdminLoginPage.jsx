import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Icon from '../../components/common/Icon';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useApp } from '../../context/AppContext';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const { loginAdmin } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please enter your council email and password.');
      return;
    }

    setError('');
    setIsLoading(true);

    try {
      await loginAdmin(email.trim(), password);
      setIsLoading(false);
      navigate('/admin/dashboard');
    } catch (err) {
      setIsLoading(false);
      setError(err.message || 'Invalid council administrator credentials.');
    }
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col justify-between text-on-surface">
      {/* Top minimal header */}
      <header className="h-16 px-6 flex items-center justify-between border-b border-outline-variant/30 bg-surface-container-lowest">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary text-on-primary flex items-center justify-center shadow-xs">
            <Icon name="shield" size={18} className="text-secondary-fixed" />
          </div>
          <span className="font-headline-sm text-sm sm:text-base text-primary font-medium tracking-tight">
            NATIONAL CRAFT REGISTRY
          </span>
        </Link>
        <Link
          to="/"
          className="text-xs text-on-surface-variant hover:text-primary flex items-center gap-1 font-medium transition-colors"
        >
          <Icon name="arrow_back" size={14} />
          <span>Public Verification</span>
        </Link>
      </header>

      {/* Main Login Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col gap-6 animate-slide-up">
          <div className="flex flex-col items-center text-center gap-2">
            <div className="w-12 h-12 rounded-xl bg-primary text-on-primary flex items-center justify-center shadow-xs">
              <Icon name="admin_panel_settings" size={26} className="text-secondary-fixed" />
            </div>
            <h1 className="font-headline-sm text-xl text-primary font-medium tracking-tight">
              Council Verifier Access
            </h1>
            <p className="text-xs text-on-surface-variant">
              Authorized inspection desk & certificate minting authority.
            </p>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-error flex items-start gap-2 animate-fade-in">
              <Icon name="error" size={16} className="text-error shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input
              label="Council Email"
              type="email"
              required
              placeholder="e.g. inspector@craftregistry.org"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="text-xs"
            />

            <Input
              label="Password"
              type="password"
              required
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="text-xs"
            />

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                loading={isLoading}
                className="w-full justify-center text-xs py-2.5 font-label-md"
              >
                Sign In to Council Command
              </Button>
            </div>
          </form>

          <div className="pt-4 border-t border-outline-variant/20 flex items-center justify-center gap-2 text-[11px] text-on-surface-variant font-code-data">
            <Icon name="lock" size={13} className="text-secondary" />
            <span>Audit Logging Active • Role-Based Security</span>
          </div>
        </div>
      </main>

      {/* Minimal Footer */}
      <footer className="py-4 text-center text-[11px] text-on-surface-variant border-t border-outline-variant/20 bg-surface-container-low">
        National Council for Handcraft Authenticity & Provenance Infrastructure
      </footer>
    </div>
  );
}
