import { useEffect, useRef, useState } from 'react'
import { importLibrary, setOptions } from '@googlemaps/js-api-loader'

const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
let placesLibrary

function loadPlacesLibrary() {
  if (!apiKey) {
    return Promise.reject(new Error('Set VITE_GOOGLE_MAPS_API_KEY to enable Google Maps place search.'))
  }
  if (!placesLibrary) {
    setOptions({ key: apiKey, v: 'weekly' })
    placesLibrary = importLibrary('places')
  }
  return placesLibrary
}

export default function GoogleMapsPlacePicker({ venue, googlePlaceId, onPlaceSelected }) {
  const containerRef = useRef(null)
  const onPlaceSelectedRef = useRef(onPlaceSelected)
  const [selectedPlaceId, setSelectedPlaceId] = useState(googlePlaceId || '')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    onPlaceSelectedRef.current = onPlaceSelected
  }, [onPlaceSelected])

  useEffect(() => {
    let disposed = false
    let autocomplete
    const handleApiError = () => {
      setError('Google Maps rejected the request. Check that the key, billing, and Places API are configured.')
    }

    const handlePlaceSelected = async ({ placePrediction }) => {
      if (!placePrediction) return
      setError('')
      try {
        const place = placePrediction.toPlace()
        if (!place.id) {
          setError('Google Maps did not return a place ID. Choose another result.')
          return
        }
        setSelectedPlaceId(place.id)
        onPlaceSelectedRef.current(place.id)
      } catch {
        setError('Could not select that Google Maps result. Please choose the place again.')
      }
    }

    loadPlacesLibrary()
      .then(({ PlaceAutocompleteElement }) => {
        if (disposed) return
        autocomplete = new PlaceAutocompleteElement({ includedRegionCodes: ['in'] })
        autocomplete.placeholder = 'Search for a venue or address'
        autocomplete.style.width = '100%'
        autocomplete.addEventListener('gmp-select', handlePlaceSelected)
        autocomplete.addEventListener('gmp-error', handleApiError)
        containerRef.current?.append(autocomplete)
        setLoading(false)
      })
      .catch((loadError) => {
        if (disposed) return
        setError(loadError.message || 'Google Maps place search could not be loaded.')
        setLoading(false)
      })

    return () => {
      disposed = true
      autocomplete?.removeEventListener('gmp-select', handlePlaceSelected)
      autocomplete?.removeEventListener('gmp-error', handleApiError)
      autocomplete?.remove()
    }
  }, [])

  return (
    <div className="space-y-2">
      <div
        ref={containerRef}
        className="min-h-10 rounded-xl border border-white/80 bg-white/75 px-3 py-1.5"
      />
      {loading && <p className="text-xs text-slate-500">Loading Google Maps place search…</p>}
      {error && <p role="alert" className="text-xs text-rose-700">{error}</p>}
      {selectedPlaceId && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs">
          <p className="font-semibold text-slate-900">Google Maps place selected</p>
          {venue && <p className="mt-0.5 text-slate-600">Event venue: {venue}</p>}
          {selectedPlaceId && (
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue || 'Selected place')}&query_place_id=${encodeURIComponent(selectedPlaceId)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block font-semibold text-orange-700 hover:text-orange-600"
            >
              Open selected place in Google Maps
            </a>
          )}
        </div>
      )}
    </div>
  )
}
