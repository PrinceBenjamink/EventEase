import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import {
  Sparkles,
  Mail,
  Lock,
  Shield,
  Layers,
  GraduationCap,
  ScanLine,
  Utensils,
  Building,
} from 'lucide-react';
import { toast } from 'sonner';

export const Login = () => {
  const navigate = useNavigate();
  const { loginWithCredentials, loginAsDemo } = useAuth();

  const [email, setEmail] = useState('admin@sece.ac.in');
  const [password, setPassword] = useState('password123');
  const [role, setRole] = useState('super_admin');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await loginWithCredentials(email, role);
      navigate('/dashboard');
    } catch (err) {
      // toast shown by hook/service
    } finally {
      setLoading(false);
    }
  };

  const handleDemoSelect = async (demoRole) => {
    await loginAsDemo(demoRole);
    navigate('/dashboard');
  };

  const demoPersonas = [
    {
      role: 'super_admin',
      name: 'Dr. K. Sudhakar',
      desc: 'Principal & Super Admin',
      icon: Shield,
      color: 'hover:border-purple-500 hover:bg-purple-50/50',
      badge: 'Super Admin',
    },
    {
      role: 'event_manager',
      name: 'Prof. Ramesh Kumar',
      desc: 'Fine Arts & Sub-event Manager',
      icon: Layers,
      color: 'hover:border-brand-teal hover:bg-brand-mint/40',
      badge: 'Event Manager',
    },
    {
      role: 'student',
      name: 'Rahul Sharma',
      desc: '3rd Year CSE (711523104088)',
      icon: GraduationCap,
      color: 'hover:border-emerald-500 hover:bg-emerald-50/50',
      badge: 'Student',
    },
    {
      role: 'registration_staff',
      name: 'Karthik Narayanan',
      desc: 'Main Gate Entry Scanner',
      icon: ScanLine,
      color: 'hover:border-blue-500 hover:bg-blue-50/50',
      badge: 'Reg Staff',
    },
    {
      role: 'food_staff',
      name: 'Murugan S.',
      desc: 'Cafeteria Lunch Counter',
      icon: Utensils,
      color: 'hover:border-amber-500 hover:bg-amber-50/50',
      badge: 'Food Staff',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAF9] flex flex-col justify-center py-10 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-brand-teal text-white shadow-card mb-2">
          <Sparkles className="w-6 h-6 text-brand-peach" />
        </div>
        <h2 className="text-2xl font-extrabold text-brand-dark tracking-tight">
          Event<span className="text-brand-teal">Ease</span> 2.0
        </h2>
        <p className="text-xs text-brand-teal font-bold uppercase tracking-wider mt-0.5">
          Sri Eshwar College of Engineering
        </p>
        <p className="text-[11px] text-slate-500">
          Smart Event Hierarchy, Venue Allocation & Multi-Tier QR Access Control
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-xl px-4">
        <div className="bg-white py-7 px-6 sm:px-8 rounded-2xl border border-slate-200/80 shadow-card">
          {/* Quick Demo 1-Click Login Grid for 5 Roles */}
          <div className="mb-6">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
              Select Demo Persona (Instant 1-Click Login)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {demoPersonas.map((persona) => {
                const Icon = persona.icon;
                return (
                  <button
                    key={persona.role}
                    type="button"
                    onClick={() => handleDemoSelect(persona.role)}
                    className={`flex items-start gap-2.5 p-2.5 rounded-xl border border-slate-200 text-left transition-all ${persona.color} group`}
                  >
                    <div className="p-1.5 rounded-lg bg-slate-100 group-hover:bg-white text-slate-600 transition-colors flex-shrink-0 mt-0.5">
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-brand-dark leading-tight truncate">
                        {persona.name}
                      </p>
                      <span className="text-[10px] text-brand-teal font-semibold block">
                        {persona.badge}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-slate-400 font-semibold">
                Or Sign In with Credentials
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <Input
              label="College Email Address"
              type="email"
              icon={Mail}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="user@sece.ac.in"
            />

            <Input
              label="Password"
              type="password"
              icon={Lock}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
            />

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Role Authority
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-lg text-sm bg-white border border-slate-200 text-brand-dark py-2 px-3 focus:outline-none focus:border-brand-teal"
              >
                <option value="super_admin">Super Admin / Chief Organiser</option>
                <option value="event_manager">Event Manager (Approved Faculty)</option>
                <option value="student">Student</option>
                <option value="registration_staff">Registration Staff (Gate Entry)</option>
                <option value="food_staff">Food Staff (Lunch Counter)</option>
              </select>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full mt-3 shadow-md"
              isLoading={loading}
            >
              Sign In to EventEase
            </Button>
          </form>

          {/* Registration Options */}
          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <Link
              to="/student-register"
              className="font-semibold text-brand-teal hover:underline"
            >
              Student Registration →
            </Link>
            <Link
              to="/manager-register"
              className="font-semibold text-purple-700 hover:underline"
            >
              Apply as Event Manager →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
