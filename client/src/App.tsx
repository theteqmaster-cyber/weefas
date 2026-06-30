import { useEffect, useState } from 'react';
import './index.css';
import RoverModel from './RoverModel';

interface Biolife {
  type: string;
  name: string;
  status: string;
  action: string;
}

interface Sector {
  id: string;
  row: number;
  col: number;
  temperature: number;
  moisture: number;
  ph: number;
  yieldPrediction: number;
  status: 'healthy' | 'warning' | 'critical';
  biolife: Biolife[];
}

interface RoverStatus {
  battery: number;
  sensors: number;
  state: string;
  lastScan: string;
  nextScan: string;
}

interface FarmData {
  timestamp: number;
  weeksAhead: number;
  totalYield: string;
  avgMoisture: string;
  criticalWeedsCount: number;
  pestAlertsCount: number;
  roverStatus: RoverStatus;
  sectors: Sector[];
}

function App() {
  const [farmData, setFarmData] = useState<FarmData | null>(null);
  const [weeksAhead, setWeeksAhead] = useState<number>(0);
  const [isComputing, setIsComputing] = useState(false);
  const [selectedSector, setSelectedSector] = useState<Sector | null>(null);

  // 3D Rotation State
  const [rotation, setRotation] = useState({ x: 55, z: 45 });
  const [isDragging, setIsDragging] = useState(false);
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setLastMousePos({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const deltaX = e.clientX - lastMousePos.x;
    const deltaY = e.clientY - lastMousePos.y;
    setRotation(prev => ({
      x: Math.max(20, Math.min(80, prev.x - deltaY * 0.5)),
      z: prev.z - deltaX * 0.5
    }));
    setLastMousePos({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = () => setIsDragging(false);

  useEffect(() => {
    // We only fetch once because the physical rover only scans once a week.
    // The state stays static until the user simulates the AI prediction.
    if (weeksAhead > 0 || isComputing) return;
    
    const fetchLiveData = async () => {
      try {
        const response = await fetch(`http://localhost:3001/api/farm?weekOffset=0`);
        const data = await response.json();
        setFarmData(data);
        if (selectedSector) {
          const updatedSector = data.sectors.find((s: Sector) => s.id === selectedSector.id);
          if (updatedSector) setSelectedSector(updatedSector);
        }
      } catch (error) {
        console.error("Error fetching live data:", error);
      }
    };

    fetchLiveData();
  }, [weeksAhead, isComputing, selectedSector]);

  const simulateNextWeek = async () => {
    setIsComputing(true);
    const nextWeek = weeksAhead + 1;
    setWeeksAhead(nextWeek);
    
    // Fake AI computation delay for the "wow" factor
    setTimeout(async () => {
      try {
        const response = await fetch(`http://localhost:3001/api/farm?weekOffset=${nextWeek}`);
        const data = await response.json();
        setFarmData(data);
        setIsComputing(false);
      } catch (error) {
        console.error("Error during simulation:", error);
        setIsComputing(false);
      }
    }, 2500);
  };

  const resetSimulation = async () => {
    setWeeksAhead(0);
    setIsComputing(true);
    setTimeout(async () => {
      try {
        const response = await fetch(`http://localhost:3001/api/farm?weekOffset=0`);
        const data = await response.json();
        setFarmData(data);
        setIsComputing(false);
      } catch (error) {
        console.error("Error resetting:", error);
        setIsComputing(false);
      }
    }, 1000);
  };

  if (!farmData && !isComputing) {
    return <div className="app-container" style={{justifyContent: 'center', alignItems: 'center'}}>Initializing Weefas AI Core...</div>;
  }

  const alerts = farmData?.sectors.filter(s => s.status !== 'healthy').length || 0;
  const isRoverActive = farmData?.roverStatus?.state?.includes('Active');

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo">
          🌱 WEEFAS
        </div>
        <div className="status-badge" style={{ borderColor: isComputing ? 'var(--warning-amber)' : 'var(--neon-emerald)', color: isComputing ? 'var(--warning-amber)' : 'var(--neon-emerald)', background: isComputing ? 'rgba(245, 158, 11, 0.1)' : 'rgba(16, 185, 129, 0.1)' }}>
          {isComputing ? "AI PROCESSING..." : (weeksAhead === 0 ? "WEEKLY SCAN DATA LOADED" : `SIMULATION: WEEK ${weeksAhead}`)}
        </div>
      </header>

      <main className="dashboard">
        {/* Left Panel */}
        <section className="side-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Rover Status */}
          <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h2 className="panel-title" style={{ marginBottom: '0' }}>Rover Hardware</h2>
            
            {/* The 3D Interactive Rover Component */}
            <RoverModel />

            <div className="rover-status-indicator">
              <div className={`rover-dot ${!isRoverActive ? 'docked' : ''}`}></div>
              <span style={{ fontWeight: 600, color: isRoverActive ? 'var(--neon-emerald)' : 'var(--text-secondary)', letterSpacing: '1px' }}>
                {farmData?.roverStatus?.state?.toUpperCase()}
              </span>
            </div>
            <div className="data-row">
              <span className="data-label">Battery Level</span>
              <span className="data-value">{farmData?.roverStatus?.battery}%</span>
            </div>
            <div className="data-row">
              <span className="data-label">Sensor Health</span>
              <span className="data-value">{farmData?.roverStatus?.sensors}%</span>
            </div>
            <div className="data-row">
              <span className="data-label">Last Scan</span>
              <span className="data-value">{farmData?.roverStatus?.lastScan}</span>
            </div>
            <div className="data-row">
              <span className="data-label">Next Scan</span>
              <span className="data-value">{farmData?.roverStatus?.nextScan}</span>
            </div>
          </div>

          <div className="glass-panel">
            <h2 className="panel-title">Farm Overview</h2>
            <div className="data-row">
              <span className="data-label">Avg Moisture</span>
              <span className="data-value">{farmData?.avgMoisture || '--'}%</span>
            </div>
            <div className="data-row">
              <span className="data-label">Active Alerts</span>
              <span className="data-value" style={{color: alerts > 0 ? 'var(--warning-amber)' : 'inherit'}}>{alerts} Sectors</span>
            </div>
            <div className="data-row">
              <span className="data-label">Invasive Weeds</span>
              <span className="data-value" style={{color: (farmData?.criticalWeedsCount || 0) > 0 ? 'var(--critical-red)' : 'var(--neon-emerald)'}}>
                {farmData?.criticalWeedsCount} Detected
              </span>
            </div>
            <div className="data-row">
              <span className="data-label">Pest Outbreaks</span>
              <span className="data-value" style={{color: (farmData?.pestAlertsCount || 0) > 0 ? 'var(--warning-amber)' : 'var(--neon-emerald)'}}>
                {farmData?.pestAlertsCount} Sectors
              </span>
            </div>
          </div>
        </section>

        {/* Center Map */}
        <section 
          className="farm-container"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          style={{ cursor: isDragging ? 'grabbing' : 'grab', userSelect: 'none' }}
        >
          {isComputing && (
            <div className="ai-computing-overlay">
              <div className="spinner"></div>
              <div className="computing-text">Simulating Biolife Dynamics...</div>
            </div>
          )}
          
          <div 
            className="farm-grid" 
            style={{ 
              opacity: isComputing ? 0.3 : 1,
              transform: `rotateX(${rotation.x}deg) rotateZ(${rotation.z}deg)`,
              transition: isDragging ? 'none' : 'opacity 0.5s ease'
            }}
          >
            {farmData?.sectors.map(sector => (
              <div 
                key={sector.id} 
                onClick={() => setSelectedSector(sector)}
                className={`sector ${sector.status} ${selectedSector?.id === sector.id ? 'selected' : ''}`}
                title={`Sector ${sector.id}`}
                style={{ cursor: 'pointer' }}
              >
                <div className="sector-top">
                  {/* Visual marker if weed is present and needs eradication */}
                  {sector.biolife.some(b => b.type === 'Weed' && b.action === 'Eradicate') && (
                    <div style={{ position: 'absolute', top: '2px', right: '2px', width: '6px', height: '6px', borderRadius: '50%', background: 'var(--critical-red)', boxShadow: '0 0 5px var(--critical-red)' }} title="Invasive Weeds"></div>
                  )}
                  {/* Visual marker for pests */}
                  {sector.biolife.some(b => b.type === 'Pest') && (
                    <div className="pest-dot" title="Pest Infestation"></div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Right Panel */}
        <section className="side-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Yield Prediction */}
          <div className="glass-panel">
            <h2 className="panel-title">Yield Prediction</h2>
            <div className="data-row" style={{flexDirection: 'column', gap: '0.5rem'}}>
              <span className="data-label">Estimated Harvest</span>
              <span className="data-value" style={{fontSize: '1.5rem', color: 'var(--neon-emerald)'}}>
                {farmData?.totalYield || '--'} Tonnes
              </span>
            </div>
            {weeksAhead > 0 && (
              <p style={{fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.5rem'}}>
                AI Simulated prediction for Week {weeksAhead}
              </p>
            )}
          </div>

          {/* Selected Sector Details */}
          <div className="glass-panel" style={{ flex: 1, overflowY: 'auto' }}>
            <h2 className="panel-title">Sector Analysis</h2>
            {selectedSector ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ paddingBottom: '0.5rem', borderBottom: '1px solid var(--glass-border)', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '1.25rem', color: 'var(--neon-emerald)', fontWeight: 'bold' }}>
                    Sector {selectedSector.id}
                  </span>
                </div>
                <div className="data-row">
                  <span className="data-label">Status</span>
                  <span className={`data-value ${selectedSector.status === 'healthy' ? 'text-emerald' : 'text-amber'}`} style={{textTransform: 'capitalize', color: selectedSector.status === 'healthy' ? 'var(--neon-emerald)' : 'var(--warning-amber)'}}>
                    {selectedSector.status}
                  </span>
                </div>
                <div className="data-row">
                  <span className="data-label">Moisture Level</span>
                  <span className="data-value">{selectedSector.moisture.toFixed(1)}%</span>
                </div>
                <div className="data-row">
                  <span className="data-label">Expected Yield</span>
                  <span className="data-value">{selectedSector.yieldPrediction.toFixed(1)} T</span>
                </div>
                
                {/* Biolife Section */}
                <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', marginTop: '1rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem' }}>
                  Biolife Scanned
                </h3>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
                  {selectedSector.biolife.map((bio, idx) => (
                    <div key={idx} className={`biolife-card ${bio.type.toLowerCase()}`}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                        <span style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>{bio.name}</span>
                        <span className={`bio-badge ${bio.type.toLowerCase()}`}>{bio.type}</span>
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Status: {bio.status}</div>
                      
                      {bio.action !== 'None' && (
                        <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', fontWeight: 600, color: bio.action === 'Eradicate' ? 'var(--critical-red)' : 'var(--warning-amber)' }}>
                          AI REC: {bio.action}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

              </div>
            ) : (
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', textAlign: 'center', fontSize: '0.9rem', fontStyle: 'italic', padding: '2rem 0' }}>
                Tap on any farm sector on the grid to view localized Biolife and environmental data.
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Timeline Controls */}
      <footer className="timeline-container">
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '2rem' }}>
          {weeksAhead > 0 && (
            <button 
              className="simulate-btn" 
              onClick={resetSimulation} 
              disabled={isComputing}
              style={{ background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--text-secondary)', boxShadow: 'none' }}
            >
              Reset to Live
            </button>
          )}
          
          <button 
            className="simulate-btn" 
            onClick={simulateNextWeek}
            disabled={isComputing || weeksAhead >= 12}
          >
            {isComputing ? 'Computing...' : (weeksAhead === 0 ? 'Simulate Next Week' : `Simulate Week ${weeksAhead + 1}`)}
          </button>
        </div>
      </footer>
    </div>
  );
}

export default App;
