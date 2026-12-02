import React, { useEffect, useState, useCallback } from 'react';
import { FileEdit, Save, Upload, RefreshCw } from 'lucide-react';
import { listWebsiteContent, upsertWebsiteContent } from '../../services/adminService';
import { uploadToBBTravelsStorage } from '../../lib/supabase';
import type { WebsiteContentRecord, WebsiteSectionKey } from '../../types/admin';
import { AlertBanner, LoadingPanel } from './AdminShared';

interface SectionMeta {
  key: WebsiteSectionKey;
  label: string;
  description: string;
  defaultTitle: string;
  defaultSubtitle: string;
  defaultBody: string;
  defaultCta: string;
}

const EDITABLE_SECTIONS: SectionMeta[] = [
  {
    key: 'homepage',
    label: 'Homepage Hero Section',
    description: 'Controls the main BB Travels hero headline, tagline copy, CTA label, and hero image.',
    defaultTitle: 'Welcome to BB TRAVELS',
    defaultSubtitle: 'Luxury Intercity Coach Service · Madurai',
    defaultBody:
      'Your Journey, Your Comfort. Travel in comfort across Tamil Nadu and Bengaluru with our 2+1 luxury reclining coaches and simple seat reservation.',
    defaultCta: 'BOOK YOUR TICKET',
  },
  {
    key: 'contact',
    label: 'Contact & Office Details',
    description: 'Controls official address, helpline display, and contact details on the public website.',
    defaultTitle: 'BB TRAVELS',
    defaultSubtitle: 'Official Contact Details',
    defaultBody: 'South Veli Street, Madurai - 1, Tamil Nadu, India.',
    defaultCta: 'WhatsApp Booking',
  },
  {
    key: 'about',
    label: 'Why Choose BB Travels / About',
    description: 'Controls the standards heading and company introduction copy.',
    defaultTitle: 'Why Choose BB Travels',
    defaultSubtitle: 'Our Standards',
    defaultBody:
      'Every journey is designed around passenger comfort, cleanliness, and dependable service from Madurai.',
    defaultCta: 'Book Your Ticket',
  },
  {
    key: 'travel_packages',
    label: 'Special Offers & Packages Header',
    description: 'Controls the Special Offers / Travel Packages intro copy on the Home page.',
    defaultTitle: 'Special Offers',
    defaultSubtitle: 'Promotions & Seasonal Value',
    defaultBody:
      'Seasonal fare privileges and travel packages from BB Travels will be announced here. Standard luxury recliner tickets are currently open for booking at ₹850 per seat.',
    defaultCta: 'Book Standard Ticket',
  },
  {
    key: 'announcements',
    label: 'Service Announcements Banner',
    description: 'Publish an optional top operational announcement on the public BB Travels website.',
    defaultTitle: 'Service Notice',
    defaultSubtitle: 'Travel Advisory',
    defaultBody: '',
    defaultCta: '',
  },
];

