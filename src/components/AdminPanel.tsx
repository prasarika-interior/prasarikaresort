import React, { useState, useEffect } from 'react';
import {
  X,
  Save,
  Lock,
  Upload,
  Plus,
  Trash2,
  Cloud,
  CloudOff,
  RotateCcw,
  Check,
  AlertCircle,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { ResortContent, SectionKey } from '../types/resort';
import { ResortImage, compressImageFile } from './ResortMedia';
import { ADMIN_EMAIL, getYoutubeEmbedUrl } from '../lib/firebase';

const ADMIN_TABS: { key: SectionKey; label: string }[] = [
  { key: 'topbar', label: 'Top Bar Settings' },
  { key: 'hero', label: 'Home / Hero Settings' },
  { key: 'retreat', label: 'The Retreat Settings' },
  { key: 'rooms', label: 'Stay / Rooms Settings' },
  { key: 'experiences', label: 'Experiences Settings' },
  { key: 'dining', label: 'Dining Settings' },
  { key: 'celebrations', label: 'Celebrations Settings' },
  { key: 'gallery', label: 'Gallery Settings' },
  { key: 'video', label: 'Video Settings' },
  { key: 'reviews', label: 'Reviews Settings' },
  { key: 'contact', label: 'Contact Settings' },
  { key: 'legal', label: 'Terms & Privacy Settings' },
];

interface ImageFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
}

const ImageEditorField: React.FC<ImageFieldProps> = ({ label, value, onChange }) => {
  const [uploadError, setUploadError] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    setUploading(true);
    try {
      const dataUrl = await compressImageFile(file, 960, 0.72);
      onChange(dataUrl);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-2.5">
      <label className="block text-xs font-medium tracking-[0.06em] text-[#3B4C41]">
        {label}
      </label>
      <div className="flex flex-col sm:flex-row gap-4 items-start">
        <div className="w-full sm:w-40 aspect-[4/3] bg-[#EAE2D3] border border-[#D8CEBC] overflow-hidden shrink-0">
          <ResortImage
            src={value}
            alt={label}
            className="w-full h-full object-cover"
            fallbackTitle="Preview"
          />
        </div>
        <div className="flex-1 w-full space-y-2.5">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Paste image URL (https://...)"
            className="w-full px-3 py-2 bg-white border border-[#D8CEBC] text-xs text-[#0F2418] focus:outline-none focus:border-[#0F2418]"
          />
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#0F2418] hover:bg-[#1E442E] text-[#FAF7F0] text-xs font-medium cursor-pointer transition-colors">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? 'Processing...' : 'Upload Photo'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
            <span className="text-[11px] text-[#5E6E64]">
              Upload from device or paste an image URL above.
            </span>
          </div>
          {uploadError && <p className="text-xs text-red-700">{uploadError}</p>}
        </div>
      </div>
    </div>
  );
};

interface TextInputProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}

const TextField: React.FC<TextInputProps> = ({ label, value, onChange, placeholder }) => (
  <div>
    <label className="block text-xs font-medium tracking-[0.06em] text-[#3B4C41] mb-1.5">
      {label}
    </label>
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full px-3.5 py-2.5 bg-white border border-[#D8CEBC] text-sm text-[#0F2418] focus:outline-none focus:border-[#0F2418]"
    />
  </div>
);

interface TextAreaProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  rows?: number;
}

