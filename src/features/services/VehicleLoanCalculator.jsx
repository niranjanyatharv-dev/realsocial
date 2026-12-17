import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Calculator, Car, Bike, Zap, Sparkles } from 'lucide-react';

const VehicleLoanCalculator = () => {
  const navigate = useNavigate();
  
  const [vehicleType, setVehicleType] = useState('car'); // 'car' | 'bike'
  const [vehiclePrice, setVehiclePrice] = useState(1800000); // 18 Lakh
  const [downPayment, setDownPayment] = useState(300000); // 3 Lakh
  const [interestRate, setInterestRate] = useState(7.9); // 7.9% group rate
  const [tenureYears, setTenureYears] = useState(5); // 5 years
  const [isEV, setIsEV] = useState(false);
  const [evSubsidy, setEvSubsidy] = useState(50000); // 50k subsidy

  const effectivePrice = isEV ? Math.max(0, vehiclePrice - evSubsidy) : vehiclePrice;
  const loanAmount = Math.max(0, effectivePrice - downPayment);

  // EMI Calculation during render
  const P = loanAmount;
  const R = interestRate / 12 / 100;
  const N = tenureYears * 12;

  let emi = 0;
  let totalPayment = 0;
  let totalInterest = 0;

  if (P > 0 && R > 0 && N > 0) {
    emi = Math.round((P * R * Math.pow(1 + R, N)) / (Math.pow(1 + R, N) - 1));
    totalPayment = emi * N;
    totalInterest = totalPayment - P;
  }

  const handleTypeChange = (type) => {
    setVehicleType(type);
    if (type === 'bike') {
      setVehiclePrice(165000);
      setDownPayment(25000);
      setTenureYears(3);
      setEvSubsidy(15000);
    } else {
      setVehiclePrice(1800000);
      setDownPayment(300000);
      setTenureYears(5);
      setEvSubsidy(50000);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
  };

  return (
    <div className="feed-column" style={{ background: 'var(--bg-main)', minHeight: '100vh', paddingBottom: '64px' }}>
      
      {/* Header */}
      <div style={{ padding: '16px', background: 'var(--bg-surface)', borderBottom: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', gap: '12px', position: 'sticky', top: 0, zIndex: 10 }}>
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
          <ChevronLeft size={24} />
        </button>
        <h2 style={{ fontSize: '1.25rem', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Calculator size={20} color="var(--primary-blue)" /> Auto Loan & EV EMI Calculator
        </h2>
      </div>

      <div style={{ padding: '16px' }}>
        
        {/* Vehicle Type Toggle */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
          <button
            onClick={() => handleTypeChange('car')}
            style={{
              padding: '12px', borderRadius: 'var(--radius-md)', cursor: 'pointer',
              border: `2px solid ${vehicleType === 'car' ? 'var(--primary-blue)' : 'var(--border-medium)'}`,
              background: vehicleType === 'car' ? '#eff6ff' : 'var(--bg-surface)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              fontWeight: 700, color: vehicleType === 'car' ? 'var(--primary-blue)' : 'var(--text-primary)'
            }}
          >
            <Car size={18} /> Car / SUV / Fleet
          </button>

          <button
            onClick={() => handleTypeChange('bike')}
            style={{
              padding: '12px', borderRadius: 'var(--radius-md)', cursor: 'pointer',
              border: `2px solid ${vehicleType === 'bike' ? 'var(--primary-blue)' : 'var(--border-medium)'}`,
              background: vehicleType === 'bike' ? '#eff6ff' : 'var(--bg-surface)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              fontWeight: 700, color: vehicleType === 'bike' ? 'var(--primary-blue)' : 'var(--text-primary)'
            }}
          >
            <Bike size={18} /> Bike / Scooter / EV
          </button>
        </div>

        {/* Results Card */}
        <div style={{ 
          background: 'linear-gradient(135deg, var(--text-primary), #1e293b)', 
          borderRadius: 'var(--radius-lg)', padding: '24px', color: 'white', marginBottom: '24px',
          boxShadow: 'var(--shadow-md)'
        }}>
          <span style={{ fontSize: '0.85rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Estimated Monthly EMI</span>
          <div style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '20px', letterSpacing: '-0.5px' }}>
            {formatCurrency(emi)} <span style={{ fontSize: '1rem', fontWeight: 400, color: '#94a3b8' }}>/ month</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '16px' }}>
            <div>
              <span style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block' }}>Loan Principal</span>
              <strong style={{ fontSize: '1.1rem' }}>{formatCurrency(loanAmount)}</strong>
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block' }}>Total Interest</span>
              <strong style={{ fontSize: '1.1rem' }}>{formatCurrency(totalInterest)}</strong>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 16, background: 'rgba(37, 99, 235, 0.2)', padding: '6px 12px', borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', color: '#93c5fd' }}>
            <Sparkles size={14} /> Unlocks RealSocial Group ROI of 7.9% (vs 9.5% standard bank rate)
          </div>
        </div>

        {/* Controls */}
        <div style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)', padding: '24px', border: '1px solid var(--border-light)' }}>
          
          {/* EV Toggle */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 16, borderBottom: '1px solid var(--border-light)', marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Zap size={20} color="#10b981" />
              <div>
                <strong style={{ fontSize: '0.9rem' }}>Electric Vehicle (EV) State Subsidy</strong>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>Deduct up to {formatCurrency(evSubsidy)} under FAME-II/State EV policy</span>
              </div>
            </div>
            <input
              type="checkbox"
              checked={isEV}
              onChange={(e) => setIsEV(e.target.checked)}
              style={{ width: 20, height: 20, accentColor: 'var(--primary-blue)' }}
            />
          </div>

          {/* Vehicle Price */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>On-Road Vehicle Price</label>
              <span style={{ fontWeight: 700, color: 'var(--primary-blue)' }}>{formatCurrency(vehiclePrice)}</span>
            </div>
            <input 
              type="range" 
              min={vehicleType === 'bike' ? 50000 : 500000} 
              max={vehicleType === 'bike' ? 500000 : 5000000} 
              step={vehicleType === 'bike' ? 5000 : 50000}
              value={vehiclePrice} 
              onChange={(e) => setVehiclePrice(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--primary-blue)' }}
            />
          </div>

          {/* Down Payment */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Down Payment</label>
              <span style={{ fontWeight: 700, color: 'var(--primary-blue)' }}>{formatCurrency(downPayment)}</span>
            </div>
            <input 
              type="range" 
              min={vehicleType === 'bike' ? 10000 : 100000} 
              max={vehiclePrice * 0.7} 
              step={vehicleType === 'bike' ? 5000 : 25000}
              value={downPayment} 
              onChange={(e) => setDownPayment(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--primary-blue)' }}
            />
          </div>

          {/* Loan Tenure */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Loan Tenure</label>
              <span style={{ fontWeight: 700, color: 'var(--primary-blue)' }}>{tenureYears} Years</span>
            </div>
            <input 
              type="range" 
              min={1} 
              max={vehicleType === 'bike' ? 5 : 7} 
              step={1}
              value={tenureYears} 
              onChange={(e) => setTenureYears(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--primary-blue)' }}
            />
          </div>

          {/* Interest Rate */}
          <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Interest Rate (p.a)</label>
              <span style={{ fontWeight: 700, color: 'var(--primary-blue)' }}>{interestRate}%</span>
            </div>
            <input 
              type="range" 
              min={6.5} 
              max={14.0} 
              step={0.1}
              value={interestRate} 
              onChange={(e) => setInterestRate(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--primary-blue)' }}
            />
          </div>

          <button
            className="btn-primary"
            style={{ width: '100%', padding: '14px', borderRadius: 'var(--radius-md)', fontSize: '1rem', marginTop: 12 }}
            onClick={() => navigate('/bulk-buy')}
          >
            Apply for Pre-Approved Vehicle Loan
          </button>
        </div>

      </div>
    </div>
  );
};

export default VehicleLoanCalculator;
