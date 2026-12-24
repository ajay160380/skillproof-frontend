import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Briefcase,
  GraduationCap,
  Award,
  FolderGit2,
  Plus,
  Trash2,
  ExternalLink,
  Image as ImageIcon,
  Code2,
  X,
} from 'lucide-react';
import { safeUrl } from '../../utils/safeUrl';
import { api } from '../../services/api';

interface ExperienceItem {
  id: number;
  title: string;
  company: string;
  location: string;
  employment_type: string;
  start_date: string;
  end_date: string;
  description: string;
  skills: string[];
}

interface EducationItem {
  id: number;
  school: string;
  degree: string;
  field_of_study: string;
  start_date: string;
  end_date: string;
  grade: string;
  description: string;
  skills: string[];
}

interface CertificationItem {
  id: number;
  name: string;
  issuing_organization: string;
  issue_date: string;
  credential_id: string;
  credential_url: string | null;
}

interface ProjectItem {
  id: number;
  title: string;
  description: string;
  project_url: string | null;
  repository_url: string | null;
  image_url: string | null;
  technologies_used: string[];
}

interface LinkedInSectionsProps {
  userId: string | number;
  isOwnProfile: boolean;
  bio?: string;
  onEditAbout?: () => void;
}

const cardClass =
  'bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)]';
const inputClass =
  'w-full bg-[#FAFAFA] border border-[#E5E7EB] focus:border-[#171717] focus:bg-white text-[#171717] text-[13.5px] rounded-xl px-3.5 py-2 focus:outline-none placeholder:text-[#A3A3A3] transition-colors';
const labelClass = 'block text-[11.5px] font-semibold text-[#525252] mb-1';

const normalizeUrl = (val: string) => {
  const v = val.trim();
  if (!v) return null;
  return v.startsWith('http://') || v.startsWith('https://') ? v : `https://${v}`;
};

const parseList = (val: string) =>
  val
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

