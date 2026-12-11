import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { authService } from '../../services/authService';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { COLLEGE_INFO } from '../../mock/mockData';
import { Layers, Mail, Lock, User, CheckCircle2, Clock } from 'lucide-react';
import { toast } from 'sonner';

export const ManagerRegister = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    department: 'Computer Science & Engineering',
    designation: 'Associate Professor & Club Advisor',
    phone: '',
    experience: '',
    password: '',
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authService.registerEventManager(formData);
      setSubmitted(true);
      toast.info('Application submitted! Awaiting Super Admin approval.');
    } catch (err) {
      toast.error(err.message || 'Application failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAF9] flex flex-col justify-center py-10 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-purple-700 text-white shadow-card mb-2">
          <Layers className="w-6 h-6 text-brand-peach" />
        </div>
        <h2 className="text-2xl font-extrabold text-brand-dark tracking-tight">
          Event Manager Application
        </h2>
        <p className="text-xs text-purple-700 font-semibold">
          {COLLEGE_INFO.name}
        </p>
        <p className="text-[11px] text-slate-500 mt-0.5">
          Faculty coordinators can apply here to organize sub-events under assigned college festivals
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-lg px-4">
        <div className="bg-white py-7 px-6 sm:px-8 rounded-2xl border border-slate-200/80 shadow-card">
          {submitted ? (
            <div className="text-center py-4 space-y-3">
              <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-brand-dark">
                Application Submitted for Approval
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed max-w-sm mx-auto">
                Your application for <strong>{formData.name}</strong> ({formData.email}) is currently in <span className="font-semibold text-amber-700">Pending Approval</span> status.
                <br /><br />
                The Super Admin (Chief Event Organiser) will review your designation and assign you to a Main Event. You can log in once cleared.
              </p>
              <div className="pt-3">
                <Link to="/login">
                  <Button variant="primary" size="sm">
                    Return to Login Screen
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="p-3 rounded-xl bg-purple-50/70 border border-purple-200 text-xs text-purple-900 leading-relaxed">
                <strong>Approval Notice:</strong> Event Manager accounts require verification by the Super Admin before activation. Only approved managers can create sub-events.
              </div>

              <Input
                label="Full Name & Title"
                type="text"
                icon={User}
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Prof. Vigneshwaran R."
              />

              <Input
                label="College Email Address"
                type="email"
                icon={Mail}
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="faculty@sece.ac.in"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Designation / Club Role"
                  type="text"
                  required
                  value={formData.designation}
                  onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                  placeholder="Assistant Professor & Advisor"
                />

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    Department
                  </label>
                  <select
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full rounded-lg text-sm bg-white border border-slate-200 text-brand-dark py-2 px-3 focus:outline-none focus:border-brand-teal"
                  >
                    <option value="Computer Science & Engineering">Computer Science & Engineering</option>
                    <option value="Information Technology">Information Technology</option>
                    <option value="Electronics & Communication">Electronics & Communication</option>
                    <option value="Mechanical Engineering">Mechanical Engineering</option>
                    <option value="Electrical & Electronics">Electrical & Electronics</option>
                  </select>
                </div>
              </div>

              <Input
                label="Phone Number"
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+91 98421 00000"
              />

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Prior Event Coordination Experience
                </label>
                <textarea
                  rows={2}
                  value={formData.experience}
                  onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                  placeholder="e.g. 4 years organizing technical symposiums and collegiate competitions..."
                  className="w-full rounded-lg text-sm bg-white border border-slate-200 text-brand-dark p-2.5 focus:outline-none focus:border-purple-600"
                />
              </div>

              <Input
                label="Account Password"
                type="password"
                icon={Lock}
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="••••••••"
              />

              <Button
                type="submit"
                variant="primary"
                size="md"
                className="w-full mt-3 bg-purple-700 hover:bg-purple-800"
                isLoading={loading}
              >
                Submit Application for Super Admin Approval
              </Button>
            </form>
          )}

          <p className="mt-4 text-center text-xs text-slate-500">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-brand-teal hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
