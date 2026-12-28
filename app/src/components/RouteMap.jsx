import { useEffect, useRef } from 'react'
import L from 'leaflet'

const keyParam = '?key=cb1_5tmm_1_d1eab55a1d73870c9ff76f25'

const TILES = {
  light: `https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png${keyParam}`,
  dark: `https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png${keyParam}`,
}

const NO_POINTS = []

const fountainIcon = (dark) => {
  const surface = dark ? '#172820' : '#ffffff'
  const ink = dark ? '#b9ef68' : '#2f8053'
  return L.divIcon({
    className: '',
    html: `<div style="width:22px;height:22px;border-radius:9999px;background:${surface};border:1.5px solid ${ink};display:grid;place-items:center;box-shadow:0 1px 4px #0003"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="${ink}" stroke-width="2.5"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg></div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  })
}

const startIcon = (symbol, dark) =>
  L.divIcon({
    className: '',
    html: `<div style="width:28px;height:28px;border-radius:9999px;background:${dark ? '#b9ef68' : '#2f8053'};color:${dark ? '#1b3423' : '#ffffff'};border:2px solid ${dark ? '#172820' : '#ffffff'};display:grid;place-items:center;font-size:13px;font-weight:700;box-shadow:0 2px 6px #0004">${symbol}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  })

// Full-screen CARTO map with crisp 2x retina tiles and optional zoomed runner follow.
export default function RouteMap({
  path,
  walkedPath,
  previewPath,
  fountains = NO_POINTS,
  runner,
  followRunner = false,
  endMarker = false,
  dark = false,
  paddingBottom = 320,
  paddingTop = 90,
  className = 'fixed inset-0 z-0 mx-auto max-w-[430px]',
}) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const tileRef = useRef(null)
  const layersRef = useRef(null)
  const runnerRef = useRef(null)
  const fittedRef = useRef(false)

  useEffect(() => {
    const map = L.map(containerRef.current, { zoomControl: false, attributionControl: true })
    tileRef.current = L.tileLayer(dark ? TILES.dark : TILES.light, {
      maxZoom: 19,
      tileSize: 256,
      detectRetina: true,
      attribution: '&copy; OSM &copy; CARTO',
    }).addTo(map)
    layersRef.current = L.layerGroup().addTo(map)
    mapRef.current = map
    return () => {
      map.remove()
      mapRef.current = null
      runnerRef.current = null
      fittedRef.current = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!tileRef.current) return
    tileRef.current.setUrl(dark ? TILES.dark : TILES.light)
  }, [dark])

  useEffect(() => {
    const layers = layersRef.current
    if (!layers) return
    layers.clearLayers()
    if (!path?.length && !walkedPath?.length) return

    const ink = dark ? '#b9ef68' : '#2f8053'
    const muted = dark ? '#8ca896' : '#769182'

    if (!path?.length) {
      // Free runs have no future geometry, POIs or destination.
      if (walkedPath.length > 1) {
        L.polyline(walkedPath, { color: ink, weight: 5, lineJoin: 'round' }).addTo(layers)
        L.marker(walkedPath[0], { icon: startIcon('&#9873;', dark) }).addTo(layers)
      }
      if (!fittedRef.current) {
        mapRef.current.setView(runner, 16, { animate: false })
        fittedRef.current = true
      }
      return
    }

    if (previewPath?.length) {
      L.polyline(previewPath, { color: ink, weight: 5, opacity: 0.9, dashArray: '8 8', lineJoin: 'round' }).addTo(layers)
      L.polyline(path, { color: muted, weight: 4, opacity: 0.45, lineJoin: 'round' }).addTo(layers)
    } else {
      L.polyline(path, { color: ink, weight: 5, opacity: 0.95, lineJoin: 'round' }).addTo(layers)
    }

    if (walkedPath?.length > 1) {
      L.polyline(walkedPath, { color: muted, weight: 5, opacity: 0.9, lineJoin: 'round' }).addTo(layers)
    }

    L.marker(endMarker ? path.at(-1) : path[0], { icon: startIcon(endMarker ? '&#10003;' : '&#9873;', dark) }).addTo(layers)
    fountains.forEach((p) => L.marker(p, { icon: fountainIcon(dark) }).addTo(layers))

    if (!followRunner) {
      mapRef.current.fitBounds(L.latLngBounds(path), {
        maxZoom: 17,
        paddingTopLeft: [36, paddingTop],
        paddingBottomRight: [36, paddingBottom],
        animate: false,
      })
    } else if (!fittedRef.current) {
      mapRef.current.setView(runner ?? path[0], 16, { animate: false })
      fittedRef.current = true
    }
  }, [path, walkedPath, previewPath, fountains, endMarker, dark, paddingTop, paddingBottom, followRunner, runner])

  useEffect(() => {
    if (!runner || !mapRef.current) return
    if (!runnerRef.current) {
      runnerRef.current = L.marker(runner, { icon: startIcon('&#8593;', dark) }).addTo(mapRef.current)
    } else {
      runnerRef.current.setLatLng(runner)
      runnerRef.current.setIcon(startIcon('&#8593;', dark))
    }
    if (followRunner) {
      mapRef.current.setView(runner, 16, { animate: true, duration: 0.6 })
    }
  }, [runner, followRunner, dark])

  return <div ref={containerRef} className={className} />
}
