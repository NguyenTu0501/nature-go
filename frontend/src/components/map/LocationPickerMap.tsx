import { useEffect } from 'react'
import L from 'leaflet'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'

const pickerIcon = L.divIcon({
  className: 'custom-picker-marker',
  html: '<div class="h-6 w-6 rounded-full border-3 border-white bg-emerald-600 shadow-lg ring-4 ring-emerald-500/30"></div>',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
})

function MapClickHandler({
  onSelect,
}: {
  onSelect: (lat: number, lng: number) => void
}) {
  useMapEvents({
    click(e) {
      onSelect(
        Number(e.latlng.lat.toFixed(6)),
        Number(e.latlng.lng.toFixed(6)),
      )
    },
  })
  return null
}

function MapRecenter({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap()
  useEffect(() => {
    map.setView([lat, lng], map.getZoom(), { animate: true })
  }, [lat, lng, map])
  return null
}

interface LocationPickerMapProps {
  latitude: number
  longitude: number
  onChange: (lat: number, lng: number) => void
}

export function LocationPickerMap({
  latitude,
  longitude,
  onChange,
}: LocationPickerMapProps) {
  return (
    <div className="h-64 sm:h-72 w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
      <MapContainer
        center={[latitude, longitude]}
        zoom={14}
        scrollWheelZoom
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapClickHandler onSelect={onChange} />
        <MapRecenter lat={latitude} lng={longitude} />
        <Marker position={[latitude, longitude]} icon={pickerIcon} />
      </MapContainer>
    </div>
  )
}
