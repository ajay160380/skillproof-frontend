import React from 'react';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { Flame, Briefcase, Calendar, Globe, ArrowRight, Plus } from 'lucide-react';

export const itemVariants: Variants = {
  hidden: { y: 18, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 380, damping: 32 } },
};

const cardClasses =
  'bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)] hover:shadow-[0_6px_18px_-4px_rgba(0,0,0,0.08)] transition-all duration-200 relative overflow-hidden group';

const iconBadgeClasses =
  'w-11 h-11 rounded-xl bg-gradient-to-tr from-[#171717] to-[#404040] text-white flex items-center justify-center shadow-[0_4px_12px_-2px_rgba(23,23,23,0.3)] shrink-0';

export const ActivityStreakWidget = ({ attempts = [] }: { attempts?: any[] }) => {
  const currentStreak = attempts.length > 0 ? 3 : 0;
  const passed = attempts.filter((a: any) => a.score && a.score.overall_score >= 70).length;

  return (
    <motion.div variants={itemVariants} className={`${cardClasses} flex flex-col justify-between h-full`}>
      <div className="flex justify-between items-start gap-3">
        <div>
          <p className="text-[12px] font-medium text-[#737373]">Activity Streak</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-bold text-[#171717] tracking-tight">{currentStreak}</span>
            <span className="text-xs font-medium text-[#737373]">days</span>
          </div>
        </div>
        <div className={iconBadgeClasses}>
          <Flame size={19} strokeWidth={2} />
        </div>
      </div>

      <div className="pt-3 mt-4 border-t border-[#F0F2F5]">
        <div className="flex justify-between items-center text-[11px] mb-2">
          <span className="text-[#737373]">Tests Passed</span>
          <span className="font-semibold text-[#43A047]">{passed} total</span>
        </div>
        <div className="w-full bg-[#F0F2F5] h-1.5 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(passed * 10, 100)}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="bg-[#43A047] h-1.5 rounded-full"
          />
        </div>
      </div>
    </motion.div>
  );
};

export const RecentJobMatchesWidget = ({ jobs = [] }: { jobs?: any[] }) => (
  <motion.div variants={itemVariants} className={`${cardClasses} flex flex-col justify-between h-full`}>
    <div className="flex justify-between items-start gap-3 mb-3">
      <div>
        <p className="text-[12px] font-medium text-[#737373]">Recent Matches</p>
        <div className="flex items-baseline gap-2 mt-1">
          <span className="text-3xl font-bold text-[#171717] tracking-tight">{jobs.length}</span>
          <span className="text-xs font-medium text-[#43A047]">high fit</span>
        </div>
      </div>
      <div className={iconBadgeClasses}>
        <Briefcase size={18} strokeWidth={2} />
      </div>
    </div>

    <div className="flex-1 flex flex-col justify-center">
      {jobs.length > 0 ? (
        <div className="space-y-2 pt-2 border-t border-[#F0F2F5]">
          {jobs.slice(0, 2).map((job, i) => (
            <a
              href={`/jobs/${job.id}`}
              key={i}
              className="flex justify-between items-center py-1.5 px-2 -mx-2 rounded-lg hover:bg-[#F5F5F5] transition-colors group/item"
            >
              <div className="min-w-0">
                <span className="text-[13px] font-semibold text-[#171717] truncate block">{job.title}</span>
                <span className="text-[11px] text-[#737373] truncate block">{job.company_name}</span>
              </div>
              <ArrowRight size={14} className="text-[#A3A3A3] group-hover/item:text-[#171717] group-hover/item:translate-x-0.5 transition-all shrink-0 ml-2" />
            </a>
          ))}
        </div>
      ) : (
        <div className="pt-3 border-t border-[#F0F2F5]">
          <p className="text-[12px] text-[#737373]">No matches yet — complete a skill test.</p>
        </div>
      )}
    </div>
  </motion.div>
);

export const UpcomingInterviewsWidget = ({ invites = [] }: { invites?: any[] }) => (
  <motion.div variants={itemVariants} className={`${cardClasses} flex flex-col h-full`}>
    <div className="flex justify-between items-start gap-3 mb-4">
      <div>
        <p className="text-[12px] font-medium text-[#737373]">Interviews</p>
        <h4 className="text-lg font-bold text-[#171717] tracking-tight mt-0.5">Recruiter Invites</h4>
      </div>
      <div className={iconBadgeClasses}>
        <Calendar size={18} strokeWidth={2} />
      </div>
    </div>

    <div className="flex-1 flex flex-col justify-center gap-3">
      {invites.length > 0 ? (
        invites.slice(0, 3).map((invite, i) => (
          <div
            key={i}
            className="flex items-center gap-3.5 p-3 rounded-xl bg-[#FAFAFA] border border-[#E5E7EB] hover:border-[#D4D4D8] transition-colors"
          >
            <div className="w-11 h-11 rounded-lg bg-gradient-to-tr from-[#262626] to-[#404040] text-white flex flex-col items-center justify-center leading-none shrink-0">
              <span className="text-[9px] uppercase font-semibold opacity-80">
                {invite.proposed_time
                  ? new Date(invite.proposed_time).toLocaleDateString(undefined, { month: 'short' })
                  : 'Day'}
              </span>
              <span className="text-base font-bold mt-0.5">
                {invite.proposed_time ? new Date(invite.proposed_time).getDate() : '--'}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-[13px] text-[#171717] truncate">
                {invite.recruiter_company || 'Tech Company'}
              </div>
              <div className="text-[11px] text-[#737373] mt-0.5 flex items-center gap-1.5">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    invite.status === 'Accepted' ? 'bg-[#43A047]' : 'bg-amber-500'
                  }`}
                />
                {invite.status || 'Pending'}
              </div>
            </div>
          </div>
        ))
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center py-8 bg-[#FAFAFA] rounded-xl border border-dashed border-[#D4D4D8] text-center">
          <Calendar size={26} className="text-[#A3A3A3] mb-2" strokeWidth={1.6} />
          <p className="text-[12px] font-medium text-[#737373]">No schedules yet</p>
        </div>
      )}
    </div>
  </motion.div>
);

export const PortfolioWidget = ({ projects = [] }: { projects?: any[] }) => (
  <motion.div variants={itemVariants} className={`${cardClasses} flex flex-col justify-between h-full`}>
    <div className="flex justify-between items-start gap-3 mb-4">
      <div>
        <p className="text-[12px] font-medium text-[#737373]">Portfolio</p>
        <h4 className="text-lg font-bold text-[#171717] tracking-tight mt-0.5">Showcase Work</h4>
      </div>
      <div className={iconBadgeClasses}>
        <Globe size={18} strokeWidth={2} />
      </div>
    </div>

    <div className="mb-4 flex-1 overflow-y-auto">
      {projects.length > 0 ? (
        <ul className="space-y-2">
          {projects.slice(0, 3).map((p, i) => (
            <li
              key={i}
              className="flex items-center gap-2.5 bg-[#FAFAFA] p-2.5 rounded-lg border border-[#E5E7EB]"
            >
              <span className="w-2 h-2 rounded-full bg-[#43A047] shrink-0" />
              <span className="text-[13px] font-medium text-[#171717] truncate flex-1">{p.title}</span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="h-full flex items-center justify-center text-center py-6 bg-[#FAFAFA] rounded-xl border border-dashed border-[#D4D4D8]">
          <p className="text-[12px] font-medium text-[#737373]">Empty Portfolio</p>
        </div>
      )}
    </div>

    <a
      href="/?tab=Portfolio"
      className="flex items-center justify-center gap-1.5 w-full py-2.5 bg-[#171717] hover:bg-[#262626] text-white rounded-lg text-[13px] font-medium transition-colors shadow-xs"
    >
      <Plus size={15} />
      Add Project
    </a>
  </motion.div>
);
