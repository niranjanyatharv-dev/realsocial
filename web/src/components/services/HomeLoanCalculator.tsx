'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, Calculator, Building, IndianRupee, Clock, Percent, ShieldCheck } from 'lucide-react';

const HomeLoanCalculator = () => {
  const router = useRouter();
  
  const [propertyPrice, setPropertyPrice] = useState(10000000); // 1 Cr
  const [downPayment, setDownPayment] = useState(2000000); // 20 Lakhs
  const [interestRate, setInterestRate] = useState(8.5); // 8.5%
  const [tenureYears, setTenureYears] = useState(20); // 20 years

  const [emi, setEmi] = useState(0);
  const [totalInterest, setTotalInterest] = useState(0);
  const [totalPayment, setTotalPayment] = useState(0);

  const loanAmount = propertyPrice - downPayment;

  useEffect(() => {
    // EMI Calculation
    // EMI = [P x R x (1+R)^N]/[(1+R)^N-1]
    const P = loanAmount;
    const R = interestRate / 12 / 100; // Monthly interest rate
    const N = tenureYears * 12; // Tenure in months

    if (P > 0 && R > 0 && N > 0) {
      const calculatedEmi = Math.round((P * R * Math.pow(1 + R, N)) / (Math.pow(1 + R, N) - 1));
      const calculatedTotalPayment = calculatedEmi * N;
      const calculatedTotalInterest = calculatedTotalPayment - P;

      setEmi(calculatedEmi);
      setTotalPayment(calculatedTotalPayment);
      setTotalInterest(calculatedTotalInterest);
    } else {
      setEmi(0);
      setTotalPayment(0);
      setTotalInterest(0);
    }
  }, [propertyPrice, downPayment, interestRate, tenureYears]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
  };

  return (
    <div className="feed-column" style={{ background: 'var(--bg-main)', minHeight: '100vh', paddingBottom: '64px' }}>
      
      {/* Header */}
      <div style={{ padding: '16px', background: 'var(--bg-surface)', borderBottom: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', gap: '12px', position: 'sticky', top: 0, zIndex: 10 }}>
        <button onClick={() => router.back()} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
          <ChevronLeft size={24} />
        </button>
        <h2 style={{ fontSize: '1.25rem', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Calculator size={20} color="var(--primary-blue)" /> EMI Calculator
        </h2>
      </div>

      <div style={{ padding: '16px' }}>
        
        {/* Results Card */}
        <div style={{ background: 'var(--primary-blue)', color: 'white', borderRadius: 'var(--radius-lg)', padding: '24px', marginBottom: '24px', boxShadow: '0 10px 25px -5px rgba(2, 132, 199, 0.4)' }}>
          <h3 style={{ fontSize: '0.9rem', fontWeight: 500, margin: '0 0 8px', opacity: 0.9 }}>Estimated Monthly EMI</h3>
          <div style={{ fontSize: '2.5rem', fontWeight: 700, margin: '0 0 24px' }}>{formatCurrency(emi)}</div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <span style={{ fontSize: '0.8rem', opacity: 0.8, display: 'block', marginBottom: 4 }}>Principal Amount</span>
              <span style={{ fontWeight: 600 }}>{formatCurrency(loanAmount)}</span>
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', opacity: 0.8, display: 'block', marginBottom: 4 }}>Total Interest</span>
              <span style={{ fontWeight: 600 }}>{formatCurrency(totalInterest)}</span>
            </div>
            <div style={{ gridColumn: '1 / -1', borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: '16px', marginTop: '8px' }}>
              <span style={{ fontSize: '0.8rem', opacity: 0.8, display: 'block', marginBottom: 4 }}>Total Payment (Principal + Interest)</span>
              <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>{formatCurrency(totalPayment)}</span>
            </div>
          </div>
        </div>

        {/* Inputs */}
        <div style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)', padding: '24px', border: '1px solid var(--border-light)' }}>
          <h3 style={{ fontSize: '1.1rem', margin: '0 0 24px' }}>Loan Details</h3>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', fontWeight: 600, marginBottom: '12px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Building size={16}/> Property Price</span>
              <span style={{ color: 'var(--primary-blue)' }}>{formatCurrency(propertyPrice)}</span>
            </label>
            <input 
              type="range" min="1000000" max="100000000" step="100000" 
              value={propertyPrice} onChange={(e) => setPropertyPrice(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--primary-blue)' }}
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', fontWeight: 600, marginBottom: '12px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><IndianRupee size={16}/> Down Payment</span>
              <span style={{ color: 'var(--primary-blue)' }}>{formatCurrency(downPayment)}</span>
            </label>
            <input 
              type="range" min="0" max={propertyPrice} step="100000" 
              value={downPayment} onChange={(e) => setDownPayment(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--primary-blue)' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '8px' }}>
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}><Percent size={14}/> Interest Rate</label>
              <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-main)', border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-md)', padding: '10px' }}>
                <input type="number" step="0.1" value={interestRate} onChange={e => setInterestRate(Number(e.target.value))} style={{ width: '100%', border: 'none', background: 'transparent', outline: 'none' }} />
                <span style={{ color: 'var(--text-secondary)' }}>%</span>
              </div>
            </div>
            
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}><Clock size={14}/> Loan Tenure</label>
              <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-main)', border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-md)', padding: '10px' }}>
                <input type="number" value={tenureYears} onChange={e => setTenureYears(Number(e.target.value))} style={{ width: '100%', border: 'none', background: 'transparent', outline: 'none' }} />
                <span style={{ color: 'var(--text-secondary)' }}>Yrs</span>
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div style={{ marginTop: '24px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 'var(--radius-lg)', padding: '24px', textAlign: 'center' }}>
          <ShieldCheck size={32} color="#16a34a" style={{ marginBottom: 12 }} />
          <h3 style={{ margin: '0 0 8px', fontSize: '1.1rem', color: '#166534' }}>Ready to apply?</h3>
          <p style={{ margin: '0 0 16px', fontSize: '0.9rem', color: '#15803d' }}>Get pre-approved for your home loan through our trusted banking partners at the lowest interest rates.</p>
          <button className="btn-primary" style={{ width: '100%', background: '#16a34a', border: 'none', boxShadow: '0 4px 12px rgba(22, 163, 74, 0.3)' }}>
            Request Home Loan
          </button>
        </div>

      </div>
    </div>
  );
};

export default HomeLoanCalculator;
