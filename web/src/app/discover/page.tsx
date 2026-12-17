"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search, MapPin, Sparkles, SlidersHorizontal, ShieldCheck, Building2,
  Car, Users, Calculator, Briefcase, ArrowRight, RotateCcw, Bookmark,
  Tag, Timer, CheckCircle2, Star
} from 'lucide-react';
import { API_BASE_URL } from '@/config/api';
import { mockVehicles } from '@/data/vehicleData';
import { mockDealers } from '@/data/dealerBrandData';
import { initialMockFeed } from '@/data/mockFeed';

type DiscoverTab = 'all' | 'properties' | 'vehicles' | 'deals' | 'dealers';

interface UnifiedItem {
  id: string;
  kind: 'property' | 'vehicle' | 'deal' | 'dealer';
  title: string;
  subtitle: string;
  location: string;
  city: string;
  priceText: string;
  numericPrice: number;
  image: string;
  fallbackImage: string;
  badge: string;
  verified: boolean;
  isBulkDeal?: boolean;
  isElectric?: boolean;
  isReady?: boolean;
  metaLeft?: string;
  metaRight?: string;
  progressPct?: number;
  colors?: { name: string; hex: string }[];
  href: string;
}

const DEFAULT_PROP_IMG = 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=1200&auto=format&fit=crop';
const DEFAULT_CAR_IMG = 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1200&auto=format&fit=crop';
const DEFAULT_BIKE_IMG = 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=1200&auto=format&fit=crop';

const parseNumericPrice = (val: any): number => {
  if (typeof val === 'number' && !Number.isNaN(val)) return val;
  const str = String(val || '').toLowerCase();
  const num = parseFloat(str.replace(/[^0-9.]/g, ''));
  if (Number.isNaN(num)) return 0;
  if (str.includes('cr')) return num * 10000000;
  if (str.includes('lakh') || /\d\s*l\b/.test(str)) return num * 100000;
  return num;
};

const QUICK_PROMPTS = [
  '3 BHK in Pune',
  'Electric SUV bulk deal',
  'Bikes under 2 Lakh',
  'Luxury Villas'
];

