"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, Calculator, Car, Bike, Zap, Sparkles } from 'lucide-react';

export const VehicleLoanCalculator = () => {
  const router = useRouter();
  
  const [vehicleType, setVehicleType] = useState<'car' | 'bike'>('car');
  const [vehiclePrice, setVehiclePrice] = useState(1800000);
  const [downPayment, setDownPayment] = useState(300000);
  const [interestRate, setInterestRate] = useState(7.9);
  const [tenureYears, setTenureYears] = useState(5);
  const [isEV, setIsEV] = useState(false);
  const [evSubsidy, setEvSubsidy] = useState(50000);

  const effectivePrice = isEV ? Math.max(0, vehiclePrice - evSubsidy) : vehiclePrice;
  const loanAmount = Math.max(0, effectivePrice - downPayment);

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

  const handleTypeChange = (type: 'car' | 'bike') => {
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

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
  };

  return (
    <div style={{ background: 'var(--bg-main, #f8fafc)', minHeight: '100vh', paddingBottom: '70px' }}>
      
      {/* Header */}
      <div style={{
        padding: '20px', background: 'white', borderBottom: '1px solid var(--border-light, #e2e8f0)',
        display: 'flex', alignItems: 'center', gap: 12, position: 'sticky', top: 0, zIndex: 10
      }}>
        <button onClick={() => router.back()} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
          <ChevronLeft size={24} />
        </button>
        <h2 style={{ fontSize: '1.25rem', margin: 0, display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
          <Calculator size={20} color="var(--primary-blue, #2563eb)" /> Auto Loan & EV EMI Calculator
        </h2>
      </div>

      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '24px 16px' }}>
        
        {/* Toggle Car vs Bike */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
          <button
            onClick={() => handleTypeChange('car')}
            style={{
              padding: '14px', borderRadius: 12, border: vehicleType === 'car' ? '2px solid var(--primary-blue, #2563eb)' : '1px solid #e2e8f0',
              background: vehicleType === 'car' ? '#eff6ff' : 'white', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontWeight: 700,
              color: vehicleType === 'car' ? 'var(--primary-blue, #2563eb)' : '#475569'
            }}
          >
            <Car size={20} /> Car / SUV Loan
          </button>

          <button
            onClick={() => handleTypeChange('bike')}
            style={{
              padding: '14px', borderRadius: 12, border: vehicleType === 'bike' ? '2px solid var(--primary-blue, #2563eb)' : '1px solid #e2e8f0',
              background: vehicleType === 'bike' ? '#eff6ff' : 'white', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontWeight: 700,
              color: vehicleType === 'bike' ? 'var(--primary-blue, #2563eb)' : '#475569'
            }}
          >
            <Bike size={20} /> Two-Wheeler Loan
          </button>
        </div>

        {/* EMI Result Card */}
        <div style={{
          background: 'linear-gradient(135deg, #1e293b, #0f172a)', color: 'white',
          padding: '24px', borderRadius: 16, marginBottom: 24, textAlign: 'center',
          boxShadow: '0 8px 24px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '0.82rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>
            Estimated Monthly EMI
          </div>
          <div style={{ fontSize: '2.5rem', fontWeight: 900, color: '#60a5fa', margin: '6px 0' }}>
            {formatCurrency(emi)} <span style={{ fontSize: '1rem', color: '#94a3b8', fontWeight: 400 }}>/ mo</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: 18, borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 14 }}>
            <div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Loan Amount</div>
              <div style={{ fontSize: '1rem', fontWeight: 700 }}>{formatCurrency(loanAmount)}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Total Interest</div>
              <div style={{ fontSize: '1rem', fontWeight: 700, color: '#f87171' }}>{formatCurrency(totalInterest)}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Total Payable</div>
              <div style={{ fontSize: '1rem', fontWeight: 700, color: '#4ade80' }}>{formatCurrency(totalPayment)}</div>
            </div>
          </div>
        </div>

        {/* Inputs */}
        <div style={{ background: 'white', padding: '24px', borderRadius: 16, border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: 20 }}>
          
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <label style={{ fontSize: '0.88rem', fontWeight: 600 }}>Vehicle Price</label>
              <span style={{ fontWeight: 700, color: 'var(--primary-blue, #2563eb)' }}>{formatCurrency(vehiclePrice)}</span>
            </div>
            <input
              type="range"
              min={vehicleType === 'bike' ? 50000 : 500000}
              max={vehicleType === 'bike' ? 500000 : 5000000}
              step={vehicleType === 'bike' ? 5000 : 25000}
              value={vehiclePrice}
              onChange={(e) => setVehiclePrice(Number(e.target.value))}
              style={{ width: '100%' }}
            />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <label style={{ fontSize: '0.88rem', fontWeight: 600 }}>Down Payment</label>
              <span style={{ fontWeight: 700, color: 'var(--primary-blue, #2563eb)' }}>{formatCurrency(downPayment)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={vehiclePrice * 0.8}
              step={10000}
              value={downPayment}
              onChange={(e) => setDownPayment(Number(e.target.value))}
              style={{ width: '100%' }}
            />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <label style={{ fontSize: '0.88rem', fontWeight: 600 }}>Interest Rate (% p.a.)</label>
              <span style={{ fontWeight: 700, color: 'var(--primary-blue, #2563eb)' }}>{interestRate}% (RealSocial Bulk Rate)</span>
            </div>
            <input
              type="range"
              min={6.5}
              max={15}
              step={0.1}
              value={interestRate}
              onChange={(e) => setInterestRate(Number(e.target.value))}
              style={{ width: '100%' }}
            />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <label style={{ fontSize: '0.88rem', fontWeight: 600 }}>Tenure (Years)</label>
              <span style={{ fontWeight: 700, color: 'var(--primary-blue, #2563eb)' }}>{tenureYears} Years</span>
            </div>
            <input
              type="range"
              min={1}
              max={7}
              step={1}
              value={tenureYears}
              onChange={(e) => setTenureYears(Number(e.target.value))}
              style={{ width: '100%' }}
            />
          </div>

          <button
            onClick={() => router.push('/bulk-buy')}
            style={{
              background: 'var(--primary-blue, #2563eb)', color: 'white', border: 'none',
              padding: '14px', borderRadius: 10, fontWeight: 700, fontSize: '0.95rem',
              cursor: 'pointer', marginTop: 10
            }}
          >
            Apply This EMI to Active Bulk Buy Deals →
          </button>
        </div>

      </div>
    </div>
  );
};

export default VehicleLoanCalculator;

