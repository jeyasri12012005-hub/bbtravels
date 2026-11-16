import React, { useState } from 'react';
import { GalleryPhoto, GalleryCategory } from '../types/bus';
import {
  Upload,
  Layers,
  Trash2,
  Sparkles,
  Maximize2,
  X,
  Compass,
  Armchair,
} from 'lucide-react';

interface GalleryPageProps {
  photos: GalleryPhoto[];
  onUploadPhoto?: (photo: GalleryPhoto) => void;
  onRemovePhoto?: (id: string) => void;
}

const CATEGORY_LABEL_MAP: Record<'exterior' | 'interior' | 'seats', string> = {
  exterior: 'A. Luxury Bus Exterior',
  interior: 'B. Premium Bus Interior',
  seats: 'C. Luxury Passenger Seats',
};

export const GalleryPage: React.FC<GalleryPageProps> = ({
  photos,
  onUploadPhoto,
  onRemovePhoto,
}) => {
  const [activeTab, setActiveTab] = useState<GalleryCategory>('all');
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryPhoto | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);

  // Upload modal form state
  const [uploadCategory, setUploadCategory] = useState<'exterior' | 'interior' | 'seats'>('exterior');
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadDescription, setUploadDescription] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const filteredPhotos = photos.filter((p) => {
    if (activeTab === 'all') return true;
    return p.category === activeTab;
  });

  const exteriorCount = photos.filter((p) => p.category === 'exterior').length;
  const interiorCount = photos.filter((p) => p.category === 'interior').length;
  const seatsCount = photos.filter((p) => p.category === 'seats').length;

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!imagePreview) return;

    const newPhoto: GalleryPhoto = {
      id: `photo-${Date.now()}`,
      category: uploadCategory,
      categoryGroup: CATEGORY_LABEL_MAP[uploadCategory],
      title: uploadTitle.trim() || `BB Travels Original ${uploadCategory.toUpperCase()} Photograph`,
      description:
        uploadDescription.trim() ||
        `Genuine photograph of BB Travels ${CATEGORY_LABEL_MAP[uploadCategory]}.`,
      imageUrl: imagePreview,
      badge: uploadCategory.toUpperCase(),
    };

    if (onUploadPhoto) {
      onUploadPhoto(newPhoto);
    }

    setShowUploadModal(false);
    setImagePreview(null);
    setUploadTitle('');
    setUploadDescription('');
  };

  const getCategoryDisplay = (photo: GalleryPhoto) =>
    CATEGORY_LABEL_MAP[photo.category] || photo.categoryGroup;

  return (
    <div className="min-h-screen py-10 px-4 md:px-8 max-w-7xl mx-auto">
      {/* Gallery Header (Black, Gold & Dark Green) */}
      <div className="text-center max-w-3xl mx-auto mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D4AF37] mb-2">
          BB Travels · Official Fleet Gallery
        </p>
        <h1 className="text-3xl sm:text-5xl font-black text-[#F7F4EA] tracking-tight font-serif">
          Official Gallery
        </h1>
        <p className="text-[#A9A395] text-xs sm:text-sm mt-2 leading-relaxed font-medium">
          High-definition photographs of our luxury passenger bus exterior, premium interior cabin,
          and executive ergonomic seating.
        </p>

        {/* Interactive Category Filter Controls */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 mt-7">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'all'
                ? 'bg-gradient-to-r from-[#E5C158] via-[#D4AF37] to-[#B58E24] text-[#060908] shadow-md'
                : 'bg-[#0B1712] text-[#D6D0C0] border border-[#1C4532] hover:border-[#D4AF37]/50'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>All Photographs ({photos.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('exterior')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'exterior'
                ? 'bg-gradient-to-r from-[#E5C158] via-[#D4AF37] to-[#B58E24] text-[#060908] shadow-md'
                : 'bg-[#0B1712] text-[#D6D0C0] border border-[#1C4532] hover:border-[#D4AF37]/50'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Exterior ({exteriorCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('interior')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'interior'
                ? 'bg-gradient-to-r from-[#E5C158] via-[#D4AF37] to-[#B58E24] text-[#060908] shadow-md'
                : 'bg-[#0B1712] text-[#D6D0C0] border border-[#1C4532] hover:border-[#D4AF37]/50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Interior ({interiorCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('seats')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'seats'
                ? 'bg-gradient-to-r from-[#E5C158] via-[#D4AF37] to-[#B58E24] text-[#060908] shadow-md'
                : 'bg-[#0B1712] text-[#D6D0C0] border border-[#1C4532] hover:border-[#D4AF37]/50'
            }`}
          >
            <Armchair className="w-3.5 h-3.5" />
            <span>Passenger Seats ({seatsCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setShowUploadModal(true)}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#0F2C20] hover:bg-[#153D2C] text-[#E5C158] border border-[#D4AF37]/45 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 sm:ml-auto"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Add Genuine Photo</span>
          </button>
        </div>
      </div>

      {/* Gallery Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPhotos.map((photo) => (
          <div
            key={photo.id}
            className="group relative bg-[#0B1712] border border-[#1C4532] rounded-2xl overflow-hidden shadow-xl hover:border-[#D4AF37]/60 transition duration-300 flex flex-col cursor-pointer"
            onClick={() => setSelectedPhoto(photo)}
          >
            {/* Image Container */}
            <div className="relative aspect-16/10 w-full bg-[#060908] overflow-hidden border-b border-[#183B2B]">
              <img
                src={photo.imageUrl}
                alt={photo.title}
                referrerPolicy="no-referrer"
                loading="lazy"
                onError={(e) => {
                  const img = e.currentTarget;
                  if (photo.fallbackUrl && img.src !== photo.fallbackUrl) {
                    img.src = photo.fallbackUrl;
                  } else if (!img.src.includes('bb_travels_bus.jpg')) {
                    img.src = '/images/bb_travels_bus.jpg';
                  }
                }}
                className="w-full h-full object-cover transition duration-700 group-hover:scale-105"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#060908]/75 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition pointer-events-none" />

              {/* Zoom Inspection Button */}
              <div className="absolute bottom-3 right-3 p-2 rounded-xl bg-[#060908]/85 backdrop-blur-md border border-[#D4AF37]/40 text-[#E5C158] opacity-0 group-hover:opacity-100 transition shadow-lg">
                <Maximize2 className="w-3.5 h-3.5" />
              </div>

              {/* Remove button if user uploaded */}
              {onRemovePhoto && photo.id.startsWith('photo-') && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemovePhoto(photo.id);
                  }}
                  className="absolute top-3 right-3 p-1.5 rounded-lg bg-red-950/90 border border-red-500/80 text-red-300 hover:bg-red-800 transition cursor-pointer"
                  title="Remove uploaded photo"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Clean Unboxed Metadata & Photo Details */}
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <div className="text-[11px] font-semibold text-[#D4AF37] uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <span>{getCategoryDisplay(photo)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{photo.badge}</span>
                </div>
                <h3 className="font-bold text-base text-[#F7F4EA] group-hover:text-[#E5C158] transition leading-snug font-serif">
                  {photo.title}
                </h3>
                <p className="text-xs text-[#A9A395] mt-2 leading-relaxed">
                  {photo.description}
                </p>
              </div>

              <div className="pt-3 mt-4 border-t border-[#163829] flex items-center justify-between text-[11px] text-[#A9A395]">
                <span>BB Travels Fleet</span>
                <span className="text-[#D4AF37] font-medium">Madurai HQ</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredPhotos.length === 0 && (
        <div className="py-16 text-center bg-[#0B1712] border border-[#1C4532] rounded-2xl p-8 max-w-lg mx-auto mt-6">
          <p className="text-sm text-[#D6D0C0] mb-4">No photographs in this selected category.</p>
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#D4AF37] text-[#060908] hover:bg-[#E5C158] cursor-pointer"
          >
            Show All Photographs ({photos.length})
          </button>
        </div>
      )}

      {/* Lightbox Modal for Full-Resolution Photo Inspection */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md"
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            className="bg-[#0B1712] border border-[#D4AF37]/60 rounded-2xl overflow-hidden max-w-4xl w-full shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedPhoto(null)}
              aria-label="Close photo preview"
              className="absolute top-4 right-4 z-20 p-2 rounded-full bg-[#060908]/85 hover:bg-[#D4AF37] hover:text-[#060908] text-[#F7F4EA] transition border border-[#D4AF37]/40 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative aspect-16/10 max-h-[70vh] w-full bg-[#060908] flex items-center justify-center overflow-hidden">
              <img
                src={selectedPhoto.imageUrl}
                alt={selectedPhoto.title}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const img = e.currentTarget;
                  if (selectedPhoto.fallbackUrl && img.src !== selectedPhoto.fallbackUrl) {
                    img.src = selectedPhoto.fallbackUrl;
                  } else if (!img.src.includes('bb_travels_bus.jpg')) {
                    img.src = '/images/bb_travels_bus.jpg';
                  }
                }}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="p-6 bg-[#070E0B] border-t border-[#183B2B] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-bold text-[#D4AF37] uppercase tracking-wider mb-1">
                  {getCategoryDisplay(selectedPhoto)} · {selectedPhoto.badge}
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-[#F7F4EA] font-serif">
                  {selectedPhoto.title}
                </h2>
                <p className="text-xs sm:text-sm text-[#D6D0C0] mt-1 max-w-2xl">
                  {selectedPhoto.description}
                </p>
              </div>

              <div className="shrink-0 text-right">
                <div className="text-[11px] text-[#A9A395] font-mono">BB TRAVELS MADURAI</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Genuine Photo Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
          <div className="bg-[#0B1712] border border-[#1E4A36] rounded-2xl p-6 w-full max-w-md shadow-2xl relative text-[#F7F4EA]">
            <h3 className="text-base font-bold text-[#F7F4EA] font-serif flex items-center gap-2 mb-1">
              <Upload className="w-4 h-4 text-[#D4AF37]" />
              <span>Add BB Travels Photograph</span>
            </h3>
            <p className="text-xs text-[#A9A395] mb-4">
              Add genuine company photographs taken by BB Travels operators.
            </p>

            <form onSubmit={handleSaveUpload} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#D6D0C0] mb-1">Category</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setUploadCategory('exterior')}
                    className={`py-2 px-2 rounded-xl text-xs font-bold border transition cursor-pointer text-center ${
                      uploadCategory === 'exterior'
                        ? 'bg-[#D4AF37] text-[#060908] border-[#D4AF37]'
                        : 'bg-[#060908] text-[#D6D0C0] border-[#1C4532]'
                    }`}
                  >
                    Exterior
                  </button>
                  <button
                    type="button"
                    onClick={() => setUploadCategory('interior')}
                    className={`py-2 px-2 rounded-xl text-xs font-bold border transition cursor-pointer text-center ${
                      uploadCategory === 'interior'
                        ? 'bg-[#D4AF37] text-[#060908] border-[#D4AF37]'
                        : 'bg-[#060908] text-[#D6D0C0] border-[#1C4532]'
                    }`}
                  >
                    Interior
                  </button>
                  <button
                    type="button"
                    onClick={() => setUploadCategory('seats')}
                    className={`py-2 px-2 rounded-xl text-xs font-bold border transition cursor-pointer text-center ${
                      uploadCategory === 'seats'
                        ? 'bg-[#D4AF37] text-[#060908] border-[#D4AF37]'
                        : 'bg-[#060908] text-[#D6D0C0] border-[#1C4532]'
                    }`}
                  >
                    Seats
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#D6D0C0] mb-1">
                  Photograph Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. BB Travels Executive Recliner"
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  className="w-full bg-[#060908] border border-[#1E4A36] rounded-xl py-2 px-3 text-xs text-[#F7F4EA] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#D6D0C0] mb-1">
                  Description
                </label>
                <input
                  type="text"
                  placeholder="e.g. Spacious passenger comfort with generous legroom"
                  value={uploadDescription}
                  onChange={(e) => setUploadDescription(e.target.value)}
                  className="w-full bg-[#060908] border border-[#1E4A36] rounded-xl py-2 px-3 text-xs text-[#F7F4EA] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#D6D0C0] mb-1">
                  Select Image File
                </label>
                <input
                  type="file"
                  accept="image/*"
                  required
                  onChange={handleImageFileChange}
                  className="w-full bg-[#060908] border border-[#1E4A36] rounded-xl py-2 px-3 text-xs text-[#D6D0C0] file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-[#D4AF37] file:text-[#060908] hover:file:bg-[#E5C158] cursor-pointer"
                />
              </div>

              {imagePreview && (
                <div className="w-full h-32 rounded-xl overflow-hidden border border-[#1E4A36] bg-[#060908]">
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#183B2B]">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-[#D6D0C0] bg-[#10261C] hover:bg-[#173628] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!imagePreview}
                  className="px-4 py-1.5 rounded-xl text-xs font-bold text-[#060908] bg-[#D4AF37] hover:bg-[#E5C158] disabled:opacity-50 transition cursor-pointer"
                >
                  Save Photograph
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GalleryPage;
