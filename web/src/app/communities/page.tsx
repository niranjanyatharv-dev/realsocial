import CommunityDirectory from '../../components/community/CommunityDirectory';

export const metadata = {
  title: 'Communities | RealSocial',
  description: 'Join real estate communities, network, and grow your portfolio.',
};

export default function CommunitiesPage() {
  return (
    <main className="main-content">
      {/* Sidebar Placeholder */}
      <div className="sidebar hidden md:flex" style={{ width: '280px', padding: '20px', flexDirection: 'column', gap: '20px', borderRight: '1px solid var(--border-light)' }}>
        <h2 className="text-xl font-bold">RealSocial</h2>
      </div>

      <CommunityDirectory />

      {/* Right Sidebar Placeholder */}
      <div className="right-sidebar hidden lg:block" style={{ width: '320px', padding: '20px', borderLeft: '1px solid var(--border-light)' }}>
        <h2 className="text-lg font-semibold mb-4">Trending Topics</h2>
      </div>
    </main>
  );
}