export const AdminWebsiteContentView: React.FC = () => {
  const [records, setRecords] = useState<Partial<Record<WebsiteSectionKey, WebsiteContentRecord>>>({});
  const [activeKey, setActiveKey] = useState<WebsiteSectionKey>('homepage');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Editable form state
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [body, setBody] = useState('');
  const [ctaLabel, setCtaLabel] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [phone, setPhone] = useState('7598499066');
  const [whatsappDisplay, setWhatsappDisplay] = useState('7598499066');
  const [address, setAddress] = useState('South Veli Street, Madurai - 1, Tamil Nadu, India.');

  const applySectionToForm = useCallback(
    (key: WebsiteSectionKey, map: Partial<Record<WebsiteSectionKey, WebsiteContentRecord>>) => {
      const meta = EDITABLE_SECTIONS.find((s) => s.key === key) || EDITABLE_SECTIONS[0];
      const rec = map[key];
      setTitle(rec?.title || meta.defaultTitle);
      setSubtitle(rec?.subtitle || meta.defaultSubtitle);
      setBody(rec?.body ?? meta.defaultBody);
      setCtaLabel(rec?.cta_label ?? meta.defaultCta);
      setImageUrl(rec?.image_url || '');
      setIsActive(rec ? rec.is_active : key !== 'announcements');

      if (key === 'contact') {
        const md = (rec?.metadata || {}) as Record<string, string>;
        setPhone(md.phone || '7598499066');
        setWhatsappDisplay(
          md.whatsappDisplay && !md.whatsappDisplay.includes('91595')
            ? md.whatsappDisplay
            : '7598499066'
        );
        setAddress(md.address || 'South Veli Street, Madurai - 1, Tamil Nadu, India.');
      }
    },
    []
  );

  const loadContent = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await listWebsiteContent();
      const map: Partial<Record<WebsiteSectionKey, WebsiteContentRecord>> = {};
      list.forEach((item) => {
        map[item.section_key] = item;
      });
      setRecords(map);
      applySectionToForm(activeKey, map);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load website content.');
    } finally {
      setLoading(false);
    }
  }, [activeKey, applySectionToForm]);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  const handleSelectSection = (key: WebsiteSectionKey) => {
    setActiveKey(key);
    setSuccess(null);
    setError(null);
    applySectionToForm(key, records);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const url = await uploadToBBTravelsStorage(file, 'website');
      setImageUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const existingMeta = (records[activeKey]?.metadata || {}) as Record<string, unknown>;
      const metadata =
        activeKey === 'contact'
          ? {
              ...existingMeta,
              phone: phone.trim(),
              whatsappDisplay: whatsappDisplay.trim(),
              whatsappDigits: (() => {
                const digits = whatsappDisplay.replace(/[^0-9]/g, '');
                return digits.length === 10 ? `91${digits}` : digits || '917598499066';
              })(),
              address: address.trim(),
            }
          : existingMeta;

      const updated = await upsertWebsiteContent(activeKey, {
        title: title.trim(),
        subtitle: subtitle.trim(),
        body: body.trim(),
        cta_label: ctaLabel.trim(),
        image_url: imageUrl.trim(),
        metadata,
        is_active: isActive,
      });

      setRecords((prev) => ({ ...prev, [activeKey]: updated }));
      setSuccess(`Saved "${activeMeta.label}" changes to Supabase.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save website content.');
    } finally {
      setSaving(false);
    }
  };

  const activeMeta =
    EDITABLE_SECTIONS.find((s) => s.key === activeKey) || EDITABLE_SECTIONS[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-zinc-100">Website Content Management</h2>
          <p className="text-xs text-zinc-400">
            Update BB Travels public homepage copy, contact details, offers intro, and service announcements.
          </p>
        </div>
        <button
          type="button"
          onClick={loadContent}
          disabled={loading}
          className="self-start sm:self-auto px-3 py-2 rounded-lg text-xs font-medium bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Reload</span>
        </button>
      </div>

      {error && <AlertBanner type="error" message={error} onDismiss={() => setError(null)} />}
      {success && (
        <AlertBanner type="success" message={success} onDismiss={() => setSuccess(null)} />
      )}

      {loading ? (
        <LoadingPanel label="Loading BB Travels website content..." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Section Selector */}
          <div className="lg:col-span-4 space-y-2">
            {EDITABLE_SECTIONS.map((sec) => {
              const selected = sec.key === activeKey;
              return (
                <button
                  key={sec.key}
                  type="button"
                  onClick={() => handleSelectSection(sec.key)}
                  className={`w-full text-left rounded-xl p-3.5 border transition cursor-pointer ${
                    selected
                      ? 'bg-zinc-900 border-[#D4AF37]/70 text-zinc-100'
                      : 'bg-zinc-900/50 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <FileEdit className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>{sec.label}</span>
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-1">{sec.description}</p>
                </button>
              );
            })}
          </div>

          {/* Content Editor */}
          <div className="lg:col-span-8 rounded-xl bg-zinc-900 border border-zinc-800 p-5">
            <div className="pb-4 mb-4 border-b border-zinc-800 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-zinc-100">{activeMeta.label}</h3>
                <p className="text-xs text-zinc-400 mt-0.5">{activeMeta.description}</p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="rounded accent-[#D4AF37]"
                />
                <span>Active on Public Site</span>
              </label>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Subtitle</label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Body / Content Copy
                </label>
                <textarea
                  rows={4}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 focus:outline-none"
                />
              </div>

              {activeKey === 'contact' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 rounded-lg bg-zinc-950 border border-zinc-800 p-3.5">
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1">
                      Phone Helpline
                    </label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs text-zinc-100 tabular-nums focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1">
                      WhatsApp Booking Number
                    </label>
                    <input
                      type="text"
                      value={whatsappDisplay}
                      onChange={(e) => setWhatsappDisplay(e.target.value)}
                      className="w-full rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs text-zinc-100 tabular-nums focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-zinc-300 mb-1">
                      Office Address
                    </label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs text-zinc-100 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-end">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    CTA Button Label
                  </label>
                  <input
                    type="text"
                    value={ctaLabel}
                    onChange={(e) => setCtaLabel(e.target.value)}
                    className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Section Banner Image (Optional)
                  </label>
                  <label className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-zinc-700 hover:border-[#D4AF37] bg-zinc-950 px-3 py-2 text-xs text-zinc-300 cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>{uploading ? 'Uploading...' : 'Upload to Supabase Storage'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {imageUrl && (
                <div className="rounded-lg border border-zinc-800 p-2.5 bg-zinc-950 flex items-center gap-3">
                  <img
                    src={imageUrl}
                    alt="Section visual preview"
                    className="w-20 h-14 rounded object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] text-zinc-300 truncate">{imageUrl}</div>
                    <button
                      type="button"
                      onClick={() => setImageUrl('')}
                      className="text-[11px] text-red-400 hover:underline mt-1 cursor-pointer"
                    >
                      Remove custom image URL
                    </button>
                  </div>
                </div>
              )}

              <div className="flex justify-end pt-2 border-t border-zinc-800">
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="px-5 py-2 rounded-lg text-xs font-semibold bg-[#D4AF37] hover:bg-[#E2BE4E] text-zinc-950 flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{saving ? 'Saving...' : 'Save Content Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminWebsiteContentView;
