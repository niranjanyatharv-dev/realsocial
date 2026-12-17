"use client";

import React from 'react';
import { useParams } from 'next/navigation';
import VehicleProfile from '@/components/vehicles/VehicleProfile';

export default function VehiclePage() {
  const params = useParams();
  const vehicleId = params?.id as string;

  return <VehicleProfile vehicleId={vehicleId} />;
}