export default function DiscoverPage() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<DiscoverTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('All');
  const [sortBy, setSortBy] = useState<'recommended' | 'price_asc' | 'price_desc'>('recommended');
  const [showFilters, setShowFilters] = useState(false);
  const [isAiSearching, setIsAiSearching] = useState(false);
  const [aiNote, setAiNote] = useState('');

  // Toggleable quick filters
  const [onlyBulkDeals, setOnlyBulkDeals] = useState(false);
  const [onlyElectric, setOnlyElectric] = useState(false);
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [onlyReady, setOnlyReady] = useState(false);
  const [maxBudgetLakhs, setMaxBudgetLakhs] = useState<string>('Any');
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  // Live backend datasets
  const [projects, setProjects] = useState<any[]>([]);
  const [properties, setProperties] = useState<any[]>([]);
  const [deals, setDeals] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [dealers, setDealers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadAll = async () => {
      setLoading(true);
      try {
        const [projRes, propRes, dealRes, vehRes, dlrRes] = await Promise.allSettled([
          fetch(`${API_BASE_URL}/api/v1/projects`).then(r => r.json()),
          fetch(`${API_BASE_URL}/api/v1/properties`).then(r => r.json()),
          fetch(`${API_BASE_URL}/api/v1/groups/deals`).then(r => r.json()),
          fetch(`${API_BASE_URL}/api/v1/dealers/vehicles/all`).then(r => r.json()),
          fetch(`${API_BASE_URL}/api/v1/dealers`).then(r => r.json())
        ]);

        if (!active) return;

        if (projRes.status === 'fulfilled' && projRes.value?.status === 'success') {
          setProjects(projRes.value.data || []);
        }
        if (propRes.status === 'fulfilled' && propRes.value?.status === 'success') {
          setProperties(propRes.value.data || []);
        }
        if (dealRes.status === 'fulfilled' && dealRes.value?.status === 'success') {
          setDeals(dealRes.value.data || []);
        }
        if (vehRes.status === 'fulfilled' && vehRes.value?.status === 'success') {
          const liveVeh = vehRes.value.data || [];
          setVehicles([...liveVeh, ...mockVehicles.filter(mv => !liveVeh.some((lv: any) => lv.id === mv.id))]);
        } else {
          setVehicles(mockVehicles);
        }
        if (dlrRes.status === 'fulfilled' && dlrRes.value?.status === 'success') {
          const liveDlr = dlrRes.value.data || [];
          setDealers([...liveDlr, ...mockDealers.filter(md => !liveDlr.some((ld: any) => ld.id === md.id))]);
        } else {
          setDealers(mockDealers);
        }
      } catch (err) {
        console.error('Failed loading discover catalog:', err);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadAll();
    return () => { active = false; };
  }, []);

  const allItems: UnifiedItem[] = useMemo(() => {
    const items: UnifiedItem[] = [];

    // 1. Live Projects
    projects.forEach((p: any) => {
      const city = p.city || 'Pune';
      const price = p.priceRange || (p.startingPrice ? `₹${Number(p.startingPrice).toLocaleString()}` : 'Price on Request');
      items.push({
        id: `proj-${p.id}`,
        kind: 'property',
        title: p.name || p.title || 'Residential Project',
        subtitle: p.business?.name || p.developerName || 'Verified Builder',
        location: `${p.locality ? `${p.locality}, ` : ''}${city}`,
        city,
        priceText: price,
        numericPrice: parseNumericPrice(p.startingPrice || price),
        image: p.media?.[0]?.url || p.coverUrl || DEFAULT_PROP_IMG,
        fallbackImage: DEFAULT_PROP_IMG,
        badge: p.possessionStatus === 'Ready to Move' ? 'Ready to Move' : 'New Launch',
        verified: Boolean(p.reraNumber || p.business?.verificationStatus === 'verified'),
        isReady: p.possessionStatus === 'Ready to Move',
        metaLeft: p.configurations?.map((c: any) => c.bhk).join(', ') || '2, 3 BHK',
        metaRight: p.propertyType || 'Project',
        href: p.slug ? `/projects/${p.slug}` : `/business/${p.businessId || ''}`
      });
    });

    // 2. Live Properties
    properties.forEach((pr: any) => {
      const city = pr.city || pr.location || 'Pune';
      const price = pr.price ? `₹${Number(pr.price).toLocaleString()}` : 'Price on Request';
      items.push({
        id: `prop-${pr.id}`,
        kind: 'property',
        title: pr.title || 'Property Listing',
        subtitle: pr.propertyType || 'Apartment',
        location: city,
        city,
        priceText: price,
        numericPrice: parseNumericPrice(pr.price),
        image: pr.imageUrl || DEFAULT_PROP_IMG,
        fallbackImage: DEFAULT_PROP_IMG,
        badge: pr.propertyType || 'Property',
        verified: true,
        isReady: true,
        metaLeft: pr.bedrooms ? `${pr.bedrooms} BHK` : (pr.areaSqft ? `${pr.areaSqft} sq.ft` : 'Residential'),
        metaRight: pr.areaSqft ? `${pr.areaSqft} sq.ft` : 'Listing',
        href: pr.projectId ? `/projects/${pr.projectId}` : '/groups'
      });
    });

    // Fallback property highlights from mockFeed if backend properties/projects are sparse
    if (projects.length === 0 && properties.length === 0) {
      initialMockFeed
        .filter((f: any) => f.category === 'properties')
        .forEach((f: any) => {
          const city = (f.location || 'Pune').split(',').pop()?.trim() || 'Pune';
          items.push({
            id: `feedprop-${f.id}`,
            kind: 'property',
            title: f.title,
            subtitle: f.builder || f.author || 'Builder Project',
            location: f.location || 'Pune',
            city,
            priceText: f.price || 'On Request',
            numericPrice: parseNumericPrice(f.price),
            image: f.image || DEFAULT_PROP_IMG,
            fallbackImage: DEFAULT_PROP_IMG,
            badge: f.tag || 'Featured Project',
            verified: Boolean(f.isVerified),
            isBulkDeal: Boolean(f.bulkDeal),
            isReady: true,
            metaLeft: f.bhk || '2, 3 BHK',
            metaRight: 'RERA Verified',
            href: f.bulkDeal ? '/groups' : '/'
          });
        });
    }

    // 3. Vehicles (Live dealer added + catalog)
    vehicles.forEach((v: any) => {
      const isBike = v.category === 'bikes' || v.category === 'bike';
      const isEv = String(v.subCategory || v.fuelType || v.name || '').toLowerCase().includes('ev') ||
                   String(v.subCategory || v.fuelType || '').toLowerCase().includes('electric');
      const city = String(v.location || 'Pune').split(',')[0].trim();
      items.push({
        id: `veh-${v.id}`,
        kind: 'vehicle',
        title: v.name,
        subtitle: `${v.brand || 'Auto'} • ${v.dealer || 'Authorized Dealer'}`,
        location: v.location || 'Pune',
        city,
        priceText: v.price || 'Ex-Showroom',
        numericPrice: parseNumericPrice(v.price),
        image: v.coverImg || (isBike ? DEFAULT_BIKE_IMG : DEFAULT_CAR_IMG),
        fallbackImage: isBike ? DEFAULT_BIKE_IMG : DEFAULT_CAR_IMG,
        badge: v.bulkBuyAvailable ? 'Bulk Deal Live' : (v.subCategory || 'Ready Stock'),
        verified: Boolean(v.isVerified),
        isBulkDeal: Boolean(v.bulkBuyAvailable),
        isElectric: isEv,
        isReady: true,
        metaLeft: v.specs?.mileage || v.specs?.range || (isBike ? 'Two-Wheeler' : 'Passenger'),
        metaRight: v.specs?.transmission || v.subCategory || 'Showroom',
        colors: v.colors,
        href: `/vehicle/${v.id}`
      });
    });

    // 4. Live Group Deals (Real Estate & Automotive)
    deals.forEach((d: any) => {
      const isAuto = d.business?.category === 'dealer' ||
                     d.business?.category === 'auto_dealer' ||
                     String(d.config || '').startsWith('Car •') ||
                     String(d.config || '').startsWith('Bike •');
      const isBike = String(d.config || '').startsWith('Bike');
      const fallback = isAuto ? (isBike ? DEFAULT_BIKE_IMG : DEFAULT_CAR_IMG) : DEFAULT_PROP_IMG;
      const joined = d.members?.length || 0;
      const needed = d.buyersNeeded || 10;
      const city = String(d.location || d.business?.city || 'Pune').split(',')[0].trim();
      const grp = Number(d.groupPrice || 0);
      items.push({
        id: `deal-${d.id}`,
        kind: 'deal',
        title: d.title,
        subtitle: d.business?.name || (isAuto ? 'Authorized Dealer Group' : 'Builder Group Pool'),
        location: d.location || 'Pune',
        city,
        priceText: grp > 0 ? `₹${grp.toLocaleString()}` : 'Group Price',
        numericPrice: grp,
        image: d.imageUrl || d.project?.media?.[0]?.url || fallback,
        fallbackImage: fallback,
        badge: isAuto ? 'Auto Bulk Pool' : 'Group Deal',
        verified: d.business?.verificationStatus === 'verified',
        isBulkDeal: true,
        isElectric: String(d.title + ' ' + (d.config || '')).toLowerCase().includes('ev'),
        metaLeft: `${joined} / ${needed} Buyers`,
        metaRight: d.config || (isAuto ? 'Fleet Allocation' : 'Volume Discount'),
        progressPct: Math.min(100, Math.round((joined / needed) * 100)),
        href: `/groups/${d.id}`
      });
    });

    // 5. Dealers & Showrooms
    dealers.forEach((dlr: any) => {
      const city = String(dlr.city || 'Pune').trim();
      items.push({
        id: `dlr-${dlr.id}`,
        kind: 'dealer',
        title: dlr.name,
        subtitle: dlr.brandName || 'Authorized Auto Dealership',
        location: `${dlr.address ? `${dlr.address}, ` : ''}${city}`,
        city,
        priceText: `${dlr.vehiclesCount ?? 0} Vehicles`,
        numericPrice: 0,
        image: dlr.coverImg || DEFAULT_CAR_IMG,
        fallbackImage: DEFAULT_CAR_IMG,
        badge: `${dlr.openDeals ?? 0} Bulk Pools`,
        verified: Boolean(dlr.isVerified),
        isBulkDeal: (dlr.openDeals || 0) > 0,
        metaLeft: `★ ${dlr.rating || 4.8}`,
        metaRight: 'Test Drive Hub',
        href: `/dealer/${dlr.id}`
      });
    });

    return items;
  }, [projects, properties, vehicles, deals, dealers]);

  const availableCities = useMemo(() => {
    const set = new Set<string>(['Pune', 'Mumbai', 'Bangalore']);
    allItems.forEach(item => {
      if (item.city && item.city.length < 30) set.add(item.city);
    });
    return ['All', ...Array.from(set).sort()];
  }, [allItems]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const budgetMax = maxBudgetLakhs === 'Any' ? Infinity : Number(maxBudgetLakhs) * 100000;

    let result = allItems.filter(item => {
      if (activeTab === 'properties' && item.kind !== 'property') return false;
      if (activeTab === 'vehicles' && item.kind !== 'vehicle') return false;
      if (activeTab === 'deals' && item.kind !== 'deal') return false;
      if (activeTab === 'dealers' && item.kind !== 'dealer') return false;

      if (selectedCity !== 'All' && !item.city.toLowerCase().includes(selectedCity.toLowerCase())) return false;
      if (onlyBulkDeals && !item.isBulkDeal) return false;
      if (onlyElectric && !item.isElectric) return false;
      if (onlyVerified && !item.verified) return false;
      if (onlyReady && !item.isReady) return false;
      if (budgetMax !== Infinity && item.numericPrice > 0 && item.numericPrice > budgetMax) return false;

      if (q) {
        const haystack = `${item.title} ${item.subtitle} ${item.location} ${item.badge} ${item.metaLeft || ''} ${item.metaRight || ''}`.toLowerCase();
        const terms = q.split(/\s+/).filter(Boolean);
        // Match full phrase or meaningful keywords (skipping filler words like "in", "under", "for")
        const fillers = new Set(['in', 'under', 'below', 'above', 'for', 'with', 'near', 'and', 'or']);
        const keyTerms = terms.filter(t => !fillers.has(t) && !/^\d+$/.test(t) && t !== 'lakh' && t !== 'lakhs' && t !== 'cr');
        if (keyTerms.length > 0 && !keyTerms.every(t => haystack.includes(t)) && !haystack.includes(q)) {
          return false;
        }
      }

      return true;
    });

    if (sortBy === 'price_asc') {
      result = [...result].sort((a, b) => (a.numericPrice || Infinity) - (b.numericPrice || Infinity));
    } else if (sortBy === 'price_desc') {
      result = [...result].sort((a, b) => b.numericPrice - a.numericPrice);
    }
    return result;
  }, [allItems, activeTab, searchQuery, selectedCity, onlyBulkDeals, onlyElectric, onlyVerified, onlyReady, maxBudgetLakhs, sortBy]);

  const counts = useMemo(() => ({
    all: allItems.length,
    properties: allItems.filter(i => i.kind === 'property').length,
    vehicles: allItems.filter(i => i.kind === 'vehicle').length,
    deals: allItems.filter(i => i.kind === 'deal').length,
    dealers: allItems.filter(i => i.kind === 'dealer').length
  }), [allItems]);

  const runSmartSearch = async (queryText: string) => {
    const trimmed = queryText.trim();
    if (!trimmed) return;
    setIsAiSearching(true);
    setAiNote('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/search/nl-query`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: trimmed })
      });
      const json = await res.json();
      if (json.status === 'success' && json.data?.filters) {
        const f = json.data.filters;
        const notes: string[] = [];
        if (f.assetCategory === 'car' || f.assetCategory === 'bike' || f.assetCategory === 'ev') {
          setActiveTab(f.isBulkBuy ? 'deals' : 'vehicles');
          notes.push(f.assetCategory === 'bike' ? 'Two-Wheelers' : 'Cars & SUVs');
        } else if (f.isBulkBuy) {
          setActiveTab('deals');
          notes.push('Bulk Deals');
        }
        if (f.fuelType && f.fuelType.toLowerCase().includes('electric')) {
          setOnlyElectric(true);
          notes.push('Electric / EV');
        }
        if (f.city) {
          setSelectedCity(f.city);
          notes.push(f.city);
        }
        if (f.budget?.max) {
          setMaxBudgetLakhs(String(Math.round(f.budget.max / 100000)));
          notes.push(f.budget.label);
        }
        if (notes.length > 0) {
          setAiNote(`Smart filters applied: ${notes.join(' • ')}`);
        }
      }
    } catch {
      // Local instant search already filters smoothly even if NL endpoint is offline
    } finally {
      setIsAiSearching(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSmartSearch(searchQuery);
  };

  const handleQuickPrompt = (prompt: string) => {
    setSearchQuery(prompt);
    runSmartSearch(prompt);
  };

  const handleResetFilters = () => {
    setActiveTab('all');
    setSearchQuery('');
    setSelectedCity('All');
    setOnlyBulkDeals(false);
    setOnlyElectric(false);
    setOnlyVerified(false);
    setOnlyReady(false);
    setMaxBudgetLakhs('Any');
    setSortBy('recommended');
    setAiNote('');
  };

  const toggleSave = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setSavedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const hasActiveFilters =
    activeTab !== 'all' ||
    searchQuery.trim() !== '' ||
    selectedCity !== 'All' ||
    onlyBulkDeals ||
    onlyElectric ||
    onlyVerified ||
    onlyReady ||
    maxBudgetLakhs !== 'Any';

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-main, #f8fafc)', paddingBottom: 90, fontFamily: 'Inter, sans-serif' }}>
      {/* Clean Hero + Smart Search Header */}
      <div style={{ background: 'white', borderBottom: '1px solid #e2e8f0', padding: '24px 20px 18px' }}>
        <div style={{ maxWidth: 1120, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
            <div>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', fontWeight: 700, color: '#2563eb', background: '#eff6ff', padding: '4px 10px', borderRadius: 999, marginBottom: 8 }}>
                <Sparkles size={13} /> SMART MULTI-ASSET DISCOVERY
              </span>
              <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.4px' }}>
                Discover Homes, Cars &amp; Bulk Deals
              </h1>
              <p style={{ margin: '4px 0 0', fontSize: '0.9rem', color: '#64748b' }}>
                Search across verified projects, dealer inventory, and live group buying pools in one place.
              </p>
            </div>
            {hasActiveFilters && (
              <button
                onClick={handleResetFilters}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#f1f5f9', color: '#334155', border: 'none', padding: '8px 14px', borderRadius: 10, fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer' }}
              >
                <RotateCcw size={14} /> Reset Filters
              </button>
            )}
          </div>

          {/* Search Input */}
          <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: '1 1 320px' }}>
              <Search size={18} color="#94a3b8" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder='Search properties, cars, bikes, dealers or try "Electric SUV in Pune"...'
                style={{
                  width: '100%',
                  padding: '13px 16px 13px 44px',
                  borderRadius: 14,
                  border: '1.5px solid #cbd5e1',
                  background: '#f8fafc',
                  fontSize: '0.94rem',
                  color: '#0f172a',
                  outline: 'none'
                }}
              />
            </div>

            <button
              type="submit"
              disabled={isAiSearching}
              style={{
                background: '#2563eb',
                color: 'white',
                border: 'none',
                padding: '13px 22px',
                borderRadius: 14,
                fontWeight: 700,
                fontSize: '0.9rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7
              }}
            >
              <Sparkles size={16} />
              {isAiSearching ? 'Matching...' : 'Smart Search'}
            </button>

            <button
              type="button"
              onClick={() => setShowFilters(prev => !prev)}
              style={{
                background: showFilters ? '#0f172a' : 'white',
                color: showFilters ? 'white' : '#0f172a',
                border: '1px solid #cbd5e1',
                padding: '13px 16px',
                borderRadius: 14,
                fontWeight: 700,
                fontSize: '0.88rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6
              }}
            >
              <SlidersHorizontal size={16} /> Filters
            </button>
          </form>

          {/* Try Searching Prompts */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b' }}>Try:</span>
            {QUICK_PROMPTS.map(prompt => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleQuickPrompt(prompt)}
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: 999,
                  padding: '5px 12px',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  color: '#334155',
                  cursor: 'pointer'
                }}
              >
                {prompt}
              </button>
            ))}
          </div>

          {aiNote && (
            <div style={{ marginTop: 10, padding: '8px 12px', borderRadius: 10, background: '#eff6ff', color: '#1d4ed8', fontSize: '0.82rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <CheckCircle2 size={15} /> {aiNote}
            </div>
          )}

          {/* Expandable Structured Filters */}
          {showFilters && (
            <div style={{ marginTop: 16, padding: 16, background: '#f8fafc', borderRadius: 14, border: '1px solid #e2e8f0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: 6 }}>City</label>
                <select
                  value={selectedCity}
                  onChange={e => setSelectedCity(e.target.value)}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 10, border: '1px solid #cbd5e1', background: 'white', fontSize: '0.86rem', fontWeight: 600 }}
                >
                  {availableCities.map(c => <option key={c} value={c}>{c === 'All' ? 'All Cities' : c}</option>)}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: 6 }}>Max Budget</label>
                <select
                  value={maxBudgetLakhs}
                  onChange={e => setMaxBudgetLakhs(e.target.value)}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 10, border: '1px solid #cbd5e1', background: 'white', fontSize: '0.86rem', fontWeight: 600 }}
                >
                  <option value="Any">Any Budget</option>
                  <option value="5">Under ₹5 Lakhs</option>
                  <option value="20">Under ₹20 Lakhs</option>
                  <option value="50">Under ₹50 Lakhs</option>
                  <option value="100">Under ₹1 Cr</option>
                  <option value="250">Under ₹2.5 Cr</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: 6 }}>Sort By</label>
                <select
                  value={sortBy}
                  onChange={e => setSortBy(e.target.value as any)}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 10, border: '1px solid #cbd5e1', background: 'white', fontSize: '0.86rem', fontWeight: 600 }}
                >
                  <option value="recommended">Recommended</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          )}
        </div>
      </div>

      <div style={{ maxWidth: 1120, margin: '0 auto', padding: '20px' }}>
        {/* Hub Shortcuts */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(155px, 1fr))', gap: 10, marginBottom: 22 }}>
          {[
            { icon: <Users size={18} color="#2563eb" />, bg: '#eff6ff', title: 'Group Buying', sub: 'Property pools', path: '/groups' },
            { icon: <Car size={18} color="#059669" />, bg: '#ecfdf5', title: 'Auto Bulk Buy', sub: 'Cars & EV fleets', path: '/bulk-buy' },
            { icon: <Building2 size={18} color="#7c3aed" />, bg: '#f5f3ff', title: 'Auto Dealers', sub: 'Verified showrooms', path: '/dealers' },
            { icon: <Calculator size={18} color="#d97706" />, bg: '#fffbeb', title: 'EMI Calculators', sub: 'Home & Auto loans', path: '/calculator' },
            { icon: <Briefcase size={18} color="#0284c7" />, bg: '#f0f9ff', title: 'Pro Services', sub: 'Legal & interiors', path: '/services' }
          ].map(hub => (
            <button
              key={hub.title}
              onClick={() => router.push(hub.path)}
              style={{
                background: 'white',
                border: '1px solid #e2e8f0',
                borderRadius: 14,
                padding: '12px 14px',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                cursor: 'pointer',
                textAlign: 'left'
              }}
            >
              <div style={{ width: 38, height: 38, borderRadius: 10, background: hub.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {hub.icon}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{hub.title}</div>
                <div style={{ fontSize: '0.74rem', color: '#64748b' }}>{hub.sub}</div>
              </div>
            </button>
          ))}
        </div>

        {/* Category Tabs */}
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 6, marginBottom: 14 }}>
          {[
            { id: 'all', label: `All (${counts.all})` },
            { id: 'properties', label: `Homes & Projects (${counts.properties})` },
            { id: 'vehicles', label: `Vehicles (${counts.vehicles})` },
            { id: 'deals', label: `Group Bulk Deals (${counts.deals})` },
            { id: 'dealers', label: `Dealers (${counts.dealers})` }
          ].map(tab => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as DiscoverTab)}
                style={{
                  padding: '9px 16px',
                  borderRadius: 999,
                  fontSize: '0.86rem',
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                  border: active ? '1px solid #2563eb' : '1px solid #e2e8f0',
                  background: active ? '#2563eb' : 'white',
                  color: active ? 'white' : '#475569'
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Quick Toggle Filter Pills */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20, alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {[
              { label: 'Bulk Deals Only', active: onlyBulkDeals, toggle: () => setOnlyBulkDeals(p => !p) },
              { label: 'Electric / EV', active: onlyElectric, toggle: () => setOnlyElectric(p => !p) },
              { label: 'Ready Stock / Move', active: onlyReady, toggle: () => setOnlyReady(p => !p) },
              { label: 'Verified Only', active: onlyVerified, toggle: () => setOnlyVerified(p => !p) }
            ].map(pill => (
              <button
                key={pill.label}
                type="button"
                onClick={pill.toggle}
                style={{
                  padding: '6px 13px',
                  borderRadius: 999,
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  border: pill.active ? '1px solid #1d4ed8' : '1px solid #cbd5e1',
                  background: pill.active ? '#dbeafe' : 'white',
                  color: pill.active ? '#1d4ed8' : '#475569'
                }}
              >
                {pill.active ? '✓ ' : ''}{pill.label}
              </button>
            ))}
          </div>

          <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#64748b' }}>
            Showing {filteredItems.length} {filteredItems.length === 1 ? 'result' : 'results'}
          </span>
        </div>

        {/* Results Grid */}
        {loading ? (
          <div style={{ background: 'white', borderRadius: 16, padding: 56, textAlign: 'center', border: '1px solid #e2e8f0', color: '#64748b' }}>
            Discovering live properties, vehicles, and group deals...
          </div>
        ) : filteredItems.length === 0 ? (
          <div style={{ background: 'white', borderRadius: 18, padding: 48, textAlign: 'center', border: '1px solid #e2e8f0' }}>
            <Search size={36} color="#94a3b8" style={{ marginBottom: 10 }} />
            <h3 style={{ margin: '0 0 8px', fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>
              No matching listings found
            </h3>
            <p style={{ margin: '0 0 20px', color: '#64748b', fontSize: '0.9rem' }}>
              Try broadening your search terms, changing city, or resetting active filters.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                onClick={handleResetFilters}
                style={{ background: '#2563eb', color: 'white', border: 'none', padding: '10px 18px', borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}
              >
                Show All Discoveries
              </button>
              <button
                onClick={() => router.push('/bulk-buy')}
                style={{ background: '#f1f5f9', color: '#334155', border: 'none', padding: '10px 18px', borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}
              >
                Browse Auto Bulk Buy
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(305px, 1fr))', gap: 18 }}>
            {filteredItems.map(item => {
              const isSaved = savedIds.has(item.id);
              return (
                <div
                  key={item.id}
                  onClick={() => router.push(item.href)}
                  style={{
                    background: 'white',
                    borderRadius: 16,
                    border: '1px solid #e2e8f0',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    boxShadow: '0 2px 10px rgba(15,23,42,0.03)'
                  }}
                >
                  <div style={{ position: 'relative', height: 185, background: '#f1f5f9' }}>
                    <img
                      src={item.image}
                      alt={item.title}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = item.fallbackImage;
                      }}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <span style={{
                      position: 'absolute',
                      top: 10,
                      left: 10,
                      background: item.isBulkDeal ? '#059669' : 'rgba(15,23,42,0.82)',
                      color: 'white',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      padding: '4px 10px',
                      borderRadius: 8
                    }}>
                      {item.badge}
                    </span>

                    <button
                      type="button"
                      onClick={(e) => toggleSave(e, item.id)}
                      aria-label="Save item"
                      style={{
                        position: 'absolute',
                        top: 10,
                        right: 10,
                        width: 34,
                        height: 34,
                        borderRadius: '50%',
                        border: 'none',
                        background: 'rgba(255,255,255,0.92)',
                        color: isSaved ? '#2563eb' : '#475569',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.12)'
                      }}
                    >
                      <Bookmark size={16} fill={isSaved ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <div style={{ padding: 16, flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.76rem', color: '#64748b', fontWeight: 700, marginBottom: 4 }}>
                      <span style={{ textTransform: 'uppercase' }}>{item.kind}</span>
                      <span>•</span>
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.subtitle}</span>
                      {item.verified && <ShieldCheck size={14} color="#2563eb" style={{ flexShrink: 0 }} />}
                    </div>

                    <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem', fontWeight: 800, color: '#0f172a', lineHeight: 1.35 }}>
                      {item.title}
                    </h3>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.82rem', color: '#64748b', marginBottom: 10 }}>
                      <MapPin size={13} />
                      <span>{item.location}</span>
                    </div>

                    {item.colors && item.colors.length > 0 && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 10 }}>
                        <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>Colors:</span>
                        {item.colors.slice(0, 5).map((c, idx) => (
                          <span
                            key={idx}
                            title={c.name}
                            style={{ width: 14, height: 14, borderRadius: '50%', background: c.hex, border: '1px solid #cbd5e1', display: 'inline-block' }}
                          />
                        ))}
                      </div>
                    )}

                    {typeof item.progressPct === 'number' && (
                      <div style={{ marginBottom: 12 }}>
                        <div style={{ width: '100%', height: 6, background: '#e2e8f0', borderRadius: 999, overflow: 'hidden' }}>
                          <div style={{ width: `${item.progressPct}%`, height: '100%', background: '#2563eb', borderRadius: 999 }} />
                        </div>
                      </div>
                    )}

                    <div style={{
                      marginTop: 'auto',
                      paddingTop: 12,
                      borderTop: '1px solid #f1f5f9',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10
                    }}>
                      <div>
                        <div style={{ fontSize: '1.06rem', fontWeight: 800, color: '#2563eb' }}>{item.priceText}</div>
                        <div style={{ fontSize: '0.74rem', color: '#64748b', fontWeight: 600 }}>
                          {item.metaLeft}{item.metaRight ? ` • ${item.metaRight}` : ''}
                        </div>
                      </div>

                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.82rem', fontWeight: 700, color: '#0f172a', background: '#f8fafc', padding: '7px 12px', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                        Explore <ArrowRight size={14} />
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