export const LinkedInSections: React.FC<LinkedInSectionsProps> = ({
  userId,
  isOwnProfile,
  bio,
  onEditAbout,
}) => {
  const [experiences, setExperiences] = useState<ExperienceItem[]>([]);
  const [educations, setEducations] = useState<EducationItem[]>([]);
  const [certifications, setCertifications] = useState<CertificationItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);

  const [openForm, setOpenForm] = useState<null | 'exp' | 'edu' | 'cert' | 'proj'>(null);
  const [saving, setSaving] = useState(false);

  const [expForm, setExpForm] = useState({
    title: '', company: '', location: '', employment_type: '', start_date: '', end_date: 'Present', description: '', skills: '',
  });
  const [eduForm, setEduForm] = useState({
    school: '', degree: '', field_of_study: '', start_date: '', end_date: '', grade: '', description: '', skills: '',
  });
  const [certForm, setCertForm] = useState({
    name: '', issuing_organization: '', issue_date: '', credential_id: '', credential_url: '',
  });
  const [projForm, setProjForm] = useState({
    title: '', description: '', image_url: '', project_url: '', repository_url: '', technologies_used: '',
  });

  useEffect(() => {
    if (!userId) return;
    api.get(`/portfolio/experiences/?user_id=${userId}`).then((r) => setExperiences(r.data.results || r.data || [])).catch(() => {});
    api.get(`/portfolio/educations/?user_id=${userId}`).then((r) => setEducations(r.data.results || r.data || [])).catch(() => {});
    api.get(`/portfolio/certifications/?user_id=${userId}`).then((r) => setCertifications(r.data.results || r.data || [])).catch(() => {});
    api.get(`/portfolio/projects/?user_id=${userId}`).then((r) => setProjects(r.data.results || r.data || [])).catch(() => {});
  }, [userId]);

  const addExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expForm.title.trim() || !expForm.company.trim()) {
      toast.error('Title and company are required.');
      return;
    }
    setSaving(true);
    try {
      const res = await api.post('/portfolio/experiences/', {
        ...expForm,
        skills: parseList(expForm.skills),
      });
      setExperiences((prev) => [res.data, ...prev]);
      setExpForm({ title: '', company: '', location: '', employment_type: '', start_date: '', end_date: 'Present', description: '', skills: '' });
      setOpenForm(null);
      toast.success('Experience added!');
    } catch {
      toast.error('Could not save experience.');
    } finally {
      setSaving(false);
    }
  };

  const addEducation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eduForm.school.trim() || !eduForm.degree.trim()) {
      toast.error('School and degree are required.');
      return;
    }
    setSaving(true);
    try {
      const res = await api.post('/portfolio/educations/', {
        ...eduForm,
        skills: parseList(eduForm.skills),
      });
      setEducations((prev) => [res.data, ...prev]);
      setEduForm({ school: '', degree: '', field_of_study: '', start_date: '', end_date: '', grade: '', description: '', skills: '' });
      setOpenForm(null);
      toast.success('Education added!');
    } catch {
      toast.error('Could not save education.');
    } finally {
      setSaving(false);
    }
  };

  const addCertification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certForm.name.trim() || !certForm.issuing_organization.trim()) {
      toast.error('Certificate name and organization are required.');
      return;
    }
    setSaving(true);
    try {
      const res = await api.post('/portfolio/certifications/', {
        ...certForm,
        credential_url: normalizeUrl(certForm.credential_url),
      });
      setCertifications((prev) => [res.data, ...prev]);
      setCertForm({ name: '', issuing_organization: '', issue_date: '', credential_id: '', credential_url: '' });
      setOpenForm(null);
      toast.success('Certification added!');
    } catch {
      toast.error('Could not save certification.');
    } finally {
      setSaving(false);
    }
  };

  const addProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projForm.title.trim() || !projForm.description.trim()) {
      toast.error('Project title and description are required.');
      return;
    }
    setSaving(true);
    try {
      const res = await api.post('/portfolio/projects/', {
        title: projForm.title.trim(),
        description: projForm.description.trim(),
        image_url: normalizeUrl(projForm.image_url),
        project_url: normalizeUrl(projForm.project_url),
        repository_url: normalizeUrl(projForm.repository_url),
        technologies_used: parseList(projForm.technologies_used),
      });
      setProjects((prev) => [res.data, ...prev]);
      setProjForm({ title: '', description: '', image_url: '', project_url: '', repository_url: '', technologies_used: '' });
      setOpenForm(null);
      toast.success('Project added!');
    } catch {
      toast.error('Could not save project. Check URL format.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (endpoint: string, id: number, setter: React.Dispatch<React.SetStateAction<any[]>>) => {
    try {
      await api.delete(`/portfolio/${endpoint}/${id}/`);
      setter((prev) => prev.filter((item) => item.id !== id));
      toast.success('Removed.');
    } catch {
      toast.error('Could not delete item.');
    }
  };

  const sectionHeader = (
    title: string,
    count: number | null,
    formKey: 'exp' | 'edu' | 'cert' | 'proj',
    icon: React.ReactNode
  ) => (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2.5">
        <span className="text-[#171717]">{icon}</span>
        <h3 className="text-[18px] font-bold text-[#171717] tracking-tight">
          {title}
          {count !== null && count > 0 && (
            <span className="ml-1.5 text-[14px] font-medium text-[#737373]">({count})</span>
          )}
        </h3>
      </div>
      {isOwnProfile && (
        <button
          type="button"
          onClick={() => setOpenForm(openForm === formKey ? null : formKey)}
          className="w-8 h-8 rounded-full hover:bg-[#F0F2F5] text-[#525252] hover:text-[#171717] flex items-center justify-center transition-colors cursor-pointer"
          title={`Add ${title}`}
        >
          {openForm === formKey ? <X size={18} /> : <Plus size={19} />}
        </button>
      )}
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Row 1: ABOUT (Full Width) */}
      <div className={cardClass}>
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#171717] to-[#404040] text-white flex items-center justify-center shrink-0">
              <Code2 size={15} />
            </div>
            <h3 className="text-[16px] font-bold text-[#171717] tracking-tight">About</h3>
          </div>
          {isOwnProfile && onEditAbout && (
            <button
              onClick={onEditAbout}
              className="text-xs font-semibold text-[#525252] hover:text-[#171717] px-3 py-1.5 rounded-lg border border-[#E5E7EB] hover:bg-[#F5F5F5] transition-colors cursor-pointer"
            >
              Edit
            </button>
          )}
        </div>
        <p className="text-[14px] text-[#404040] leading-relaxed whitespace-pre-wrap">
          {bio || (isOwnProfile ? 'Write a short summary about your skills, projects, and career goals.' : 'No bio added yet.')}
        </p>
      </div>

      {/* Row 2: EXPERIENCE & EDUCATION (Side-by-Side Bento Grid) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
        {/* EXPERIENCE */}
        <div className={`${cardClass} flex flex-col`}>
          {sectionHeader('Experience', experiences.length, 'exp', <Briefcase size={16} />)}

          {openForm === 'exp' && (
            <form onSubmit={addExperience} className="mb-4 p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E7EB] space-y-3">
              <div className="grid grid-cols-1 gap-2.5">
                <div><label className={labelClass}>Title *</label><input className={inputClass} value={expForm.title} onChange={(e) => setExpForm({ ...expForm, title: e.target.value })} placeholder="e.g. Data Science Intern" /></div>
                <div><label className={labelClass}>Company *</label><input className={inputClass} value={expForm.company} onChange={(e) => setExpForm({ ...expForm, company: e.target.value })} placeholder="e.g. GRAStech" /></div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div><label className={labelClass}>Start</label><input className={inputClass} value={expForm.start_date} onChange={(e) => setExpForm({ ...expForm, start_date: e.target.value })} placeholder="Jun 2026" /></div>
                  <div><label className={labelClass}>End</label><input className={inputClass} value={expForm.end_date} onChange={(e) => setExpForm({ ...expForm, end_date: e.target.value })} placeholder="Present" /></div>
                </div>
                <div><label className={labelClass}>Location</label><input className={inputClass} value={expForm.location} onChange={(e) => setExpForm({ ...expForm, location: e.target.value })} placeholder="Lucknow · On-site" /></div>
                <div><label className={labelClass}>Skills (comma separated)</label><input className={inputClass} value={expForm.skills} onChange={(e) => setExpForm({ ...expForm, skills: e.target.value })} placeholder="Python, Pandas, ML" /></div>
                <div><label className={labelClass}>Description</label><textarea rows={2} className={inputClass} value={expForm.description} onChange={(e) => setExpForm({ ...expForm, description: e.target.value })} placeholder="What did you build?" /></div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setOpenForm(null)} className="px-3 py-1.5 text-xs font-semibold text-[#737373] hover:text-[#171717]">Cancel</button>
                <button type="submit" disabled={saving} className="px-4 py-1.5 rounded-lg bg-[#171717] hover:bg-[#262626] text-white text-xs font-semibold disabled:opacity-50">{saving ? 'Saving...' : 'Save'}</button>
              </div>
            </form>
          )}

          {experiences.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-6 px-4 rounded-xl bg-[#FAFAFA] border border-dashed border-[#D4D4D8]">
              <Briefcase size={22} className="text-[#A3A3A3] mb-2" strokeWidth={1.6} />
              <p className="text-[12.5px] font-medium text-[#525252]">No experience added yet</p>
              {isOwnProfile && (
                <button
                  type="button"
                  onClick={() => setOpenForm('exp')}
                  className="mt-3 px-3.5 py-1.5 rounded-full bg-white hover:bg-[#171717] text-[#171717] hover:text-white border border-[#E5E7EB] hover:border-[#171717] text-[11.5px] font-semibold transition-colors cursor-pointer"
                >
                  + Add Experience
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-[#F0F2F5]">
              {experiences.map((exp) => (
                <div key={exp.id} className="py-3.5 first:pt-0 last:pb-0 flex gap-3 items-start group">
                  <div className="w-9 h-9 rounded-lg bg-[#F0F2F5] border border-[#E5E7EB] flex items-center justify-center text-[#404040] shrink-0">
                    <Briefcase size={15} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="text-[14px] font-bold text-[#171717] truncate">{exp.title}</h4>
                        <p className="text-[12.5px] text-[#404040] truncate">{exp.company}</p>
                        <p className="text-[11px] text-[#737373] mt-0.5">
                          {exp.start_date}{exp.end_date ? ` – ${exp.end_date}` : ''}
                          {exp.location ? ` · ${exp.location}` : ''}
                        </p>
                      </div>
                      {isOwnProfile && (
                        <button onClick={() => handleDelete('experiences', exp.id, setExperiences)} className="text-[#A3A3A3] hover:text-[#E53935] p-1 opacity-0 group-hover:opacity-100 transition-opacity" title="Delete">
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                    {exp.description && <p className="text-[12.5px] text-[#404040] mt-1.5 leading-relaxed line-clamp-3">{exp.description}</p>}
                    {exp.skills?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {exp.skills.map((s, i) => (
                          <span key={i} className="text-[10.5px] font-medium px-2 py-0.5 rounded-full bg-[#F5F5F5] text-[#404040] border border-[#E5E7EB]">{s}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* EDUCATION */}
        <div className={`${cardClass} flex flex-col`}>
          {sectionHeader('Education', educations.length, 'edu', <GraduationCap size={17} />)}

          {openForm === 'edu' && (
            <form onSubmit={addEducation} className="mb-4 p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E7EB] space-y-3">
              <div className="grid grid-cols-1 gap-2.5">
                <div><label className={labelClass}>School / University *</label><input className={inputClass} value={eduForm.school} onChange={(e) => setEduForm({ ...eduForm, school: e.target.value })} placeholder="Babu Banarasi Das University" /></div>
                <div><label className={labelClass}>Degree *</label><input className={inputClass} value={eduForm.degree} onChange={(e) => setEduForm({ ...eduForm, degree: e.target.value })} placeholder="B.Tech CSE (AI)" /></div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div><label className={labelClass}>Start</label><input className={inputClass} value={eduForm.start_date} onChange={(e) => setEduForm({ ...eduForm, start_date: e.target.value })} placeholder="Aug 2023" /></div>
                  <div><label className={labelClass}>End</label><input className={inputClass} value={eduForm.end_date} onChange={(e) => setEduForm({ ...eduForm, end_date: e.target.value })} placeholder="May 2027" /></div>
                </div>
                <div><label className={labelClass}>Grade / CGPA</label><input className={inputClass} value={eduForm.grade} onChange={(e) => setEduForm({ ...eduForm, grade: e.target.value })} placeholder="8.87 CGPA" /></div>
                <div><label className={labelClass}>Skills (comma separated)</label><input className={inputClass} value={eduForm.skills} onChange={(e) => setEduForm({ ...eduForm, skills: e.target.value })} placeholder="Python, Django, SQL" /></div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setOpenForm(null)} className="px-3 py-1.5 text-xs font-semibold text-[#737373] hover:text-[#171717]">Cancel</button>
                <button type="submit" disabled={saving} className="px-4 py-1.5 rounded-lg bg-[#171717] hover:bg-[#262626] text-white text-xs font-semibold disabled:opacity-50">{saving ? 'Saving...' : 'Save'}</button>
              </div>
            </form>
          )}

          {educations.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-6 px-4 rounded-xl bg-[#FAFAFA] border border-dashed border-[#D4D4D8]">
              <GraduationCap size={23} className="text-[#A3A3A3] mb-2" strokeWidth={1.6} />
              <p className="text-[12.5px] font-medium text-[#525252]">No education added yet</p>
              {isOwnProfile && (
                <button
                  type="button"
                  onClick={() => setOpenForm('edu')}
                  className="mt-3 px-3.5 py-1.5 rounded-full bg-white hover:bg-[#171717] text-[#171717] hover:text-white border border-[#E5E7EB] hover:border-[#171717] text-[11.5px] font-semibold transition-colors cursor-pointer"
                >
                  + Add Education
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-[#F0F2F5]">
              {educations.map((edu) => (
                <div key={edu.id} className="py-3.5 first:pt-0 last:pb-0 flex gap-3 items-start group">
                  <div className="w-9 h-9 rounded-lg bg-[#F0F2F5] border border-[#E5E7EB] flex items-center justify-center text-[#404040] shrink-0">
                    <GraduationCap size={17} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="text-[14px] font-bold text-[#171717] truncate">{edu.school}</h4>
                        <p className="text-[12.5px] text-[#404040] truncate">
                          {edu.degree}{edu.field_of_study ? `, ${edu.field_of_study}` : ''}
                        </p>
                        <p className="text-[11px] text-[#737373] mt-0.5">
                          {edu.start_date}{edu.end_date ? ` – ${edu.end_date}` : ''}
                        </p>
                      </div>
                      {isOwnProfile && (
                        <button onClick={() => handleDelete('educations', edu.id, setEducations)} className="text-[#A3A3A3] hover:text-[#E53935] p-1 opacity-0 group-hover:opacity-100 transition-opacity" title="Delete">
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                    {edu.grade && <p className="text-[11.5px] font-semibold text-[#171717] mt-1">Grade: {edu.grade}</p>}
                    {edu.skills?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {edu.skills.map((s, i) => (
                          <span key={i} className="text-[10.5px] font-medium px-2 py-0.5 rounded-full bg-[#F5F5F5] text-[#404040] border border-[#E5E7EB]">{s}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Row 3: PROJECTS (2-Column Screenshot Showcase Grid) */}
      <div className={cardClass}>
        {sectionHeader('Projects', projects.length, 'proj', <FolderGit2 size={17} />)}

        {openForm === 'proj' && (
          <form onSubmit={addProject} className="mb-5 p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E7EB] space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2"><label className={labelClass}>Project Title *</label><input className={inputClass} value={projForm.title} onChange={(e) => setProjForm({ ...projForm, title: e.target.value })} placeholder="e.g. Anuvad: AI Book Translation Platform" /></div>
              <div className="sm:col-span-2"><label className={labelClass}>Description *</label><textarea rows={2} className={inputClass} value={projForm.description} onChange={(e) => setProjForm({ ...projForm, description: e.target.value })} placeholder="What problem does it solve?" /></div>
              <div className="sm:col-span-2"><label className={labelClass}>Screenshot / Preview Image URL</label><input className={inputClass} value={projForm.image_url} onChange={(e) => setProjForm({ ...projForm, image_url: e.target.value })} placeholder="https://... (direct image URL of screenshot)" /></div>
              <div><label className={labelClass}>Live Demo URL</label><input className={inputClass} value={projForm.project_url} onChange={(e) => setProjForm({ ...projForm, project_url: e.target.value })} placeholder="https://your-project.vercel.app" /></div>
              <div><label className={labelClass}>GitHub Repository URL</label><input className={inputClass} value={projForm.repository_url} onChange={(e) => setProjForm({ ...projForm, repository_url: e.target.value })} placeholder="https://github.com/user/repo" /></div>
              <div className="sm:col-span-2"><label className={labelClass}>Technologies (comma separated)</label><input className={inputClass} value={projForm.technologies_used} onChange={(e) => setProjForm({ ...projForm, technologies_used: e.target.value })} placeholder="Django, React, PostgreSQL" /></div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setOpenForm(null)} className="px-3.5 py-1.5 text-xs font-semibold text-[#737373] hover:text-[#171717]">Cancel</button>
              <button type="submit" disabled={saving} className="px-4 py-1.5 rounded-lg bg-[#171717] hover:bg-[#262626] text-white text-xs font-semibold disabled:opacity-50">{saving ? 'Saving...' : 'Save Project'}</button>
            </div>
          </form>
        )}

        {projects.length === 0 ? (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-5 px-5 rounded-xl bg-[#FAFAFA] border border-dashed border-[#D4D4D8]">
            <div className="flex items-center gap-3 text-center sm:text-left">
              <FolderGit2 size={22} className="text-[#A3A3A3] shrink-0" strokeWidth={1.6} />
              <div>
                <p className="text-[13px] font-semibold text-[#171717]">Showcase your live projects</p>
                <p className="text-[12px] text-[#737373]">Add screenshots, live demo links & GitHub repos for recruiters.</p>
              </div>
            </div>
            {isOwnProfile && (
              <button
                type="button"
                onClick={() => setOpenForm('proj')}
                className="shrink-0 px-4 py-2 rounded-full bg-[#171717] hover:bg-[#262626] text-white text-[12px] font-semibold transition-colors cursor-pointer"
              >
                + Add Project
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {projects.map((proj) => (
              <div
                key={proj.id}
                className="flex flex-col rounded-xl overflow-hidden bg-[#FAFAFA] border border-[#E5E7EB] hover:border-[#171717]/40 transition-all group shadow-xs hover:shadow-md"
              >
                <a
                  href={safeUrl(proj.project_url || proj.repository_url)}
                  target={proj.project_url || proj.repository_url ? '_blank' : undefined}
                  rel="noopener noreferrer"
                  className="w-full h-36 bg-[#171717] relative flex items-center justify-center overflow-hidden group/img"
                >
                  {proj.image_url ? (
                    <img
                      src={proj.image_url}
                      alt={proj.title}
                      className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-white/60 gap-1">
                      <ImageIcon size={22} />
                      <span className="text-[10px] font-mono uppercase tracking-wider">No Preview</span>
                    </div>
                  )}
                </a>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-[14.5px] font-bold text-[#171717] leading-snug">{proj.title}</h4>
                      {isOwnProfile && (
                        <button onClick={() => handleDelete('projects', proj.id, setProjects)} className="text-[#A3A3A3] hover:text-[#E53935] p-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" title="Delete Project">
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                    <p className="text-[12.5px] text-[#404040] mt-1 leading-relaxed line-clamp-2">{proj.description}</p>
                    {proj.technologies_used?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2.5">
                        {proj.technologies_used.map((t, i) => (
                          <span key={i} className="text-[10.5px] font-medium px-2 py-0.5 rounded-full bg-white text-[#404040] border border-[#E5E7EB]">{t}</span>
                        ))}
                      </div>
                    )}
                  </div>

                  {(proj.project_url || proj.repository_url) && (
                    <div className="flex gap-2 mt-3 pt-3 border-t border-[#E5E7EB]">
                      {proj.project_url && (
                        <a href={safeUrl(proj.project_url)} target="_blank" rel="noopener noreferrer" className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-[#171717] hover:bg-[#262626] text-white text-[11.5px] font-semibold transition-colors">
                          Live Demo <ExternalLink size={11} />
                        </a>
                      )}
                      {proj.repository_url && (
                        <a href={safeUrl(proj.repository_url)} target="_blank" rel="noopener noreferrer" className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-white hover:bg-[#F0F2F5] border border-[#E5E7EB] text-[#171717] text-[11.5px] font-semibold transition-colors">
                          <Code2 size={12} /> Code
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Row 4: LICENSES & CERTIFICATIONS (2-Column Grid) */}
      <div className={cardClass}>
        {sectionHeader('Licenses & certifications', certifications.length, 'cert', <Award size={17} />)}

        {openForm === 'cert' && (
          <form onSubmit={addCertification} className="mb-4 p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E7EB] space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2"><label className={labelClass}>Certificate Name *</label><input className={inputClass} value={certForm.name} onChange={(e) => setCertForm({ ...certForm, name: e.target.value })} placeholder="Data Science & AI Summer Training" /></div>
              <div><label className={labelClass}>Issuing Organization *</label><input className={inputClass} value={certForm.issuing_organization} onChange={(e) => setCertForm({ ...certForm, issuing_organization: e.target.value })} placeholder="MongoDB / GRAStech" /></div>
              <div><label className={labelClass}>Issue Date</label><input className={inputClass} value={certForm.issue_date} onChange={(e) => setCertForm({ ...certForm, issue_date: e.target.value })} placeholder="Aug 2026" /></div>
              <div><label className={labelClass}>Credential ID</label><input className={inputClass} value={certForm.credential_id} onChange={(e) => setCertForm({ ...certForm, credential_id: e.target.value })} placeholder="GRAS/PBT/DSAI/435" /></div>
              <div><label className={labelClass}>Credential URL</label><input className={inputClass} value={certForm.credential_url} onChange={(e) => setCertForm({ ...certForm, credential_url: e.target.value })} placeholder="https://www.credly.com/..." /></div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setOpenForm(null)} className="px-3.5 py-1.5 text-xs font-semibold text-[#737373] hover:text-[#171717]">Cancel</button>
              <button type="submit" disabled={saving} className="px-4 py-1.5 rounded-lg bg-[#171717] hover:bg-[#262626] text-white text-xs font-semibold disabled:opacity-50">{saving ? 'Saving...' : 'Save'}</button>
            </div>
          </form>
        )}

        {certifications.length === 0 ? (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-5 px-5 rounded-xl bg-[#FAFAFA] border border-dashed border-[#D4D4D8]">
            <div className="flex items-center gap-3">
              <Award size={22} className="text-[#A3A3A3] shrink-0" strokeWidth={1.6} />
              <div>
                <p className="text-[13px] font-semibold text-[#171717]">Add certificates & licenses</p>
                <p className="text-[12px] text-[#737373]">Display verified credentials with direct links.</p>
              </div>
            </div>
            {isOwnProfile && (
              <button
                type="button"
                onClick={() => setOpenForm('cert')}
                className="shrink-0 px-3.5 py-1.5 rounded-full bg-white hover:bg-[#171717] text-[#171717] hover:text-white border border-[#E5E7EB] hover:border-[#171717] text-[11.5px] font-semibold transition-colors cursor-pointer"
              >
                + Add Certificate
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {certifications.map((cert) => (
              <div key={cert.id} className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E7EB] hover:border-[#D4D4D8] flex gap-3 items-start group transition-colors">
                <div className="w-10 h-10 rounded-lg bg-white border border-[#E5E7EB] flex items-center justify-center text-[#171717] shrink-0">
                  <Award size={17} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-[14px] font-bold text-[#171717] leading-snug">{cert.name}</h4>
                    {isOwnProfile && (
                      <button onClick={() => handleDelete('certifications', cert.id, setCertifications)} className="text-[#A3A3A3] hover:text-[#E53935] p-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" title="Delete">
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                  <p className="text-[12.5px] text-[#404040] mt-0.5">{cert.issuing_organization}</p>
                  {(cert.issue_date || cert.credential_id) && (
                    <p className="text-[11px] text-[#737373] mt-0.5">
                      {cert.issue_date ? `Issued ${cert.issue_date}` : ''}
                      {cert.issue_date && cert.credential_id ? ' · ' : ''}
                      {cert.credential_id ? `ID: ${cert.credential_id}` : ''}
                    </p>
                  )}
                  {cert.credential_url && (
                    <a href={safeUrl(cert.credential_url)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 mt-2.5 px-3 py-1 rounded-full border border-[#171717] text-[#171717] hover:bg-[#171717] hover:text-white text-[11px] font-semibold transition-colors">
                      Show credential <ExternalLink size={10} />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
