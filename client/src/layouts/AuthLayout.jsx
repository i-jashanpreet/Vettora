import { Outlet } from 'react-router-dom';
import { Logo } from '../components/common/Logo.jsx';

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-vettora-surface flex flex-col justify-center py-10 px-4 sm:px-6">
      <div className="sm:mx-auto sm:w-full sm:max-w-md mb-6 flex justify-center">
        <Logo size="lg" showTagline />
      </div>
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 sm:px-8 rounded-xl border border-vettora-border shadow-card">
          <Outlet />
        </div>
        <p className="mt-6 text-center text-xs text-vettora-slate">
          Vettora Recruitment Intelligence · Find Talent. See Potential.
        </p>
      </div>
    </div>
  );
}
