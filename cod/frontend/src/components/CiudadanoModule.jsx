import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import confetti from 'canvas-confetti';
import { 
  MapPin, 
  Award, 
  History, 
  Trash2, 
  CheckCircle, 
  Info, 
  ShoppingBag, 
  Phone, 
  Clock, 
  PlusCircle, 
  ArrowRight, 
  Camera,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  User,
  QrCode
} from 'lucide-react';

export default function CiudadanoModule({ token, usuario_id }) {
  // Tabs: 'mapa', 'tienda', 'historial'
  const [activeTab, setActiveTab] = useState('mapa');
  
  // User Profile data
  const [user, setUser] = useState(null);
  const [balance, setBalance] = useState(0);
  const [movements, setMovements] = useState([]);
  
  // Map Elements
  const [containers, setContainers] = useState([]);
  const [reports, setReports] = useState([]);
  const [recyclingPoints, setRecyclingPoints] = useState([]);
  const [problemTypes, setProblemTypes] = useState([]);
  
  // Selected elements for details panel
  const [selectedContainer, setSelectedContainer] = useState(null);
  const [selectedRecyclingPoint, setSelectedRecyclingPoint] = useState(null);
  
  // Reporting flows (general basural - 0 EcoCredits)
  const [reportingMode, setReportingMode] = useState(false);
  const [clickedCoords, setClickedCoords] = useState(null);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [newReport, setNewReport] = useState({
    id_tipo_problema: '',
    direccion_texto: '',
    comentarios_adicionales: '',
    foto_url: ''
  });
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoPreview, setPhotoPreview] = useState(null);
  
  // Container QR Scan / Report State Flow (Earning 50 EcoCredits!)
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [containerReport, setContainerReport] = useState({
    estado: 'Lleno',
    comentarios: ''
  });
  
  // Recycling delivery flow (0 EcoCredits)
  const [recycleModalOpen, setRecycleModalOpen] = useState(false);
  const [recycleForm, setRecycleForm] = useState({
    materiales: 'Botellas de Plástico (PET)',
    peso_kg: ''
  });
  
  // Store flows
  const [storeCategories, setStoreCategories] = useState([]);
  const [storeItems, setStoreItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [redeemedCode, setRedeemedCode] = useState(null);
  const [redeemedItem, setRedeemedItem] = useState(null);
  const [userCanjes, setUserCanjes] = useState([]);

  // Leaflet map references
  const mapElementRef = useRef(null);
  const mapRef = useRef(null);
  const markerGroupRef = useRef(null);
  const tempMarkerRef = useRef(null);

  // Fetch Citizen Profile & history
  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/citizen/profile');
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setBalance(data.balance);
        setMovements(data.movements);
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
    }
  };

  // Fetch Map elements
  const fetchMapElements = async () => {
    try {
      const res = await fetch('/api/map/elements');
      if (res.ok) {
        const data = await res.json();
        setContainers(data.containers);
        setReports(data.reports);
        setRecyclingPoints(data.recycling_points);
      }
    } catch (err) {
      console.error("Error fetching map elements:", err);
    }
  };

  // Fetch Problem Types
  const fetchProblemTypes = async () => {
    try {
      const res = await fetch('/api/tipos-problema');
      if (res.ok) {
        const data = await res.json();
        setProblemTypes(data);
        if (data.length > 0) {
          setNewReport(prev => ({ ...prev, id_tipo_problema: data[0].id_tipo_problema }));
        }
      }
    } catch (err) {
      console.error("Error fetching problem types:", err);
    }
  };

  // Fetch Store items
  const fetchStoreItems = async () => {
    try {
      const res = await fetch('/api/store/items');
      if (res.ok) {
        const data = await res.json();
        setStoreCategories(data.categories);
        setStoreItems(data.items);
      }
    } catch (err) {
      console.error("Error fetching store items:", err);
    }
  };

  // Fetch user redeemed vouchers
  const fetchUserCanjes = async () => {
    try {
      const res = await fetch('/api/citizen/canjes');
      if (res.ok) {
        const data = await res.json();
        setUserCanjes(data);
      }
    } catch (err) {
      console.error("Error fetching canjes:", err);
    }
  };

  // On component mount
  useEffect(() => {
    fetchProfile();
    fetchMapElements();
    fetchProblemTypes();
    fetchStoreItems();
    fetchUserCanjes();
  }, []);

  // Map initialization
  useEffect(() => {
    if (activeTab === 'mapa' && mapElementRef.current && !mapRef.current) {
      const map = L.map(mapElementRef.current).setView([-16.5015, -68.1315], 15);
      mapRef.current = map;

      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 20
      }).addTo(map);

      const markerGroup = L.layerGroup().addTo(map);
      markerGroupRef.current = markerGroup;

      map.on('click', (e) => {
        if (reportingMode) {
          const { lat, lng } = e.latlng;
          setClickedCoords({ lat, lng });
          setReportModalOpen(true);
        }
      });
    }

    return () => {
      if (activeTab !== 'mapa' && mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerGroupRef.current = null;
        tempMarkerRef.current = null;
      }
    };
  }, [activeTab, reportingMode]);

  // Update map markers
  useEffect(() => {
    if (activeTab === 'mapa' && mapRef.current && markerGroupRef.current) {
      markerGroupRef.current.clearLayers();

      const getContainerIcon = (estado) => {
        const color = estado === 'Lleno' ? '#ef4444' : (estado === 'Medio' ? '#f59e0b' : '#10b981');
        const pulseClass = estado === 'Lleno' ? 'animate-ping' : '';
        return L.divIcon({
          html: `
            <div style="pointer-events: none; border-color: ${color}" class="relative flex items-center justify-center w-9 h-9 rounded-full bg-white shadow-lg border-2">
              ${estado === 'Lleno' ? `<span class="absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-60 ${pulseClass}"></span>` : ''}
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" style="color: ${color}">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
          `,
          className: '',
          iconSize: [36, 36],
          iconAnchor: [18, 18]
        });
      };

      const getRecyclingIcon = () => {
        return L.divIcon({
          html: `
            <div style="pointer-events: none" class="flex items-center justify-center w-9 h-9 rounded-full bg-emerald-600 text-white shadow-xl border-2 border-white transform transition-transform hover:scale-110">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 6.563m-5.365-.75L13 6h3.5" />
              </svg>
            </div>
          `,
          className: '',
          iconSize: [36, 36],
          iconAnchor: [18, 18]
        });
      };

      const getReportIcon = (prioridad) => {
        const color = prioridad === 'alta' || prioridad === 'critica' ? '#ef4444' : '#f97316';
        return L.divIcon({
          html: `
            <div style="pointer-events: none" class="flex items-center justify-center w-8 h-8 rounded-full bg-amber-500 text-white shadow-md border-2 border-white">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
          `,
          className: '',
          iconSize: [32, 32],
          iconAnchor: [16, 16]
        });
      };

      containers.forEach(container => {
        const marker = L.marker([container.ubicacion_lat, container.ubicacion_lng], {
          icon: getContainerIcon(container.estado)
        }).addTo(markerGroupRef.current);
        
        marker.on('click', (e) => {
          L.DomEvent.stopPropagation(e);
          setSelectedRecyclingPoint(null);
          setSelectedContainer(container);
        });
      });

      recyclingPoints.forEach(point => {
        const marker = L.marker([point.latitud, point.longitud], {
          icon: getRecyclingIcon()
        }).addTo(markerGroupRef.current);
        
        marker.on('click', (e) => {
          L.DomEvent.stopPropagation(e);
          setSelectedContainer(null);
          setSelectedRecyclingPoint(point);
        });
      });

      reports
        .filter(report => !report.id_contenedor)
        .forEach(report => {
        const marker = L.marker([report.latitud, report.longitud], {
          icon: getReportIcon(report.prioridad)
        }).addTo(markerGroupRef.current);
      });

      if (reportingMode && clickedCoords) {
        if (tempMarkerRef.current) {
          tempMarkerRef.current.setLatLng([clickedCoords.lat, clickedCoords.lng]);
        } else {
          tempMarkerRef.current = L.marker([clickedCoords.lat, clickedCoords.lng], {
            icon: L.divIcon({
              html: `
                <div class="flex items-center justify-center w-10 h-10 rounded-full bg-red-600 text-white shadow-2xl border-2 border-white animate-bounce">
                  <span class="text-xs font-bold font-display">¡AQUÍ!</span>
                </div>
              `,
              className: '',
              iconSize: [40, 40],
              iconAnchor: [20, 20]
            })
          }).addTo(markerGroupRef.current);
        }
      } else if (!reportingMode && tempMarkerRef.current) {
        tempMarkerRef.current.remove();
        tempMarkerRef.current = null;
      }
    }
  }, [containers, reports, recyclingPoints, activeTab, reportingMode, clickedCoords]);

  // Handle Photo Upload
  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setPhotoUploading(true);
    setPhotoPreview(URL.createObjectURL(file));
    
    const formData = new FormData();
    formData.append('photo', file);
    
    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });
      if (res.ok) {
        const data = await res.json();
        setNewReport(prev => ({ ...prev, foto_url: data.foto_url }));
      }
    } catch (err) {
      console.error("Error uploading image:", err);
    } finally {
      setPhotoUploading(false);
    }
  };

  // Submit Critical Point Report
  const handleReportSubmit = async (e) => {
    e.preventDefault();
    if (!newReport.id_tipo_problema || !clickedCoords) return;

    try {
      const res = await fetch('/api/report/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_tipo_problema: parseInt(newReport.id_tipo_problema),
          latitud: clickedCoords.lat,
          longitud: clickedCoords.lng,
          direccion_texto: newReport.direccion_texto,
          comentarios_adicionales: newReport.comentarios_adicionales,
          foto_url: newReport.foto_url
        })
      });

      if (res.ok) {
        // Reset form & state
        setReportModalOpen(false);
        setReportingMode(false);
        setClickedCoords(null);
        setNewReport({
          id_tipo_problema: problemTypes[0]?.id_tipo_problema || '',
          direccion_texto: '',
          comentarios_adicionales: '',
          foto_url: ''
        });
        setPhotoPreview(null);
        
        // Refresh data
        fetchProfile();
        fetchMapElements();
      }
    } catch (err) {
      console.error("Error submitting report:", err);
    }
  };

  // Submit Container QR Status Report (Awards 50 EcoCredits)
  const handleContainerStatusSubmit = async (e) => {
    e.preventDefault();
    if (!selectedContainer) return;

    try {
      const res = await fetch('/api/report/container-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_contenedor: selectedContainer.id_contenedor,
          estado: containerReport.estado,
          comentarios_adicionales: containerReport.comentarios
        })
      });

      if (res.ok) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.8 },
          colors: ['#10b981', '#f59e0b', '#ef4444']
        });
        
        setQrModalOpen(false);
        setContainerReport({ estado: 'Lleno', comentarios: '' });
        
        // Update selected container state locally for instantaneous updates
        setSelectedContainer(prev => prev ? { ...prev, estado: containerReport.estado } : null);
        
        fetchProfile();
        fetchMapElements();
      }
    } catch (err) {
      console.error("Error submitting container status:", err);
    }
  };

  // Simulate recycling delivery (0 EcoCredits)
  const handleRecycleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRecyclingPoint || !recycleForm.peso_kg || parseFloat(recycleForm.peso_kg) <= 0) return;

    try {
      const res = await fetch('/api/reciclar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_punto: selectedRecyclingPoint.id_punto,
          materiales: recycleForm.materiales,
          peso_kg: parseFloat(recycleForm.peso_kg)
        })
      });

      if (res.ok) {
        const data = await res.json();
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.8 },
          colors: ['#059669', '#10b981', '#34d399']
        });

        setRecycleModalOpen(false);
        setRecycleForm({
          materiales: 'Botellas de Plástico (PET)',
          peso_kg: ''
        });

        fetchProfile();
        fetchMapElements();
      }
    } catch (err) {
      console.error("Error submitting recycling:", err);
    }
  };

  // Redeem item from store
  const handleRedeemItem = async (item) => {
    if (balance < item.costo_creditos) return;
    
    const canjePoint = recyclingPoints.find(p => p.tipo_punto === 'canje' || p.tipo_punto === 'ambos') || recyclingPoints[0];
    if (!canjePoint) return;

    try {
      const res = await fetch('/api/store/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_item: item.id_item,
          id_punto: canjePoint.id_punto
        })
      });

      if (res.ok) {
        const data = await res.json();
        confetti({
          particleCount: 150,
          spread: 80,
          scalar: 1.2,
          origin: { y: 0.7 }
        });
        
        setRedeemedItem(item);
        setRedeemedCode(data.validation_code);
        
        fetchProfile();
        fetchStoreItems();
        fetchUserCanjes();
      }
    } catch (err) {
      console.error("Error redeeming item:", err);
    }
  };

  const filteredStoreItems = selectedCategory === 'all' 
    ? storeItems 
    : storeItems.filter(item => item.id_categoria.toString() === selectedCategory);

  return (
    <div className="flex flex-col h-screen bg-natural-bg text-natural-dark font-sans overflow-hidden">
      
      {/* HEADER SECTION */}
      <header className="flex items-center justify-between px-6 py-3 bg-white shadow-sm border-b border-gray-100 z-10">
        <div className="flex items-center gap-4">
          <img 
            src="/logo_de_ciudad.png" 
            alt="Gobierno Autónomo Municipal de La Paz" 
            className="h-12 w-auto object-contain" 
            id="gamlp-logo"
          />
          <div className="border-l border-gray-200 pl-4">
            <h1 className="font-display font-bold text-lg tracking-tight text-natural-dark leading-tight">
              EcoRuta <span className="text-natural-sage font-medium">Paceña</span>
            </h1>
            <p className="text-[9px] uppercase font-mono tracking-wider text-natural-stone">Portal del Ciudadano</p>
          </div>
        </div>

        {/* PROFILE BAR */}
        {user && (
          <div className="flex items-center gap-4">
            <div className="hidden md:flex flex-col items-end">
              <span className="font-semibold text-sm text-natural-dark">{user.nombre_completo}</span>
              <span className="text-[10px] text-natural-stone uppercase font-mono font-bold">Barrio: Sopocachi</span>
            </div>
            
            <div className="flex items-center gap-2 bg-natural-bg border border-natural-stone/20 px-3.5 py-1.5 rounded-full shadow-sm hover:border-natural-sage transition-all duration-300">
              <Award className="w-4 h-4 text-amber-500 fill-amber-500/20" />
              <div className="flex flex-col">
                <span className="font-display font-bold text-sm leading-none text-natural-dark">{balance}</span>
                <span className="text-[8px] text-natural-stone uppercase font-bold tracking-wider leading-none mt-0.5">EcoCréditos</span>
              </div>
            </div>

            <div className="w-10 h-10 rounded-full bg-natural-sage/10 border border-natural-sage/20 flex items-center justify-center text-natural-sage font-bold text-sm shadow-inner">
              {user.nombre_completo.split(' ').map(n => n[0]).join('')}
            </div>
          </div>
        )}
      </header>

      {/* MAIN CONTAINER */}
      <div className="flex flex-1 overflow-hidden relative">
        
        {/* SIDEBAR NAVIGATION */}
        <aside className="w-20 md:w-64 bg-white border-r border-gray-100 flex flex-col justify-between py-6 px-3 md:px-4 z-10 shadow-sm">
          <nav className="space-y-1.5">
            <button 
              id="nav-map"
              onClick={() => setActiveTab('mapa')}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all duration-300 ${activeTab === 'mapa' ? 'bg-natural-sage text-white shadow-md' : 'text-natural-stone hover:bg-natural-bg hover:text-natural-dark'}`}
            >
              <MapPin className="w-5 h-5 flex-shrink-0" />
              <span className="hidden md:inline">Mapa de Contenedores</span>
            </button>

            <button 
              id="nav-store"
              onClick={() => setActiveTab('tienda')}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all duration-300 ${activeTab === 'tienda' ? 'bg-natural-sage text-white shadow-md' : 'text-natural-stone hover:bg-natural-bg hover:text-natural-dark'}`}
            >
              <ShoppingBag className="w-5 h-5 flex-shrink-0" />
              <span className="hidden md:inline">Canjear EcoCréditos</span>
            </button>

            <button 
              id="nav-history"
              onClick={() => setActiveTab('historial')}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all duration-300 ${activeTab === 'historial' ? 'bg-natural-sage text-white shadow-md' : 'text-natural-stone hover:bg-natural-bg hover:text-natural-dark'}`}
            >
              <History className="w-5 h-5 flex-shrink-0" />
              <span className="hidden md:inline">Mi Actividad</span>
            </button>
          </nav>

          {/* SIDEBAR NOTICE */}
          <div className="hidden md:block bg-natural-bg/50 border border-natural-stone/10 p-4 rounded-2xl relative overflow-hidden">
            <div className="absolute -right-6 -bottom-6 w-20 h-20 bg-natural-sage/5 rounded-full"></div>
            <h4 className="font-display font-semibold text-xs text-natural-sage uppercase tracking-wider mb-1">EcoCréditos</h4>
            <p className="text-[11px] text-natural-dark/80 leading-relaxed">
              Los EcoCréditos se ganan <strong>únicamente</strong> escaneando el código QR del contenedor para reportar su estado actual.
            </p>
          </div>
        </aside>

        {/* MAIN DISPLAY CONTENT */}
        <main className="flex-1 bg-natural-bg relative overflow-hidden">

          {/* TAB 1: INTERACTIVE MAP */}
          {activeTab === 'mapa' && (
            <div className="flex h-full flex-col md:flex-row relative">
              
              <div className="flex-1 h-full relative z-0">
                <div ref={mapElementRef} id="leaflet-map-view" className="w-full h-full" />
                
                {/* Floating Report Incidental Activation Button (0 EcoCredits) */}
                <div className="absolute top-4 left-14 z-10 flex flex-col gap-2">
                  <button 
                    id="btn-trigger-report"
                    onClick={() => {
                      setReportingMode(!reportingMode);
                      setClickedCoords(null);
                    }}
                    className={`flex items-center gap-2.5 px-4 py-2.5 rounded-full shadow-lg font-medium text-xs tracking-wide transition-all duration-300 ${reportingMode ? 'bg-red-500 text-white animate-pulse-slow' : 'bg-natural-dark text-white hover:bg-natural-sage'}`}
                  >
                    <PlusCircle className="w-4 h-4" />
                    {reportingMode ? 'Cancelar (Toca mapa)' : 'Reportar Basural (0 Pts)'}
                  </button>
                  {reportingMode && (
                    <div className="bg-white/95 text-natural-dark px-3 py-1.5 rounded-lg border border-red-200 text-[10px] shadow-md max-w-xs animate-bounce font-medium">
                      Toca en el mapa para ubicar el basural acumulado.
                    </div>
                  )}
                </div>

                {/* Map Legend */}
                <div className="absolute bottom-4 left-4 z-[1000] bg-white/95 px-3 py-2.5 rounded-xl border border-gray-100 shadow-lg text-[10px] space-y-1.5 font-medium max-w-xs">
                  <div className="font-bold text-[11px] mb-1 border-b border-gray-100 pb-1 uppercase tracking-wider text-natural-stone">Leyenda de Puntos</div>
                  <div className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded-full border border-emerald-600 bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold">✓</span>
                    <span>Eco-Aliado (Reciclaje)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 border border-white inline-block"></span>
                    <span>Contenedor Normal</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded-full bg-amber-500 border border-white inline-block"></span>
                    <span>Contenedor Medio</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded-full bg-red-500 border border-white inline-block"></span>
                    <span>Contenedor LLENO</span>
                  </div>
                </div>
              </div>

              {/* DETAILS SIDE PANEL (Right) */}
              {(selectedContainer || selectedRecyclingPoint) && (
                <div className="w-full md:w-80 bg-white border-l border-gray-100 p-5 flex flex-col justify-between overflow-y-auto z-[9999] shadow-xl h-full">
                  <div>
                    <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-3">
                      <h3 className="font-display font-bold text-sm text-natural-dark uppercase tracking-tight">Detalles del Punto</h3>
                      <button 
                        onClick={() => {
                          if (mapRef.current) mapRef.current.closePopup();
                          setSelectedContainer(null);
                          setSelectedRecyclingPoint(null);
                        }}
                        className="text-gray-400 hover:text-gray-600 text-xs px-2 py-1 bg-gray-50 hover:bg-gray-100 rounded-lg"
                      >
                        Cerrar
                      </button>
                    </div>

                    {/* CASE A: Container Basura Selected */}
                    {selectedContainer && (
                      <div className="space-y-4">
                        <div className="flex items-center gap-3">
                          <div className={`p-3 rounded-2xl ${selectedContainer.estado === 'Lleno' ? 'bg-red-50 text-red-500' : 'bg-emerald-50 text-emerald-500'}`}>
                            <Trash2 className="w-6 h-6" />
                          </div>
                          <div>
                            <span className="text-[10px] uppercase font-mono tracking-widest text-natural-stone">Contenedor Público</span>
                            <h4 className="font-display font-bold text-sm text-natural-dark">{selectedContainer.codigo_qr}</h4>
                          </div>
                        </div>

                        {/* MOCK QR CODE SCAN FRAME */}
                        <div className="flex flex-col items-center justify-center p-4 border border-dashed border-gray-200 rounded-2xl bg-gray-50/50 space-y-2">
                          <QrCode className="w-14 h-14 text-natural-dark" />
                          <span className="text-[9px] uppercase font-mono text-natural-stone">Escanear código QR en el contenedor</span>
                        </div>

                        <div className="bg-natural-bg/50 p-4 rounded-xl space-y-2 border border-natural-stone/5">
                          <div className="flex justify-between text-xs">
                            <span className="text-natural-stone">Capacidad:</span>
                            <span className="font-bold">{selectedContainer.capacidad}</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-natural-stone">Barrio:</span>
                            <span className="font-bold">Sopocachi</span>
                          </div>
                          <div className="flex justify-between text-xs items-center">
                            <span className="text-natural-stone">Estado Actual:</span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${selectedContainer.estado === 'Lleno' ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'}`}>
                              {selectedContainer.estado}
                            </span>
                          </div>
                        </div>

                        <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl space-y-2.5">
                          <h5 className="font-bold text-xs text-emerald-800 flex items-center gap-1.5">
                            <Sparkles className="w-4 h-4 flex-shrink-0" />
                            ¿Reportar Estado del Contenedor?
                          </h5>
                          <p className="text-[11px] text-emerald-700 leading-relaxed">
                            Escanea el QR o simula el reporte de estado. Obtendrás **+50 EcoCréditos** por ayudarnos a monitorear la red.
                          </p>
                          <button
                            id="btn-scan-report-state"
                            onClick={() => setQrModalOpen(true)}
                            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2 rounded-lg transition-all duration-300 flex items-center justify-center gap-1.5"
                          >
                            <QrCode className="w-4 h-4" />
                            Simular Escaneo QR (+50 pts)
                          </button>
                        </div>
                      </div>
                    )}

                    {/* CASE B: Recycling Point Selected */}
                    {selectedRecyclingPoint && (
                      <div className="space-y-4">
                        <div className="flex items-center gap-3">
                          <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-600">
                            <CheckCircle className="w-6 h-6" />
                          </div>
                          <div>
                            <span className="text-[10px] uppercase font-mono tracking-widest text-natural-stone">Eco-Aliado</span>
                            <h4 className="font-display font-bold text-sm text-natural-dark">{selectedRecyclingPoint.nombre}</h4>
                          </div>
                        </div>

                        <div className="space-y-2.5">
                          <div className="flex gap-2 text-xs text-gray-600">
                            <MapPin className="w-4 h-4 text-natural-stone flex-shrink-0 mt-0.5" />
                            <span>{selectedRecyclingPoint.direccion}</span>
                          </div>
                          <div className="flex gap-2 text-xs text-gray-600">
                            <Clock className="w-4 h-4 text-natural-stone flex-shrink-0 mt-0.5" />
                            <span>{selectedRecyclingPoint.horario_atencion || 'Lun-Vie 08:00 - 16:00'}</span>
                          </div>
                          {selectedRecyclingPoint.telefono && (
                            <div className="flex gap-2 text-xs text-gray-600">
                              <Phone className="w-4 h-4 text-natural-stone flex-shrink-0 mt-0.5" />
                              <span>{selectedRecyclingPoint.telefono}</span>
                            </div>
                          )}
                        </div>

                        <div className="border-t border-gray-100 pt-4 mt-2 space-y-3">
                          <h5 className="font-display font-bold text-xs text-natural-dark uppercase tracking-wider">Entrega de Residuos</h5>
                          <p className="text-[11px] text-gray-500 leading-relaxed">
                            Registra tu entrega de plásticos, papel o aluminio para ganar <strong>100 EcoCréditos por kilogramo</strong>.
                          </p>
                          <button
                            id="btn-open-recycle-modal"
                            onClick={() => setRecycleModalOpen(true)}
                            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2 rounded-lg transition-all duration-300 flex items-center justify-center gap-1.5"
                          >
                            <Sparkles className="w-4 h-4" />
                            Entregar Residuos (+100 pts/kg)
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="text-[10px] text-gray-400 font-mono text-center border-t border-gray-100 pt-3 mt-4">
                    Macrodistrito Cotahuma
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: STORE FOR REDEEMING REWARDS */}
          {activeTab === 'tienda' && (
            <div className="h-full overflow-y-auto px-6 py-6 space-y-6">
              
              {/* Promos Banner */}
              <div className="bg-gradient-to-r from-natural-sage to-natural-stone text-white p-6 rounded-3xl shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-mono tracking-widest text-white/70 bg-white/10 px-2.5 py-1 rounded-full">Tienda EcoCréditos</span>
                  <h2 className="font-display font-bold text-xl md:text-2xl">Canjea tus Acciones Verdes</h2>
                  <p className="text-xs text-white/80">Canjea tus créditos ganados al monitorear los contenedores del macrodistrito Cotahuma por beneficios locales.</p>
                </div>
                <div className="bg-white/10 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/15 text-center min-w-[120px]">
                  <span className="text-[10px] uppercase font-mono text-white/60 leading-none">Mi Saldo Disponible</span>
                  <p className="font-display font-bold text-2xl mt-0.5">{balance} pts</p>
                </div>
              </div>

              {/* Categories Navigation */}
              <div className="flex gap-2 border-b border-gray-200 pb-3 overflow-x-auto">
                <button
                  onClick={() => setSelectedCategory('all')}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${selectedCategory === 'all' ? 'bg-natural-dark text-white shadow-sm' : 'text-natural-stone hover:bg-white hover:text-natural-dark'}`}
                >
                  Todos los beneficios
                </button>
                {storeCategories.map(cat => (
                  <button
                    key={cat.id_categoria}
                    onClick={() => setSelectedCategory(cat.id_categoria.toString())}
                    className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap ${selectedCategory === cat.id_categoria.toString() ? 'bg-natural-dark text-white shadow-sm' : 'text-natural-stone hover:bg-white hover:text-natural-dark'}`}
                  >
                    {cat.nombre}
                  </button>
                ))}
              </div>

              {/* Items Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {filteredStoreItems.map(item => {
                  const canAfford = balance >= item.costo_creditos;
                  const isOutOfStock = item.stock <= 0;
                  return (
                    <div key={item.id_item} className="bg-white border border-gray-100 rounded-3xl p-4 flex flex-col justify-between hover:shadow-lg transition-all duration-300">
                      <div>
                        <div className="w-full h-36 rounded-2xl bg-natural-bg/40 flex items-center justify-center border border-gray-100 mb-4 relative overflow-hidden">
                          <img 
                            src={item.imagen_url || "https://api.iconify.design/bi/gift-fill.svg"} 
                            alt={item.nombre} 
                            className="w-12 h-12 text-natural-sage" 
                          />
                          <span className="absolute top-2.5 right-2.5 bg-white/90 backdrop-blur-sm border border-gray-100 text-natural-stone text-[9px] font-bold px-2 py-0.5 rounded-full">
                            Stock: {item.stock}
                          </span>
                        </div>

                        <span className="text-[10px] text-natural-stone uppercase font-mono">{item.categoria_nombre}</span>
                        <h4 className="font-display font-bold text-sm text-natural-dark mt-0.5">{item.nombre}</h4>
                        <p className="text-xs text-gray-500 mt-1 leading-relaxed">{item.descripcion}</p>
                      </div>

                      <div className="mt-4 border-t border-gray-50 pt-3 flex items-center justify-between gap-3">
                        <div className="flex flex-col">
                          <span className="text-[9px] text-natural-stone uppercase font-mono">Costo</span>
                          <span className="font-display font-bold text-sm text-natural-sage">{item.costo_creditos} pts</span>
                        </div>
                        <button
                          onClick={() => handleRedeemItem(item)}
                          disabled={!canAfford || isOutOfStock}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shadow-sm ${!canAfford ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : isOutOfStock ? 'bg-red-50 text-red-400 cursor-not-allowed' : 'bg-natural-sage text-white hover:bg-natural-dark'}`}
                        >
                          {isOutOfStock ? 'Agotado' : 'Canjear'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Redeemed Coupons history Section */}
              <div className="mt-8 border-t border-gray-100 pt-6">
                <h3 className="font-display font-bold text-base mb-4 text-natural-dark">Mis Códigos Canjeados</h3>
                {userCanjes.length === 0 ? (
                  <div className="bg-white border border-gray-100 rounded-3xl p-6 text-center text-xs text-gray-400">
                    Aún no has canjeado ningún beneficio. ¡Acumula EcoCréditos reportando contenedores!
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {userCanjes.map(canje => (
                      <div key={canje.id_canje} className="bg-white border border-gray-100 rounded-2xl p-4 flex justify-between items-start">
                        <div className="space-y-1">
                          <h4 className="font-bold text-sm text-natural-dark">{canje.item_nombre}</h4>
                          <p className="text-[10px] text-gray-400">📍 Reclamar en: {canje.punto_nombre}</p>
                          <div className="flex items-center gap-1.5 mt-2">
                            <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-mono text-xs font-bold">{canje.codigo_validacion}</span>
                            <span className="px-1.5 py-0.5 rounded-full text-[8px] font-bold bg-amber-100 text-amber-800">{canje.estado_canje}</span>
                          </div>
                        </div>
                        <span className="text-[10px] text-gray-400 font-mono">{new Date(canje.fecha_solicitud).toLocaleDateString()}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: USER ACTIVITY HISTORY */}
          {activeTab === 'historial' && (
            <div className="h-full overflow-y-auto px-6 py-6 space-y-6">
              
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="font-display font-bold text-lg text-natural-dark">Mi Actividad Ambiental</h2>
                  <p className="text-xs text-gray-500">Historial completo de aportes y transacciones realizadas en la plataforma.</p>
                </div>
                <button 
                  onClick={fetchProfile}
                  className="flex items-center gap-1 text-xs text-natural-sage font-bold hover:text-natural-dark transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Actualizar historial
                </button>
              </div>

              {/* Profile details card */}
              <div className="bg-white border border-gray-100 rounded-3xl p-6 grid grid-cols-1 md:grid-cols-3 gap-6 shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-natural-sage/10 rounded-2xl flex items-center justify-center text-natural-sage font-bold">
                    <User className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-mono text-natural-stone">Usuario Ciudadano</span>
                    <h3 className="font-bold text-sm text-natural-dark">{user?.nombre_completo}</h3>
                    <p className="text-xs text-gray-400">{user?.correo}</p>
                  </div>
                </div>

                <div className="border-t md:border-t-0 md:border-l border-gray-100 pt-4 md:pt-0 md:pl-6">
                  <span className="text-[10px] uppercase font-mono text-natural-stone">EcoCréditos Disponibles</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="font-display font-bold text-2xl text-natural-sage">{balance}</span>
                    <span className="text-xs text-gray-500">puntos activos</span>
                  </div>
                </div>

                <div className="border-t md:border-t-0 md:border-l border-gray-100 pt-4 md:pt-0 md:pl-6">
                  <span className="text-[10px] uppercase font-mono text-natural-stone">Reportes Validados (QR)</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="font-display font-bold text-2xl text-natural-dark">
                      {movements.filter(m => m.tipo === 'ingreso' && m.concepto === 'reporte_valido').length}
                    </span>
                    <span className="text-xs text-gray-500">reportes de contenedor</span>
                  </div>
                </div>
              </div>

              {/* Movements Table */}
              <div className="bg-white border border-gray-100 rounded-3xl overflow-hidden shadow-sm">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100 text-[10px] uppercase font-mono text-natural-stone tracking-wider">
                      <th className="px-6 py-4">Concepto</th>
                      <th className="px-6 py-4">Descripción</th>
                      <th className="px-6 py-4">Fecha / Hora</th>
                      <th className="px-6 py-4 text-right">Monto (Pts)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-xs">
                    {movements.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="px-6 py-8 text-center text-gray-400">
                          No tienes movimientos registrados en tu historial.
                        </td>
                      </tr>
                    ) : (
                      movements.map(m => {
                        const isIngreso = m.tipo === 'ingreso';
                        const isRewarded = m.monto > 0;
                        return (
                          <tr key={m.id_movimiento} className="hover:bg-gray-50/50 transition">
                            <td className="px-6 py-4 font-semibold capitalize text-natural-dark">
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${!isRewarded ? 'bg-gray-100 text-gray-600' : isIngreso ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                                {m.concepto.replace('_', ' ')}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-gray-600 max-w-sm overflow-hidden text-ellipsis whitespace-nowrap">
                              {m.descripcion}
                            </td>
                            <td className="px-6 py-4 text-gray-400 font-mono">
                              {new Date(m.fecha_hora).toLocaleString()}
                            </td>
                            <td className={`px-6 py-4 font-display font-bold text-right text-sm ${!isRewarded ? 'text-gray-400' : isIngreso ? 'text-emerald-600' : 'text-amber-600'}`}>
                              {!isRewarded ? '0' : isIngreso ? `+${m.monto}` : `-${m.monto}`}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* REPORT MODAL (Reportar Punto Crítico - 0 EcoCredits) */}
      {reportModalOpen && clickedCoords && (
        <div className="fixed inset-0 bg-natural-dark/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-natural-dark text-white px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-base">Crear Reporte Ciudadano</h3>
                <span className="text-[9px] text-white/60 font-mono">Coordenadas: {clickedCoords.lat.toFixed(6)}, {clickedCoords.lng.toFixed(6)}</span>
              </div>
              <button 
                onClick={() => {
                  setReportModalOpen(false);
                  setClickedCoords(null);
                  setPhotoPreview(null);
                }}
                className="text-white/70 hover:text-white text-xs px-2 py-1 rounded bg-white/10"
              >
                Cerrar
              </button>
            </div>

            <form onSubmit={handleReportSubmit} className="p-6 space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-mono font-bold text-natural-stone">Tipo de Incidencia *</label>
                <select
                  required
                  value={newReport.id_tipo_problema}
                  onChange={(e) => setNewReport(prev => ({ ...prev, id_tipo_problema: e.target.value }))}
                  className="w-full bg-natural-bg/50 border border-gray-200 px-3.5 py-2 rounded-xl text-xs focus:outline-none focus:border-natural-sage focus:bg-white"
                >
                  {problemTypes.map(pt => (
                    <option key={pt.id_tipo_problema} value={pt.id_tipo_problema}>{pt.nombre}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-mono font-bold text-natural-stone">Dirección de Referencia *</label>
                <input
                  required
                  type="text"
                  placeholder="Ej. Av. Arce esq. Belisario Salinas"
                  value={newReport.direccion_texto}
                  onChange={(e) => setNewReport(prev => ({ ...prev, direccion_texto: e.target.value }))}
                  className="w-full bg-natural-bg/50 border border-gray-200 px-3.5 py-2 rounded-xl text-xs focus:outline-none focus:border-natural-sage focus:bg-white"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-mono font-bold text-natural-stone">Detalles del Problema</label>
                <textarea
                  rows="3"
                  placeholder="Describe la situación del basural"
                  value={newReport.comentarios_adicionales}
                  onChange={(e) => setNewReport(prev => ({ ...prev, comentarios_adicionales: e.target.value }))}
                  className="w-full bg-natural-bg/50 border border-gray-200 px-3.5 py-2 rounded-xl text-xs focus:outline-none focus:border-natural-sage focus:bg-white resize-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-mono font-bold text-natural-stone">Adjuntar Evidencia Fotográfica</label>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 px-4 py-2.5 bg-natural-bg hover:bg-natural-stone/10 border border-dashed border-gray-300 rounded-xl cursor-pointer transition text-xs font-semibold text-natural-dark">
                    <Camera className="w-4 h-4 text-natural-stone" />
                    <span>{photoUploading ? 'Subiendo...' : 'Seleccionar Foto'}</span>
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handlePhotoUpload} 
                      className="hidden" 
                    />
                  </label>
                  {photoPreview && (
                    <div className="w-14 h-14 rounded-lg overflow-hidden border border-gray-200 relative bg-gray-50 flex-shrink-0">
                      <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-amber-50 text-amber-800 p-3.5 rounded-2xl text-[11px] leading-relaxed flex gap-2.5 border border-amber-100">
                <Info className="w-4.5 h-4.5 text-amber-600 flex-shrink-0 mt-0.5" />
                <p>
                  Nota: El reporte de basurales ayuda al GAMLP a priorizar zonas de limpieza urbana. Esta acción comunitaria **no otorga EcoCréditos**.
                </p>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setReportModalOpen(false);
                    setClickedCoords(null);
                    setPhotoPreview(null);
                  }}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-500 hover:bg-gray-50 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={photoUploading}
                  className="px-5 py-2 rounded-xl bg-natural-dark hover:bg-natural-sage text-white text-xs font-bold transition shadow-sm"
                >
                  Enviar Reporte
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONTAINER STATE QR DIALOG (Earning 50 EcoCredits!) */}
      {qrModalOpen && selectedContainer && (
        <div className="fixed inset-0 bg-natural-dark/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-emerald-600 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <QrCode className="w-5 h-5" />
                <div>
                  <h3 className="font-display font-bold text-base">QR Escaneado: {selectedContainer.codigo_qr}</h3>
                  <span className="text-[10px] text-emerald-100">Ubicación: Sopocachi</span>
                </div>
              </div>
              <button 
                onClick={() => setQrModalOpen(false)}
                className="text-white/70 hover:text-white text-xs px-2 py-1 rounded bg-white/10"
              >
                Cerrar
              </button>
            </div>

            <form onSubmit={handleContainerStatusSubmit} className="p-6 space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-mono font-bold text-natural-stone">Estado del Contenedor *</label>
                <select
                  value={containerReport.estado}
                  onChange={(e) => setContainerReport(prev => ({ ...prev, estado: e.target.value }))}
                  className="w-full bg-natural-bg/50 border border-gray-200 px-3.5 py-2.5 rounded-xl text-xs focus:outline-none focus:border-emerald-600 focus:bg-white"
                >
                  <option value="Lleno">🔴 LLENO (Desbordado / Requiere Recolección)</option>
                  <option value="Medio">🟡 MEDIO (Contenedor con uso a la mitad)</option>
                  <option value="Activo">🟢 VACÍO / NORMAL (Disponible para uso)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-mono font-bold text-natural-stone">Comentarios sobre el Estado</label>
                <textarea
                  rows="3"
                  placeholder="Detalles sobre el contenedor (ej. tiene basura a los lados)"
                  value={containerReport.comentarios}
                  onChange={(e) => setContainerReport(prev => ({ ...prev, comentarios: e.target.value }))}
                  className="w-full bg-natural-bg/50 border border-gray-200 px-3.5 py-2.5 rounded-xl text-xs focus:outline-none focus:border-emerald-600 focus:bg-white resize-none"
                />
              </div>

              <div className="bg-emerald-50 text-emerald-800 p-4 rounded-2xl text-[11px] leading-relaxed border border-emerald-100">
                <div className="font-bold flex items-center gap-1.5 mb-1">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  Recompensa Verde:
                </div>
                <p>
                  Por reportar el estado de los contenedores a través de su código QR ganarás **+50 EcoCréditos** en tu perfil ciudadano.
                </p>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setQrModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-500 hover:bg-gray-50 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-sm"
                >
                  Reportar Estado (+50 pts)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RECYCLE SIMULATOR MODAL (0 EcoCredits) */}
      {recycleModalOpen && selectedRecyclingPoint && (
        <div className="fixed inset-0 bg-natural-dark/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-emerald-600 text-white px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-base">Registrar Entrega de Residuos</h3>
                <span className="text-[10px] text-emerald-100">Punto: {selectedRecyclingPoint.nombre}</span>
              </div>
              <button 
                onClick={() => setRecycleModalOpen(false)}
                className="text-white/70 hover:text-white text-xs px-2 py-1 rounded bg-white/10"
              >
                Cerrar
              </button>
            </div>

            <form onSubmit={handleRecycleSubmit} className="p-6 space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-mono font-bold text-natural-stone">Material a Entregar *</label>
                <select
                  value={recycleForm.materiales}
                  onChange={(e) => setRecycleForm(prev => ({ ...prev, materiales: e.target.value }))}
                  className="w-full bg-natural-bg/50 border border-gray-200 px-3.5 py-2.5 rounded-xl text-xs focus:outline-none focus:border-emerald-600 focus:bg-white"
                >
                  <option value="Botellas de Plástico (PET)">Botellas de Plástico (PET)</option>
                  <option value="Papel y Cartón">Papel y Cartón</option>
                  <option value="Latas de Aluminio">Latas de Aluminio</option>
                  <option value="Vidrio">Vidrio</option>
                  <option value="Residuos Orgánicos compostables">Residuos Orgánicos compostables</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-mono font-bold text-natural-stone">Peso Estimado (Kilogramos) *</label>
                <div className="relative">
                  <input
                    required
                    type="number"
                    step="0.1"
                    min="0.1"
                    placeholder="Ej. 2.5"
                    value={recycleForm.peso_kg}
                    onChange={(e) => setRecycleForm(prev => ({ ...prev, peso_kg: e.target.value }))}
                    className="w-full bg-natural-bg/50 border border-gray-200 pl-3.5 pr-10 py-2.5 rounded-xl text-xs focus:outline-none focus:border-emerald-600 focus:bg-white"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-natural-stone">kg</span>
                </div>
              </div>

              <div className="bg-emerald-50 text-emerald-800 p-4 rounded-2xl text-[11px] leading-relaxed border border-emerald-100">
                <div className="font-bold flex items-center gap-1.5 mb-1">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  Créditos a recibir:
                </div>
                <p>
                  Obtendrás <strong>{recycleForm.peso_kg ? Math.floor(parseFloat(recycleForm.peso_kg) * 100) : 0} EcoCréditos</strong> por esta entrega (100 pts por kilogramo).
                </p>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setRecycleModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-500 hover:bg-gray-50 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-sm"
                >
                  Confirmar Entrega (+{recycleForm.peso_kg ? Math.floor(parseFloat(recycleForm.peso_kg) * 100) : 0} pts)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VOUCHER VALIDATION SUCCESS MODAL */}
      {redeemedCode && redeemedItem && (
        <div className="fixed inset-0 bg-natural-dark/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl border border-gray-100 text-center p-6 animate-in fade-in zoom-in-95 duration-200 space-y-4">
            <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle className="w-10 h-10" />
            </div>
            
            <div className="space-y-1">
              <h3 className="font-display font-bold text-lg text-natural-dark">¡Canje Realizado!</h3>
              <p className="text-xs text-gray-500">Tu código de validación ha sido generado correctamente.</p>
            </div>

            <div className="bg-natural-bg/50 p-5 rounded-2xl border border-natural-stone/10 space-y-3">
              <span className="text-[9px] uppercase font-mono text-natural-stone block">Presenta este código en el aliado</span>
              <span className="text-xl font-mono font-bold tracking-widest bg-white border border-gray-200 px-4 py-2 rounded-xl text-natural-dark block select-all">
                {redeemedCode}
              </span>
              <span className="text-xs font-semibold text-natural-sage block">{redeemedItem.nombre}</span>
            </div>

            <button
              onClick={() => {
                setRedeemedCode(null);
                setRedeemedItem(null);
              }}
              className="w-full bg-natural-dark hover:bg-natural-sage text-white text-xs font-bold py-2.5 rounded-xl transition"
            >
              Listo, Cerrar
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
