import React from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { Logo } from './Logo';
import { BubbleMenu } from './BubbleMenu';
import { AIAssistantWidget } from './AIAssistantWidget';

export function Layout() {
  const { user, isAuthenticated, isLoading, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const isDashboardRoute = location.pathname.startsWith('/dashboard') || location.pathname.startsWith('/recruiter');
  const isLandingRoute = location.pathname === '/';
  const isAuthRoute = location.pathname === '/login' || location.pathname === '/register';
  const isTestRoute = location.pathname.startsWith('/test/');

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans bg-[#F5F5F5] text-[#171717] overflow-x-hidden ${isDashboardRoute ? 'h-screen overflow-hidden' : ''}`}>
      {!isDashboardRoute && <div className="fixed inset-0 hidden pointer-events-none z-0"></div>}

      {/* Interactive Bubble Menu Header */}
      {(!isDashboardRoute && !isLandingRoute && !isAuthRoute && !isTestRoute) && (
        <BubbleMenu
          className="mt-6 mx-6 top-6 z-50 relative"
          position="sticky"
          menuBg="rgba(255, 255, 255, 0.94)"
          menuContentColor="#171717"
          logo={
            <Link to={isAuthenticated ? (user?.role === 'recruiter' ? '/recruiter' : '/dashboard') : '/'} className="outline-none">
              <Logo theme="dark" />
            </Link>
          }
          items={
            isLoading ? [] :
              isAuthenticated ? [
                {
                  label: 'Dashboard',
                  href: user?.role === 'recruiter' ? '/recruiter' : '/dashboard',
                  rotation: -5,
                  hoverStyles: { bgColor: '#10b981', textColor: '#ffffff' }
                },
                ...(user?.role === 'candidate' ? [
                  {
                    label: 'Jobs & Matching',
                    href: '/jobs',
                    rotation: 5,
                    hoverStyles: { bgColor: '#3b82f6', textColor: '#ffffff' }
                  }
                ] : []),
                ...(user?.role === 'recruiter' ? [
                  {
                    label: 'Post Job',
                    href: '/jobs/post',
                    rotation: 3,
                    hoverStyles: { bgColor: '#f59e0b', textColor: '#ffffff' }
                  },
                  {
                    label: 'Job Listings',
                    href: '/jobs/my-listings',
                    rotation: -3,
                    hoverStyles: { bgColor: '#8b5cf6', textColor: '#ffffff' }
                  }
                ] : []),
                ...(Boolean(user && (['admin', 'superadmin', 'manager', 'auditor'].includes(user.role) || (user as any).is_staff || (user as any).is_superuser)) ? [{
                  label: 'Admin Suite',
                  href: '/admin',
                  rotation: -2,
                  hoverStyles: { bgColor: '#10b981', textColor: '#000000' }
                }] : []),
                {
                  label: 'Logout',
                  href: '#',
                  onClick: handleLogout,
                  rotation: -5,
                  hoverStyles: { bgColor: '#ef4444', textColor: '#ffffff' }
                }
              ] : [
                {
                  label: 'Log In',
                  href: '/login',
                  rotation: -5,
                  hoverStyles: { bgColor: '#8b5cf6', textColor: '#ffffff' }
                },
                {
                  label: 'Get Verified',
                  href: '/register',
                  rotation: 5,
                  hoverStyles: { bgColor: '#10b981', textColor: '#ffffff' }
                }
              ]
          }
        />
      )}

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative z-10 w-full h-full">
        <Outlet />
      </main>

      {isAuthenticated && !isTestRoute && <AIAssistantWidget />}

      {/* Expanded Structural Footer — only on public pages */}
      {!isAuthenticated && !isLoading && !isAuthRoute && (
        <footer className="border-t border-neutral-800 bg-[#0A0A0B] text-white relative z-20">
          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 px-6 py-12 border-b border-neutral-800">
            <div className="col-span-1 md:col-span-2">
              <div className="inline-flex items-center gap-2.5 mb-4">
                <span className="w-8 h-8 rounded-lg bg-white text-[#0A0A0B] flex items-center justify-center text-sm font-black">
                  S
                </span>
                <span className="text-base font-bold tracking-tight text-white">SkillProof</span>
              </div>
              <p className="font-mono text-xs text-neutral-400 uppercase tracking-widest max-w-sm leading-relaxed">
                Signed, verifiable skill portfolios.<br />
                Real proof over resume claims.
              </p>
            </div>

            <div className="flex flex-col gap-2.5 font-mono text-xs text-neutral-400 uppercase tracking-widest">
              <h4 className="text-white font-bold mb-1.5">Product</h4>
              <Link to="/#how-it-works" className="hover:text-emerald-400 transition-colors w-fit">How it Works</Link>
              <Link to="/#features" className="hover:text-emerald-400 transition-colors w-fit">Features</Link>
              <Link to="/#recruiters" className="hover:text-emerald-400 transition-colors w-fit">For Recruiters</Link>
              <Link to="/#faq" className="hover:text-emerald-400 transition-colors w-fit">FAQ</Link>
              <Link to="/verify" className="hover:text-emerald-400 transition-colors w-fit">Verify Badge</Link>
            </div>

            <div className="flex flex-col gap-2.5 font-mono text-xs text-neutral-400 uppercase tracking-widest">
              <h4 className="text-white font-bold mb-1.5">Connect & Legal</h4>
              <Link to="/contact" className="hover:text-emerald-400 transition-colors w-fit">Contact Us</Link>
              <Link to="/privacy" className="hover:text-emerald-400 transition-colors w-fit">Privacy Policy</Link>
              <Link to="/terms" className="hover:text-emerald-400 transition-colors w-fit">Terms of Service</Link>
              <a href="https://github.com/ajay160380" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-400 transition-colors w-fit">GitHub</a>
            </div>
          </div>

          <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between font-mono text-[10px] text-neutral-500 uppercase tracking-widest">
            <span>&copy; {new Date().getFullYear()} SkillProof</span>
            <span>Verified Portfolios</span>
          </div>
        </footer>
      )}
    </div>
  );
}
