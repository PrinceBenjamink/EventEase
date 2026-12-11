import React from 'react';

export const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  color = 'teal',
  onClick,
}) => {
  const colorMap = {
    teal: {
      iconBg: 'bg-brand-mint text-brand-teal',
      border: 'hover:border-brand-teal/40',
    },
    sand: {
      iconBg: 'bg-brand-sand/20 text-amber-700',
      border: 'hover:border-brand-sand',
    },
    peach: {
      iconBg: 'bg-brand-peach/30 text-orange-800',
      border: 'hover:border-brand-peach',
    },
    emerald: {
      iconBg: 'bg-emerald-50 text-emerald-700',
      border: 'hover:border-emerald-300',
    },
    rose: {
      iconBg: 'bg-rose-50 text-rose-700',
      border: 'hover:border-rose-300',
    },
  };

  const style = colorMap[color] || colorMap.teal;

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-xl p-5 border border-slate-200/80 shadow-subtle transition-all duration-200 ${
        onClick ? 'cursor-pointer hover:shadow-card ' + style.border : ''
      }`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            {title}
          </p>
          <p className="text-2xl font-bold text-brand-dark mt-1 tracking-tight">
            {value}
          </p>
        </div>
        {Icon && (
          <div className={`p-3 rounded-xl ${style.iconBg}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      {(subtitle || trend) && (
        <div className="mt-3 flex items-center text-xs text-slate-500 gap-1.5 pt-2 border-t border-slate-100">
          {trend && (
            <span
              className={`font-semibold ${
                trend > 0 ? 'text-emerald-600' : 'text-slate-500'
              }`}
            >
              {trend > 0 ? `+${trend}%` : `${trend}%`}
            </span>
          )}
          <span>{subtitle}</span>
        </div>
      )}
    </div>
  );
};
