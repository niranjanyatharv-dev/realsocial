import ProviderProfileView from '../../../components/services/ProviderProfileView';

export const metadata = {
  title: 'Service Provider Profile | RealSocial Services',
  description: 'View full service provider profile, portfolio, and contact details.',
};

type Props = {
  params: Promise<{ id: string }>;
};

export default async function ProviderProfilePage({ params }: Props) {
  const { id } = await params;

  return <ProviderProfileView providerId={id} />;
}
