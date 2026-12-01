import { CROPS_DATA } from '@/lib/crops-data';
import { notFound } from 'next/navigation';
import CropDetailClient from './CropDetailClient';

export function generateStaticParams() {
  return CROPS_DATA.map((crop) => ({ slug: crop.slug }));
}

export default async function CropDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const crop = CROPS_DATA.find((c) => c.slug === slug);

  if (!crop) {
    notFound();
  }

  return <CropDetailClient crop={crop} />;
}
