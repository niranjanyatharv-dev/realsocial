"use client";

import React from 'react';
import { useParams } from 'next/navigation';
import DealerBrandProfile from '@/components/dealers/DealerBrandProfile';

export default function DealerPage() {
  const params = useParams();
  const id = params?.id as string;

  return <DealerBrandProfile id={id} mode="dealer" />;
}