const TextAreaField: React.FC<TextAreaProps> = ({ label, value, onChange, rows = 4 }) => (
  <div>
    <label className="block text-xs font-medium tracking-[0.06em] text-[#3B4C41] mb-1.5">
      {label}
    </label>
    <textarea
      rows={rows}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3.5 py-2.5 bg-white border border-[#D8CEBC] text-sm text-[#0F2418] focus:outline-none focus:border-[#0F2418] resize-y leading-relaxed"
    />
  </div>
);

interface AdminPanelProps {
  isOpen: boolean;
  content: ResortContent;
  authUser: User | null;
  onClose: () => void;
  onLock: () => void;
  onSave: (nextContent: ResortContent) => Promise<{ savedCloud: boolean; savedLocal: boolean; message: string }>;
  onResetDefaults: () => void;
  onConnectCloud: () => Promise<void>;
  onDisconnectCloud: () => Promise<void>;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  isOpen,
  content,
  authUser,
  onClose,
  onLock,
  onSave,
  onResetDefaults,
  onConnectCloud,
  onDisconnectCloud,
}) => {
  const [activeTab, setActiveTab] = useState<SectionKey>('topbar');
  const [draft, setDraft] = useState<ResortContent>(content);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDraft(content);
      setStatusMessage(null);
      setConfirmReset(false);
    }
  }, [isOpen, content]);

  if (!isOpen) return null;

  const isCloudAdmin =
    Boolean(authUser?.emailVerified) &&
    authUser?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  const handleSave = async () => {
    setSaving(true);
    setStatusMessage(null);
    try {
      const result = await onSave(draft);
      setStatusMessage({
        type: result.savedLocal || result.savedCloud ? 'ok' : 'err',
        text: result.message,
      });
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to save changes.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCloudConnect = async () => {
    setStatusMessage(null);
    try {
      await onConnectCloud();
      setStatusMessage({
        type: 'ok',
        text: 'Connected to Firebase Cloud. Click SAVE to sync changes across all devices.',
      });
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Could not sign in to Firebase Cloud.',
      });
    }
  };

  const videoPreviewUrl = getYoutubeEmbedUrl(draft.video.youtubeUrl);

  return (
    <div className="fixed inset-0 z-50 bg-[#050C08]/75 backdrop-blur-sm flex items-center justify-center p-0 sm:p-4 lg:p-6">
      <div className="w-full h-full sm:h-[92vh] sm:max-w-[1280px] bg-[#FAF7F0] border border-[#D4AF5A]/40 shadow-2xl flex flex-col overflow-hidden">
        {/* Top Admin Toolbar */}
        <div className="bg-[#0F2418] text-[#FDFBF7] px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 border-b border-[#D4AF5A]/30 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <h2 className="font-serif text-xl sm:text-2xl tracking-wide text-[#FDFBF7] whitespace-nowrap">
              Prasarika Resort Admin
            </h2>
            {isCloudAdmin ? (
              <button
                type="button"
                onClick={onDisconnectCloud}
                className="hidden md:inline-flex items-center gap-1.5 text-[11px] text-[#E5C982] hover:text-white cursor-pointer"
                title="Click to disconnect Google Cloud sync"
              >
                <Cloud className="w-3.5 h-3.5" />
                <span>Cloud Connected</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCloudConnect}
                className="hidden md:inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 border border-[#D4AF5A]/50 text-[#E5C982] hover:bg-[#1E442E] transition-colors cursor-pointer whitespace-nowrap"
              >
                <CloudOff className="w-3.5 h-3.5" />
                <span>Connect Firebase Cloud</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 bg-[#C0953E] hover:bg-[#D4AF5A] disabled:opacity-60 text-[#091710] text-xs font-semibold tracking-[0.1em] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'SAVING...' : 'SAVE'}</span>
            </button>

            <button
              type="button"
              onClick={onLock}
              className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 border border-[#E9E1D0]/40 hover:bg-[#1E442E] text-[#FAF7F0] text-xs font-medium tracking-[0.1em] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">LOCK / LOGOUT</span>
              <span className="sm:hidden">LOCK</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Minimize Admin Panel"
              className="p-2 text-[#D8D1C2] hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Status Banner */}
        {statusMessage && (
          <div
            className={`px-5 py-2.5 text-xs flex items-center gap-2 border-b shrink-0 ${
              statusMessage.type === 'ok'
                ? 'bg-[#EEF5F0] text-[#143321] border-[#BBD4C3]'
                : 'bg-red-50 text-red-800 border-red-200'
            }`}
          >
            {statusMessage.type === 'ok' ? (
              <Check className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}

        {/* Mobile Cloud Sync Bar */}
        <div className="md:hidden px-4 py-2 bg-[#163322] text-[#E5C982] flex items-center justify-between text-[11px] shrink-0">
          {isCloudAdmin ? (
            <>
              <span className="flex items-center gap-1.5">
                <Cloud className="w-3.5 h-3.5" /> Cloud Connected ({authUser?.email})
              </span>
              <button
                type="button"
                onClick={onDisconnectCloud}
                className="underline cursor-pointer"
              >
                Disconnect
              </button>
            </>
          ) : (
            <>
              <span className="flex items-center gap-1.5">
                <CloudOff className="w-3.5 h-3.5" /> Local save active
              </span>
              <button
                type="button"
                onClick={handleCloudConnect}
                className="underline cursor-pointer"
              >
                Connect Cloud
              </button>
            </>
          )}
        </div>

        {/* Main Body: Tabs Sidebar + Editor Pane */}
        <div className="flex-1 flex flex-col lg:flex-row min-h-0">
          {/* Tabs Navigation */}
          <aside className="lg:w-64 bg-[#F2ECE0] border-b lg:border-b-0 lg:border-r border-[#E5DBCA] overflow-x-auto lg:overflow-y-auto luxury-scroll shrink-0">
            <nav className="flex lg:flex-col p-2 lg:p-3 gap-1">
              {ADMIN_TABS.map((tab) => {
                const active = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`px-3.5 py-2.5 text-left text-xs font-medium tracking-wide transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#0F2418] text-[#FAF7F0]'
                        : 'text-[#2F4136] hover:bg-[#E5DBCA]/70'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </nav>
            <div className="hidden lg:block p-4 border-t border-[#E5DBCA] mt-2">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 border border-[#C9BEA8] text-[#4A5C51] hover:text-[#0F2418] hover:border-[#0F2418] text-xs transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Defaults</span>
                </button>
              ) : (
                <div className="space-y-2 text-xs">
                  <p className="text-[#3B4C41]">Restore all original resort content?</p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onResetDefaults();
                        setConfirmReset(false);
                        setStatusMessage({ type: 'ok', text: 'Default content restored. Click SAVE to keep.' });
                      }}
                      className="flex-1 py-1.5 bg-red-700 text-white cursor-pointer"
                    >
                      Yes, Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="flex-1 py-1.5 border border-[#C9BEA8] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* Active Editor Form */}
          <div className="flex-1 overflow-y-auto luxury-scroll p-5 sm:p-8 space-y-6">
            {activeTab === 'topbar' && (
              <div className="max-w-2xl space-y-5">
                <h3 className="font-serif text-3xl text-[#0F2418] border-b border-[#E5DBCA] pb-3">
                  Top Bar Settings
                </h3>
                <TextField
                  label="Location Text (Left Side)"
                  value={draft.topbar.locationText}
                  onChange={(v) =>
                    setDraft((p) => ({ ...p, topbar: { ...p.topbar, locationText: v } }))
                  }
                />
                <TextField
                  label="Call Label (Right Side)"
                  value={draft.topbar.callLabel}
                  onChange={(v) =>
                    setDraft((p) => ({ ...p, topbar: { ...p.topbar, callLabel: v } }))
                  }
                />
                <TextField
                  label="Phone Number"
                  value={draft.topbar.phoneNumber}
                  onChange={(v) =>
                    setDraft((p) => ({ ...p, topbar: { ...p.topbar, phoneNumber: v } }))
                  }
                />
              </div>
            )}

            {activeTab === 'hero' && (
              <div className="max-w-3xl space-y-5">
                <h3 className="font-serif text-3xl text-[#0F2418] border-b border-[#E5DBCA] pb-3">
                  Home / Hero Settings
                </h3>
                <ImageEditorField
                  label="Hero Background Photo"
                  value={draft.hero.imageUrl}
                  onChange={(v) => setDraft((p) => ({ ...p, hero: { ...p.hero, imageUrl: v } }))}
                />
                <TextField
                  label="Small Welcome Text"
                  value={draft.hero.welcomeText}
                  onChange={(v) =>
                    setDraft((p) => ({ ...p, hero: { ...p.hero, welcomeText: v } }))
                  }
                />
                <TextField
                  label="Big Hero Heading"
                  value={draft.hero.heading}
                  onChange={(v) => setDraft((p) => ({ ...p, hero: { ...p.hero, heading: v } }))}
                />
                <TextAreaField
                  label="Subtext Below Heading"
                  value={draft.hero.subtext}
                  onChange={(v) => setDraft((p) => ({ ...p, hero: { ...p.hero, subtext: v } }))}
                  rows={3}
                />
                <TextField
                  label="Primary Button Text"
                  value={draft.hero.ctaText}
                  onChange={(v) => setDraft((p) => ({ ...p, hero: { ...p.hero, ctaText: v } }))}
                />
              </div>
            )}

            {activeTab === 'retreat' && (
              <div className="max-w-3xl space-y-5">
                <h3 className="font-serif text-3xl text-[#0F2418] border-b border-[#E5DBCA] pb-3">
                  The Retreat Settings
                </h3>
                <ImageEditorField
                  label="About Us Photo"
                  value={draft.retreat.imageUrl}
                  onChange={(v) =>
                    setDraft((p) => ({ ...p, retreat: { ...p.retreat, imageUrl: v } }))
                  }
                />
                <TextField
                  label="Small Kicker Text"
                  value={draft.retreat.kicker}
                  onChange={(v) =>
                    setDraft((p) => ({ ...p, retreat: { ...p.retreat, kicker: v } }))
                  }
                />
                <TextField
                  label="Section Heading"
                  value={draft.retreat.heading}
                  onChange={(v) =>
                    setDraft((p) => ({ ...p, retreat: { ...p.retreat, heading: v } }))
                  }
                />
                <TextAreaField
                  label="Primary Description"
                  value={draft.retreat.description}
                  onChange={(v) =>
                    setDraft((p) => ({ ...p, retreat: { ...p.retreat, description: v } }))
                  }
                />
                <TextAreaField
                  label="Secondary Description"
                  value={draft.retreat.secondaryDescription}
                  onChange={(v) =>
                    setDraft((p) => ({
                      ...p,
                      retreat: { ...p.retreat, secondaryDescription: v },
                    }))
                  }
                  rows={3}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <TextField
                    label="Highlight 1 Title"
                    value={draft.retreat.highlightOneTitle}
                    onChange={(v) =>
                      setDraft((p) => ({
                        ...p,
                        retreat: { ...p.retreat, highlightOneTitle: v },
                      }))
                    }
                  />
                  <TextField
                    label="Highlight 2 Title"
                    value={draft.retreat.highlightTwoTitle}
                    onChange={(v) =>
                      setDraft((p) => ({
                        ...p,
                        retreat: { ...p.retreat, highlightTwoTitle: v },
                      }))
                    }
                  />
                  <TextField
                    label="Highlight 1 Text"
                    value={draft.retreat.highlightOneText}
                    onChange={(v) =>
                      setDraft((p) => ({
                        ...p,
                        retreat: { ...p.retreat, highlightOneText: v },
                      }))
                    }
                  />
                  <TextField
                    label="Highlight 2 Text"
                    value={draft.retreat.highlightTwoText}
                    onChange={(v) =>
                      setDraft((p) => ({
                        ...p,
                        retreat: { ...p.retreat, highlightTwoText: v },
                      }))
                    }
                  />
                </div>
              </div>
            )}

            {activeTab === 'rooms' && (
              <div className="max-w-4xl space-y-6">
                <h3 className="font-serif text-3xl text-[#0F2418] border-b border-[#E5DBCA] pb-3">
                  Stay / Rooms Settings
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <TextField
                    label="Section Heading"
                    value={draft.rooms.heading}
                    onChange={(v) =>
                      setDraft((p) => ({ ...p, rooms: { ...p.rooms, heading: v } }))
                    }
                  />
                  <TextField
                    label="Section Subtext"
                    value={draft.rooms.subtext}
                    onChange={(v) =>
                      setDraft((p) => ({ ...p, rooms: { ...p.rooms, subtext: v } }))
                    }
                  />
                </div>

                {draft.rooms.items.map((room, index) => (
                  <div
                    key={room.id}
                    className="bg-white border border-[#E5DBCA] p-5 sm:p-6 space-y-4"
                  >
                    <h4 className="font-serif text-2xl text-[#0F2418]">
                      Room {index + 1}: {room.name}
                    </h4>
                    <ImageEditorField
                      label="Room Photo"
                      value={room.imageUrl}
                      onChange={(v) =>
                        setDraft((p) => ({
                          ...p,
                          rooms: {
                            ...p.rooms,
                            items: p.rooms.items.map((item, i) =>
                              i === index ? { ...item, imageUrl: v } : item
                            ),
                          },
                        }))
                      }
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <TextField
                        label="Room Name"
                        value={room.name}
                        onChange={(v) =>
                          setDraft((p) => ({
                            ...p,
                            rooms: {
                              ...p.rooms,
                              items: p.rooms.items.map((item, i) =>
                                i === index ? { ...item, name: v } : item
                              ),
                            },
                          }))
                        }
                      />
                      <TextField
                        label="Price Per Night"
                        value={room.pricePerNight}
                        onChange={(v) =>
                          setDraft((p) => ({
                            ...p,
                            rooms: {
                              ...p.rooms,
                              items: p.rooms.items.map((item, i) =>
                                i === index ? { ...item, pricePerNight: v } : item
                              ),
                            },
                          }))
                        }
                      />
                      <TextField
                        label="Size"
                        value={room.size}
                        onChange={(v) =>
                          setDraft((p) => ({
                            ...p,
                            rooms: {
                              ...p.rooms,
                              items: p.rooms.items.map((item, i) =>
                                i === index ? { ...item, size: v } : item
                              ),
                            },
                          }))
                        }
                      />
                      <TextField
                        label="Guests"
                        value={room.guests}
                        onChange={(v) =>
                          setDraft((p) => ({
                            ...p,
                            rooms: {
                              ...p.rooms,
                              items: p.rooms.items.map((item, i) =>
                                i === index ? { ...item, guests: v } : item
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                    <TextField
                      label="Facilities (comma separated)"
                      value={room.facilities}
                      onChange={(v) =>
                        setDraft((p) => ({
                          ...p,
                          rooms: {
                            ...p.rooms,
                            items: p.rooms.items.map((item, i) =>
                              i === index ? { ...item, facilities: v } : item
                            ),
                          },
                        }))
                      }
                    />
                    <TextAreaField
                      label="Description"
                      value={room.description}
                      rows={2}
                      onChange={(v) =>
                        setDraft((p) => ({
                          ...p,
                          rooms: {
                            ...p.rooms,
                            items: p.rooms.items.map((item, i) =>
                              i === index ? { ...item, description: v } : item
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'experiences' && (
              <div className="max-w-4xl space-y-6">
                <h3 className="font-serif text-3xl text-[#0F2418] border-b border-[#E5DBCA] pb-3">
                  Experiences Settings
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <TextField
                    label="Section Heading"
                    value={draft.experiences.heading}
                    onChange={(v) =>
                      setDraft((p) => ({
                        ...p,
                        experiences: { ...p.experiences, heading: v },
                      }))
                    }
                  />
                  <TextField
                    label="Section Subtext"
                    value={draft.experiences.subtext}
                    onChange={(v) =>
                      setDraft((p) => ({
                        ...p,
                        experiences: { ...p.experiences, subtext: v },
                      }))
                    }
                  />
                </div>

                {draft.experiences.items.map((exp, index) => (
                  <div
                    key={exp.id}
                    className="bg-white border border-[#E5DBCA] p-5 space-y-4"
                  >
                    <h4 className="font-serif text-2xl text-[#0F2418]">
                      Experience {index + 1}: {exp.title}
                    </h4>
                    <ImageEditorField
                      label="Experience Photo"
                      value={exp.imageUrl}
                      onChange={(v) =>
                        setDraft((p) => ({
                          ...p,
                          experiences: {
                            ...p.experiences,
                            items: p.experiences.items.map((item, i) =>
                              i === index ? { ...item, imageUrl: v } : item
                            ),
                          },
                        }))
                      }
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <TextField
                        label="Title"
                        value={exp.title}
                        onChange={(v) =>
                          setDraft((p) => ({
                            ...p,
                            experiences: {
                              ...p.experiences,
                              items: p.experiences.items.map((item, i) =>
                                i === index ? { ...item, title: v } : item
                              ),
                            },
                          }))
                        }
                      />
                      <TextField
                        label="Timing"
                        value={exp.timing}
                        onChange={(v) =>
                          setDraft((p) => ({
                            ...p,
                            experiences: {
                              ...p.experiences,
                              items: p.experiences.items.map((item, i) =>
                                i === index ? { ...item, timing: v } : item
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                    <TextAreaField
                      label="Description"
                      value={exp.description}
                      rows={2}
                      onChange={(v) =>
                        setDraft((p) => ({
                          ...p,
                          experiences: {
                            ...p.experiences,
                            items: p.experiences.items.map((item, i) =>
                              i === index ? { ...item, description: v } : item
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'dining' && (
              <div className="max-w-4xl space-y-6">
                <h3 className="font-serif text-3xl text-[#0F2418] border-b border-[#E5DBCA] pb-3">
                  Dining Settings
                </h3>
                <ImageEditorField
                  label="Main Restaurant Photo"
                  value={draft.dining.restaurantImageUrl}
                  onChange={(v) =>
                    setDraft((p) => ({
                      ...p,
                      dining: { ...p.dining, restaurantImageUrl: v },
                    }))
                  }
                />
                <TextField
                  label="Dining Heading"
                  value={draft.dining.heading}
                  onChange={(v) =>
                    setDraft((p) => ({ ...p, dining: { ...p.dining, heading: v } }))
                  }
                />
                <TextAreaField
                  label="About the Food & Restaurant"
                  value={draft.dining.description}
                  rows={3}
                  onChange={(v) =>
                    setDraft((p) => ({ ...p, dining: { ...p.dining, description: v } }))
                  }
                />
                <TextField
                  label="Dining Timings"
                  value={draft.dining.timing}
                  onChange={(v) =>
                    setDraft((p) => ({ ...p, dining: { ...p.dining, timing: v } }))
                  }
                />

                {draft.dining.dishes.map((dish, index) => (
                  <div
                    key={dish.id}
                    className="bg-white border border-[#E5DBCA] p-5 space-y-4"
                  >
                    <h4 className="font-serif text-2xl text-[#0F2418]">
                      Signature Dish {index + 1}: {dish.name}
                    </h4>
                    <ImageEditorField
                      label="Dish Photo"
                      value={dish.imageUrl}
                      onChange={(v) =>
                        setDraft((p) => ({
                          ...p,
                          dining: {
                            ...p.dining,
                            dishes: p.dining.dishes.map((item, i) =>
                              i === index ? { ...item, imageUrl: v } : item
                            ),
                          },
                        }))
                      }
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <TextField
                        label="Dish Name"
                        value={dish.name}
                        onChange={(v) =>
                          setDraft((p) => ({
                            ...p,
                            dining: {
                              ...p.dining,
                              dishes: p.dining.dishes.map((item, i) =>
                                i === index ? { ...item, name: v } : item
                              ),
                            },
                          }))
                        }
                      />
                      <TextField
                        label="Price"
                        value={dish.price}
                        onChange={(v) =>
                          setDraft((p) => ({
                            ...p,
                            dining: {
                              ...p.dining,
                              dishes: p.dining.dishes.map((item, i) =>
                                i === index ? { ...item, price: v } : item
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                    <TextAreaField
                      label="Description"
                      value={dish.description}
                      rows={2}
                      onChange={(v) =>
                        setDraft((p) => ({
                          ...p,
                          dining: {
                            ...p.dining,
                            dishes: p.dining.dishes.map((item, i) =>
                              i === index ? { ...item, description: v } : item
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'celebrations' && (
              <div className="max-w-3xl space-y-5">
                <h3 className="font-serif text-3xl text-[#0F2418] border-b border-[#E5DBCA] pb-3">
                  Celebrations Settings
                </h3>
                <ImageEditorField
                  label="Celebrations Banner Photo"
                  value={draft.celebrations.imageUrl}
                  onChange={(v) =>
                    setDraft((p) => ({
                      ...p,
                      celebrations: { ...p.celebrations, imageUrl: v },
                    }))
                  }
                />
                <TextField
                  label="Small Kicker Text"
                  value={draft.celebrations.subtext}
                  onChange={(v) =>
                    setDraft((p) => ({
                      ...p,
                      celebrations: { ...p.celebrations, subtext: v },
                    }))
                  }
                />
                <TextField
                  label="Heading"
                  value={draft.celebrations.heading}
                  onChange={(v) =>
                    setDraft((p) => ({
                      ...p,
                      celebrations: { ...p.celebrations, heading: v },
                    }))
                  }
                />
                <TextField
                  label="Occasions Line"
                  value={draft.celebrations.occasions}
                  onChange={(v) =>
                    setDraft((p) => ({
                      ...p,
                      celebrations: { ...p.celebrations, occasions: v },
                    }))
                  }
                />
                <TextAreaField
                  label="Description"
                  value={draft.celebrations.description}
                  rows={3}
                  onChange={(v) =>
                    setDraft((p) => ({
                      ...p,
                      celebrations: { ...p.celebrations, description: v },
                    }))
                  }
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <TextField
                    label="Capacity Text"
                    value={draft.celebrations.capacityText}
                    onChange={(v) =>
                      setDraft((p) => ({
                        ...p,
                        celebrations: { ...p.celebrations, capacityText: v },
                      }))
                    }
                  />
                  <TextField
                    label="WhatsApp Button Text"
                    value={draft.celebrations.buttonText}
                    onChange={(v) =>
                      setDraft((p) => ({
                        ...p,
                        celebrations: { ...p.celebrations, buttonText: v },
                      }))
                    }
                  />
                </div>
              </div>
            )}

            {activeTab === 'gallery' && (
              <div className="max-w-4xl space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5DBCA] pb-3">
                  <h3 className="font-serif text-3xl text-[#0F2418]">
                    Gallery Settings
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((p) => ({
                        ...p,
                        gallery: {
                          ...p.gallery,
                          items: [
                            ...p.gallery.items,
                            {
                              id: `gal-${Date.now()}`,
                              title: 'New Resort Moment',
                              category: 'Resort',
                              imageUrl: '',
                            },
                          ],
                        },
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0F2418] hover:bg-[#1E442E] text-[#FAF7F0] text-xs font-medium cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Photo</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <TextField
                    label="Gallery Heading"
                    value={draft.gallery.heading}
                    onChange={(v) =>
                      setDraft((p) => ({ ...p, gallery: { ...p.gallery, heading: v } }))
                    }
                  />
                  <TextField
                    label="Gallery Subtext"
                    value={draft.gallery.subtext}
                    onChange={(v) =>
                      setDraft((p) => ({ ...p, gallery: { ...p.gallery, subtext: v } }))
                    }
                  />
                </div>

                {draft.gallery.items.map((item, index) => (
                  <div
                    key={item.id}
                    className="bg-white border border-[#E5DBCA] p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="font-serif text-xl text-[#0F2418]">
                        Photo {index + 1}: {item.title || 'Untitled'}
                      </h4>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((p) => ({
                            ...p,
                            gallery: {
                              ...p.gallery,
                              items: p.gallery.items.filter((_, i) => i !== index),
                            },
                          }))
                        }
                        className="inline-flex items-center gap-1 text-xs text-red-700 hover:text-red-900 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                    <ImageEditorField
                      label="Photo"
                      value={item.imageUrl}
                      onChange={(v) =>
                        setDraft((p) => ({
                          ...p,
                          gallery: {
                            ...p.gallery,
                            items: p.gallery.items.map((g, i) =>
                              i === index ? { ...g, imageUrl: v } : g
                            ),
                          },
                        }))
                      }
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <TextField
                        label="Title / Caption"
                        value={item.title}
                        onChange={(v) =>
                          setDraft((p) => ({
                            ...p,
                            gallery: {
                              ...p.gallery,
                              items: p.gallery.items.map((g, i) =>
                                i === index ? { ...g, title: v } : g
                              ),
                            },
                          }))
                        }
                      />
                      <TextField
                        label="Category"
                        value={item.category}
                        onChange={(v) =>
                          setDraft((p) => ({
                            ...p,
                            gallery: {
                              ...p.gallery,
                              items: p.gallery.items.map((g, i) =>
                                i === index ? { ...g, category: v } : g
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'video' && (
              <div className="max-w-3xl space-y-5">
                <h3 className="font-serif text-3xl text-[#0F2418] border-b border-[#E5DBCA] pb-3">
                  Video Settings
                </h3>
                <TextField
                  label="Section Heading"
                  value={draft.video.heading}
                  onChange={(v) =>
                    setDraft((p) => ({ ...p, video: { ...p.video, heading: v } }))
                  }
                />
                <TextAreaField
                  label="Subtext"
                  value={draft.video.subtext}
                  rows={2}
                  onChange={(v) =>
                    setDraft((p) => ({ ...p, video: { ...p.video, subtext: v } }))
                  }
                />
                <TextField
                  label="YouTube Video Link"
                  value={draft.video.youtubeUrl}
                  placeholder="https://www.youtube.com/watch?v=..."
                  onChange={(v) =>
                    setDraft((p) => ({ ...p, video: { ...p.video, youtubeUrl: v } }))
                  }
                />
                {videoPreviewUrl && (
                  <div className="space-y-2 pt-2">
                    <p className="text-xs font-medium text-[#3B4C41]">Live Preview</p>
                    <div className="aspect-video border border-[#D8CEBC] bg-[#091710] overflow-hidden">
                      <iframe
                        src={videoPreviewUrl}
                        title="Video Preview"
                        className="w-full h-full"
                        allowFullScreen
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="max-w-4xl space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5DBCA] pb-3">
                  <h3 className="font-serif text-3xl text-[#0F2418]">
                    Reviews Settings
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((p) => ({
                        ...p,
                        reviews: {
                          ...p.reviews,
                          items: [
                            ...p.reviews.items,
                            {
                              id: `rev-${Date.now()}`,
                              customerName: 'New Guest',
                              location: 'Dhanbad',
                              rating: 5,
                              reviewText: 'A peaceful and memorable stay at Prasarika Resort.',
                              stayDate: 'December 2026',
                            },
                          ],
                        },
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0F2418] hover:bg-[#1E442E] text-[#FAF7F0] text-xs font-medium cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Review</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <TextField
                    label="Section Heading"
                    value={draft.reviews.heading}
                    onChange={(v) =>
                      setDraft((p) => ({ ...p, reviews: { ...p.reviews, heading: v } }))
                    }
                  />
                  <TextField
                    label="Section Subtext"
                    value={draft.reviews.subtext}
                    onChange={(v) =>
                      setDraft((p) => ({ ...p, reviews: { ...p.reviews, subtext: v } }))
                    }
                  />
                </div>

                {draft.reviews.items.map((rev, index) => (
                  <div
                    key={rev.id}
                    className="bg-white border border-[#E5DBCA] p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="font-serif text-xl text-[#0F2418]">
                        Review {index + 1}: {rev.customerName}
                      </h4>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((p) => ({
                            ...p,
                            reviews: {
                              ...p.reviews,
                              items: p.reviews.items.filter((_, i) => i !== index),
                            },
                          }))
                        }
                        className="inline-flex items-center gap-1 text-xs text-red-700 hover:text-red-900 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                      <TextField
                        label="Customer Name"
                        value={rev.customerName}
                        onChange={(v) =>
                          setDraft((p) => ({
                            ...p,
                            reviews: {
                              ...p.reviews,
                              items: p.reviews.items.map((r, i) =>
                                i === index ? { ...r, customerName: v } : r
                              ),
                            },
                          }))
                        }
                      />
                      <TextField
                        label="City / Location"
                        value={rev.location}
                        onChange={(v) =>
                          setDraft((p) => ({
                            ...p,
                            reviews: {
                              ...p.reviews,
                              items: p.reviews.items.map((r, i) =>
                                i === index ? { ...r, location: v } : r
                              ),
                            },
                          }))
                        }
                      />
                      <TextField
                        label="Stay Date"
                        value={rev.stayDate}
                        onChange={(v) =>
                          setDraft((p) => ({
                            ...p,
                            reviews: {
                              ...p.reviews,
                              items: p.reviews.items.map((r, i) =>
                                i === index ? { ...r, stayDate: v } : r
                              ),
                            },
                          }))
                        }
                      />
                      <div>
                        <label className="block text-xs font-medium tracking-[0.06em] text-[#3B4C41] mb-1.5">
                          Rating (1–5)
                        </label>
                        <select
                          value={rev.rating}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              reviews: {
                                ...p.reviews,
                                items: p.reviews.items.map((r, i) =>
                                  i === index
                                    ? { ...r, rating: Number(e.target.value) }
                                    : r
                                ),
                              },
                            }))
                          }
                          className="w-full px-3 py-2.5 bg-white border border-[#D8CEBC] text-sm text-[#0F2418]"
                        >
                          {[5, 4, 3, 2, 1].map((n) => (
                            <option key={n} value={n}>
                              {n} Stars
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <TextAreaField
                      label="Review Text"
                      value={rev.reviewText}
                      rows={3}
                      onChange={(v) =>
                        setDraft((p) => ({
                          ...p,
                          reviews: {
                            ...p.reviews,
                            items: p.reviews.items.map((r, i) =>
                              i === index ? { ...r, reviewText: v } : r
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'contact' && (
              <div className="max-w-3xl space-y-5">
                <h3 className="font-serif text-3xl text-[#0F2418] border-b border-[#E5DBCA] pb-3">
                  Contact Settings
                </h3>
                <TextField
                  label="Section Heading"
                  value={draft.contact.heading}
                  onChange={(v) =>
                    setDraft((p) => ({ ...p, contact: { ...p.contact, heading: v } }))
                  }
                />
                <TextAreaField
                  label="Section Subtext"
                  value={draft.contact.subtext}
                  rows={2}
                  onChange={(v) =>
                    setDraft((p) => ({ ...p, contact: { ...p.contact, subtext: v } }))
                  }
                />
                <TextField
                  label="Resort Address"
                  value={draft.contact.address}
                  onChange={(v) =>
                    setDraft((p) => ({ ...p, contact: { ...p.contact, address: v } }))
                  }
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <TextField
                    label="Display Phone Number"
                    value={draft.contact.phone}
                    onChange={(v) =>
                      setDraft((p) => ({ ...p, contact: { ...p.contact, phone: v } }))
                    }
                  />
                  <TextField
                    label="WhatsApp Number (digits only)"
                    value={draft.contact.whatsappNumber}
                    onChange={(v) =>
                      setDraft((p) => ({
                        ...p,
                        contact: { ...p.contact, whatsappNumber: v },
                      }))
                    }
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <TextField
                    label="Email Address"
                    value={draft.contact.email}
                    onChange={(v) =>
                      setDraft((p) => ({ ...p, contact: { ...p.contact, email: v } }))
                    }
                  />
                  <TextField
                    label="Check-in / Check-out Timings"
                    value={draft.contact.checkInOutText}
                    onChange={(v) =>
                      setDraft((p) => ({
                        ...p,
                        contact: { ...p.contact, checkInOutText: v },
                      }))
                    }
                  />
                </div>
              </div>
            )}

            {activeTab === 'legal' && (
              <div className="max-w-3xl space-y-6">
                <h3 className="font-serif text-3xl text-[#0F2418] border-b border-[#E5DBCA] pb-3">
                  Terms &amp; Privacy Settings
                </h3>
                <TextField
                  label="Terms Popup Title"
                  value={draft.legal.termsTitle}
                  onChange={(v) =>
                    setDraft((p) => ({ ...p, legal: { ...p.legal, termsTitle: v } }))
                  }
                />
                <TextAreaField
                  label="Terms & Conditions Full Text"
                  value={draft.legal.termsText}
                  rows={10}
                  onChange={(v) =>
                    setDraft((p) => ({ ...p, legal: { ...p.legal, termsText: v } }))
                  }
                />
                <div className="pt-4 border-t border-[#E5DBCA] space-y-4">
                  <TextField
                    label="Privacy Popup Title"
                    value={draft.legal.privacyTitle}
                    onChange={(v) =>
                      setDraft((p) => ({ ...p, legal: { ...p.legal, privacyTitle: v } }))
                    }
                  />
                  <TextAreaField
                    label="Privacy Policy Full Text"
                    value={draft.legal.privacyText}
                    rows={10}
                    onChange={(v) =>
                      setDraft((p) => ({ ...p, legal: { ...p.legal, privacyText: v } }))
                    }
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
