import HomeLoanCalculator from '../../components/services/HomeLoanCalculator';

export const metadata = {
  title: 'Home Loan EMI Calculator | RealSocial',
  description: 'Calculate your monthly EMI, total interest, and total payment for your real estate property.',
};

export default function CalculatorPage() {
  return (
    <main className="main-content">
      {/* Sidebar Placeholder */}
      <div className="sidebar hidden md:flex" style={{ width: '280px', padding: '20px', flexDirection: 'column', gap: '20px', borderRight: '1px solid var(--border-light)' }}>
        <h2 className="text-xl font-bold">RealSocial</h2>
      </div>

      <HomeLoanCalculator />

      {/* Right Sidebar Placeholder */}
      <div className="right-sidebar hidden lg:block" style={{ width: '320px', padding: '20px', borderLeft: '1px solid var(--border-light)' }}>
        <h2 className="text-lg font-semibold mb-4">Mortgage Advice</h2>
      </div>
    </main>
  );
}
