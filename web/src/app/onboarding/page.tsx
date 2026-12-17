"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import styles from './onboarding.module.css';

export default function Onboarding() {
  const router = useRouter();
  const { switchRole } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate login by switching role to a known user (e.g. buyer)
    await switchRole('usr_3');
    router.push('/');
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>Welcome Back</h1>
        <p className={styles.subtitle}>Log in to RealSocial</p>
        
        <form onSubmit={handleSubmit}>
          <div className={styles.stepContent}>
            <div className={styles.inputGroup}>
              <label>Email Address</label>
              <input 
                type="email" 
                className={styles.input} 
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                placeholder="john@example.com"
                required
              />
            </div>
            <div className={styles.inputGroup}>
              <label>Password</label>
              <input 
                type="password" 
                className={styles.input} 
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                placeholder="••••••••"
                required
              />
            </div>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
              <button type="submit" className={styles.button}>Log In</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
