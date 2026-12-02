import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Photo } from '../api/vehicles'

export default function PhotoGallery({ photos, alt }: { photos: Photo[]; alt: string }) {
  const { t } = useTranslation()
  const [selected, setSelected] = useState(0)

  if (photos.length === 0) {
    return (
      <div className="flex h-80 items-center justify-center rounded-xl bg-gray-100 text-gray-400">
        {t('vehicle.noPhoto')}
      </div>
    )
  }

  return (
    <div>
      <img
        src={photos[selected].url}
        alt={alt}
        className="h-80 w-full rounded-xl object-cover sm:h-[28rem]"
      />
      {photos.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {photos.map((photo, index) => (
            <button
              key={photo.id}
              onClick={() => setSelected(index)}
              className={`shrink-0 overflow-hidden rounded-lg border-2 ${
                index === selected ? 'border-blue-600' : 'border-transparent'
              }`}
            >
              <img src={photo.url} alt="" className="h-16 w-24 object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}