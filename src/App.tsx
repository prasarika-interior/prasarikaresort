import React, { useState, useEffect, useCallback } from 'react';
import { X, Lock, Eye, EyeOff } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { ResortContent } from './types/resort';
import { DEFAULT_RESORT_CONTENT } from './data/defaultContent';
import {
  ADMIN_EMAIL,
  loadLocalContent,
  saveLocalContent,
  mergeWithDefaults,
  loadResortContentFromCloud,
  saveChangedSectionsToCloud,
  subscribeAuthState,
  signInAdminWithGoogle,
  signOutAdmin,
  testConnection,
} from './lib/firebase';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ResortSections } from './components/ResortSections';
import { Footer } from './components/Footer';
import { AdminPanel } from './components/AdminPanel';
import { ErrorBoundary } from './components/ErrorBoundary';

const ADMIN_PASSCODE = '1234';

function ResortApp() {
  const [content, setContent] = useState<ResortContent>(() => loadLocalContent());
  const [lastCloudSnapshot, setLastCloudSnapshot] = useState<ResortContent | null>(null);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [selectedRoomHint, setSelectedRoomHint] = useState('');

  // Legal popup modal
  const [legalModal, setLegalModal] = useState<'terms' | 'privacy' | null>(null);

  // Admin password gate & panel state
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);

  // Initial Firebase connectivity check + public cloud content load
  useEffect(() => {
    let active = true;
    const unsubscribe = subscribeAuthState((user) => {
      if (active) setAuthUser(user);
    });

    (async () => {
      await testConnection();
      try {
        const cloudPartial = await loadResortContentFromCloud();
        if (active && cloudPartial) {
          const merged = mergeWithDefaults(cloudPartial);
          setContent(merged);
          setLastCloudSnapshot(merged);
          saveLocalContent(merged);
        }
      } catch {
        // Silently retain localStorage/default resort content for visitors
      }
    })();

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // ESC closes open modals
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (legalModal) setLegalModal(null);
        else if (isPasswordModalOpen) setIsPasswordModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [legalModal, isPasswordModalOpen]);

  const scrollToSection = useCallback((sectionId: string) => {
    if (sectionId === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleReserveRoom = useCallback(
    (roomName: string) => {
      setSelectedRoomHint(roomName);
      scrollToSection('contact');
    },
    [scrollToSection]
  );

  const handleOpenAdmin = () => {
    if (isAdminUnlocked) {
      setIsAdminPanelOpen(true);
    } else {
      setPasswordInput('');
      setPasswordError('');
      setIsPasswordModalOpen(true);
    }
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput.trim() === ADMIN_PASSCODE) {
      setIsAdminUnlocked(true);
      setIsPasswordModalOpen(false);
      setIsAdminPanelOpen(true);
      setPasswordInput('');
      setPasswordError('');
    } else {
      setPasswordError('Incorrect password. Please try again.');
    }
  };

  const handleLockAdmin = () => {
    setIsAdminPanelOpen(false);
    setIsAdminUnlocked(false);
  };

  const handleSaveContent = async (
    nextContent: ResortContent
  ): Promise<{ savedCloud: boolean; savedLocal: boolean; message: string }> => {
    const savedLocal = saveLocalContent(nextContent);
    setContent(nextContent);

    const isCloudAdmin =
      Boolean(authUser?.emailVerified) &&
      authUser?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

    if (isCloudAdmin) {
      try {
        const count = await saveChangedSectionsToCloud(nextContent, lastCloudSnapshot);
        setLastCloudSnapshot(nextContent);
        return {
          savedCloud: true,
          savedLocal,
          message:
            count > 0
              ? `Saved permanently to Firebase Cloud (${count} updated section${count === 1 ? '' : 's'}) and browser storage.`
              : 'All changes are already up to date in Firebase Cloud and browser storage.',
        };
      } catch (err) {
        return {
          savedCloud: false,
          savedLocal,
          message: savedLocal
            ? `Saved locally in this browser. Cloud sync note: ${
                err instanceof Error ? err.message : 'Unable to reach Firebase Cloud.'
              }`
            : 'Could not save changes. Try smaller uploaded photos or use image URLs.',
        };
      }
    }

    return {
      savedCloud: false,
      savedLocal,
      message: savedLocal
        ? 'Changes saved permanently in this browser. Click "Connect Firebase Cloud" to sync across all devices.'
        : 'Storage limit reached. Try using image URLs instead of large uploaded photos.',
    };
  };

  const handleResetDefaults = () => {
    setContent(DEFAULT_RESORT_CONTENT);
  };

  const handleConnectCloud = async () => {
    const user = await signInAdminWithGoogle();
    if (!user.emailVerified || user.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
      await signOutAdmin();
      throw new Error(`Please sign in with the resort owner email (${ADMIN_EMAIL}).`);
    }
    setAuthUser(user);
  };

  const handleDisconnectCloud = async () => {
    await signOutAdmin();
    setAuthUser(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F0] text-[#14231A]">
      <Header
        topBar={content.topbar}
        onNavigate={scrollToSection}
        onOpenAdmin={handleOpenAdmin}
        isAdminUnlocked={isAdminUnlocked}
      />

      <main className="flex-1">
        <HeroSection
          hero={content.hero}
          onReserveClick={() => scrollToSection('contact')}
          onExploreClick={() => scrollToSection('retreat')}
        />

        <ResortSections
          content={content}
          onReserveRoom={handleReserveRoom}
          selectedRoomHint={selectedRoomHint}
          onClearRoomHint={() => setSelectedRoomHint('')}
        />
      </main>

      <Footer
        contact={content.contact}
        onNavigate={scrollToSection}
        onOpenLegal={(type) => setLegalModal(type)}
      />

      {/* Legal Popup Modal (Terms & Conditions / Privacy Policy) */}
      {legalModal && (
        <div
          className="fixed inset-0 z-50 bg-[#050C08]/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[84vh] bg-[#FDFBF7] border border-[#D4AF5A]/50 shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#0F2418] text-[#FDFBF7] px-6 py-4 flex items-center justify-between border-b border-[#D4AF5A]/25">
              <h2 className="font-serif text-2xl sm:text-3xl tracking-wide">
                {legalModal === 'terms'
                  ? content.legal.termsTitle
                  : content.legal.privacyTitle}
              </h2>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="Close modal"
                className="p-1.5 text-[#D8D1C2] hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 sm:p-8 overflow-y-auto luxury-scroll text-sm sm:text-[15px] text-[#2F4136] leading-[1.8] whitespace-pre-line">
              {legalModal === 'terms'
                ? content.legal.termsText
                : content.legal.privacyText}
            </div>
            <div className="px-6 py-4 border-t border-[#E5DBCA] bg-[#FAF7F0] flex justify-end">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="px-6 py-2 bg-[#0F2418] hover:bg-[#1E442E] text-[#FAF7F0] text-xs font-medium tracking-[0.12em] cursor-pointer"
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Password Modal */}
      {isPasswordModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#050C08]/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Admin Login"
          onClick={() => setIsPasswordModalOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-[#FDFBF7] border border-[#D4AF5A]/60 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#0F2418] px-6 py-5 text-center border-b border-[#D4AF5A]/25 relative">
              <button
                type="button"
                onClick={() => setIsPasswordModalOpen(false)}
                aria-label="Close login modal"
                className="absolute right-4 top-4 text-[#D8D1C2] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="w-11 h-11 mx-auto mb-2.5 border border-[#D4AF5A]/60 flex items-center justify-center text-[#E5C982]">
                <Lock className="w-5 h-5" />
              </div>
              <h2 className="font-serif text-2xl text-[#FDFBF7]">
                Admin Access
              </h2>
              <p className="text-xs text-[#D8D1C2] mt-1">
                Enter your password to manage Prasarika Resort.
              </p>
            </div>

            <form onSubmit={handlePasswordSubmit} className="p-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-medium tracking-[0.08em] text-[#3B4C41] mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoFocus
                    value={passwordInput}
                    onChange={(e) => {
                      setPasswordInput(e.target.value);
                      setPasswordError('');
                    }}
                    placeholder="Enter admin password"
                    className="w-full pl-3.5 pr-10 py-2.5 bg-white border border-[#D8CEBC] text-sm text-[#0F2418] focus:outline-none focus:border-[#0F2418]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5E6E64] hover:text-[#0F2418] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {passwordError && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2">
                  {passwordError}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-[#C0953E] hover:bg-[#A67F2E] text-[#091710] text-xs font-semibold tracking-[0.14em] transition-colors cursor-pointer"
              >
                UNLOCK ADMIN PANEL
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Full Admin Panel */}
      <AdminPanel
        isOpen={isAdminPanelOpen}
        content={content}
        authUser={authUser}
        onClose={() => setIsAdminPanelOpen(false)}
        onLock={handleLockAdmin}
        onSave={handleSaveContent}
        onResetDefaults={handleResetDefaults}
        onConnectCloud={handleConnectCloud}
        onDisconnectCloud={handleDisconnectCloud}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ResortApp />
    </ErrorBoundary>
  );
}
