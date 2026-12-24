import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { safeUrl } from '../../utils/safeUrl';
import { api } from '../../services/api';
import { FeedWidget } from '../network/NetworkWidgets';
import { BadgeIcon, type BadgeLevel } from '../BadgeIcon';
import toast from 'react-hot-toast';
import { 
  Globe, 
  MapPin, 
  Briefcase, 
  Plus, 
  Link as LinkIcon, 
  Trash2, 
  Code,
  Users,
  UserPlus,
  LogOut
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { ShareMenu } from './ShareMenu';
import { LinkedInSections } from './LinkedInSections';

const GithubIcon = ({ size = 24, className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>
);

const LinkedinIcon = ({ size = 24, className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>
);

export interface ProfileData {
  id: string | number;
  email: string;
  username?: string;
  full_name?: string;
  headline?: string;
  location?: string;
  company_name?: string;
  avatar_url?: string;
  cover_image?: string;
  bio?: string;
  role?: string;
  is_verified?: boolean;
  public_badges?: any[];
  github_url?: string;
  linkedin_url?: string;
  website_url?: string;
}

interface PortfolioProject {
  id: number;
  title: string;
  description: string;
  project_url?: string;
  repository_url?: string;
  technologies_used: string[];
}

interface ProfileViewProps {
  profile: ProfileData;
  isOwnProfile: boolean;
  onProfileUpdate?: (updatedProfile: ProfileData) => void;
  badges?: any;
  categories?: any[];
  testsByCategory?: any;
  attempts?: any[];
}

export const ProfileView: React.FC<ProfileViewProps> = ({ 
  profile, 
  isOwnProfile, 
  onProfileUpdate,
  badges = {},
}) => {
  const [activeTab, setActiveTab] = useState<'activity' | 'skills' | 'portfolio' | 'about' | 'followers' | 'following'>('activity');
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<Partial<ProfileData>>({});
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [followers, setFollowers] = useState<any[]>([]);
  const [following, setFollowing] = useState<any[]>([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const navigate = useNavigate();
  const { logout } = useAuthStore();

  // Portfolio state
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [isAddingProject, setIsAddingProject] = useState(false);
  const [newProject, setNewProject] = useState<Partial<PortfolioProject>>({ technologies_used: [] });
  const [techInput, setTechInput] = useState('');

  const coverInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOwnProfile) {
      api.get('/network/my-followers/').then(res => setFollowers(res.data.results || res.data)).catch(console.error);
      api.get('/network/my-following/').then(res => setFollowing(res.data.results || res.data)).catch(console.error);
    } else {
      // Fetch follower/following count for other profiles (mock for now)
      setFollowers([]);
      setFollowing([]);
      
      // Check if we are following this profile
      api.get(`/network/search/?q=${profile.username || ''}`).then(res => {
        const users = res.data.results || res.data;
        const match = users.find((u: any) => u.id === profile.id);
        if (match) {
           api.get('/network/my-following/').then(fRes => {
             const fList = fRes.data.results || fRes.data;
             setIsFollowing(fList.some((f: any) => f.following_detail?.id === profile.id));
           });
        }
      });
    }
  }, [isOwnProfile, profile.id, profile.username]);

  const toggleFollow = async () => {
    try {
      if (isFollowing) {
        await api.delete(`/network/unfollow-user/${profile.id}/`);
        setIsFollowing(false);
      } else {
        await api.post('/network/follow-user/', { user_id: profile.id });
        setIsFollowing(true);
      }
    } catch (err) {
      console.error('Failed to toggle follow:', err);
    }
  };

  const handleMessage = async () => {
    try {
      const res = await api.post('/messages/start-conversation/', { recipient_id: profile.id });
      const userStr = localStorage.getItem('user_info');
      if (userStr) {
        const user = JSON.parse(userStr);
        if (user.role === 'recruiter') {
          navigate(`/recruiter?tab=Messages&conversation=${res.data.id}`);
        } else {
          navigate(`/dashboard?tab=Messages&conversation=${res.data.id}`);
        }
      } else {
        navigate(`/dashboard?tab=Messages&conversation=${res.data.id}`);
      }
    } catch (err) {
      console.error('Failed to start conversation:', err);
      alert('Unable to start conversation. Make sure you are following each other.');
    }
  };

  useEffect(() => {
    if (activeTab === 'portfolio') {
      fetchProjects();
    }
  }, [activeTab, profile.id]);

  const fetchProjects = async () => {
    try {
      const res = await api.get(`/portfolio/projects/?user_id=${profile.id}`);
      setProjects(res.data.results || res.data);
    } catch (err) {
      console.error('Failed to fetch projects', err);
    }
  };

  const handleEditSave = async () => {
    try {
      setIsSaving(true);
      const formData = new FormData();
      if (editData.full_name) formData.append('full_name', editData.full_name);
      if (editData.headline) formData.append('headline', editData.headline);
      if (editData.location) formData.append('location', editData.location);
      if (editData.company_name) formData.append('company_name', editData.company_name);
      if (editData.bio) formData.append('bio', editData.bio);
      if (editData.github_url) formData.append('github_url', editData.github_url);
      if (editData.linkedin_url) formData.append('linkedin_url', editData.linkedin_url);
      if (editData.website_url) formData.append('website_url', editData.website_url);
      
      if (coverFile) formData.append('cover_image', coverFile);
      if (avatarFile) formData.append('avatar_url', avatarFile);

      const res = await api.patch('/auth/me/', formData);
      if (onProfileUpdate) {
        onProfileUpdate(res.data);
      }
      setIsEditing(false);
      toast.success("Profile updated successfully");
    } catch (err) {
      console.error(err);
      toast.error("Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDirectImageUpload = async (file: File, type: 'avatar_url' | 'cover_image') => {
    let toastId: string | undefined;
    try {
      const formData = new FormData();
      formData.append(type, file);
      
      toastId = toast.loading(`Uploading ${type === 'avatar_url' ? 'profile picture' : 'cover image'}...`);
      const res = await api.patch('/auth/me/', formData);
      
      if (onProfileUpdate) {
        onProfileUpdate(res.data);
      }
      toast.success('Image updated successfully!', { id: toastId });
    } catch (err) {
      console.error('Failed to upload image:', err);
      toast.error('Failed to upload image', { id: toastId });
    }
  };

  const handleSaveProject = async () => {
    try {
      await api.post('/portfolio/projects/', newProject);
      toast.success("Project added to portfolio!");
      setIsAddingProject(false);
      setNewProject({ technologies_used: [] });
      setTechInput('');
      fetchProjects();
    } catch (err) {
      console.error(err);
      toast.error("Failed to add project");
    }
  };

  const handleDeleteProject = async (id: number) => {
    try {
      await api.delete(`/portfolio/projects/${id}/`);
      toast.success("Project deleted");
      fetchProjects();
    } catch (err) {
      toast.error("Failed to delete project");
    }
  };

  const tabs = [
    { id: 'activity', label: 'Activity' },
    { id: 'skills', label: 'Skills' },
    { id: 'portfolio', label: 'Portfolio' },
    { id: 'about', label: 'About' },
    { id: 'followers', label: `Followers (${followers.length})` },
    { id: 'following', label: `Following (${following.length})` },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'activity':
        return (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 space-y-5">
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)]">
              <h2 className="text-[17px] font-bold text-[#171717] tracking-tight mb-4">Activity & Posts</h2>
              <FeedWidget authorId={profile.id} hidePostInput={!isOwnProfile} />
            </div>
            <LinkedInSections
              userId={profile.id}
              isOwnProfile={isOwnProfile}
              bio={profile.bio}
              onEditAbout={() => {
                setEditData(profile);
                setIsEditing(true);
              }}
            />
          </motion.div>
        );
      case 'skills':
        return (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 space-y-6">
            {(() => {
              const displayBadges = isOwnProfile ? Object.values(badges) : (profile.public_badges || []);
              if (displayBadges.length > 0) {
                return (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {displayBadges.map((badge: any, idx: number) => (
                      <div key={idx} className="group relative bg-white rounded-3xl p-6 border border-[#E5E7EB] shadow-sm hover:border-[#D4D4D8] hover:-translate-y-1 transition-all duration-500 flex flex-col items-center gap-4 overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-brand-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="relative z-10">
                          <BadgeIcon level={badge.badge_level as BadgeLevel} size={80} />
                        </div>
                        <div className="text-center relative z-10">
                          <div className="font-sans tracking-tight font-bold text-[#171717] text-lg">{badge.skill_category?.name || 'Skill Badge'}</div>
                          <div className="font-mono text-[10px] text-brand-primary font-bold uppercase tracking-widest mt-2 bg-brand-primary/10 py-1 px-3 rounded-full inline-block border border-brand-primary/20">
                            Score: {badge.overall_score}/100 • {badge.badge_level}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              } else {
                return (
                  <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-[#D4D4D8]">
                    <p className="font-mono text-xs uppercase tracking-widest text-[#737373]">No verified skills yet.</p>
                  </div>
                );
              }
            })()}
          </motion.div>
        );
      case 'portfolio':
        return (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-sans tracking-tight text-xl font-bold text-[#171717]">Portfolio Projects</h3>
              {isOwnProfile && !isAddingProject && (
                <button 
                  onClick={() => setIsAddingProject(true)}
                  className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-[#171717] font-mono text-xs uppercase tracking-widest font-bold px-6 py-2.5 rounded-xl transition-all shadow-md active:scale-95 cursor-pointer"
                >
                  <Plus size={14} className="stroke-[3]" /> Add Project
                </button>
              )}
            </div>

            <AnimatePresence>
              {isAddingProject && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }} 
                  animate={{ opacity: 1, height: 'auto' }} 
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-8 bg-white border border-[#E5E7EB] rounded-3xl p-6 shadow-sm overflow-hidden"
                >
                  <h4 className="font-sans tracking-tight font-bold text-lg text-[#171717] mb-4">New Project</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div className="md:col-span-2">
                      <label className="block font-mono text-[10px] uppercase tracking-widest text-[#737373] mb-1">Title</label>
                      <input type="text" value={newProject.title || ''} onChange={e => setNewProject({...newProject, title: e.target.value})} className="w-full bg-white border border-[#E5E7EB] rounded-lg px-4 py-2 font-sans tracking-tight text-sm text-[#171717] focus:outline-none focus:border-brand-primary" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block font-mono text-[10px] uppercase tracking-widest text-[#737373] mb-1">Description</label>
                      <textarea value={newProject.description || ''} onChange={e => setNewProject({...newProject, description: e.target.value})} className="w-full bg-white border border-[#E5E7EB] rounded-lg px-4 py-2 font-sans tracking-tight text-sm text-[#171717] focus:outline-none focus:border-brand-primary min-h-[80px]" />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-widest text-[#737373] mb-1">Live URL (Optional)</label>
                      <input type="text" value={newProject.project_url || ''} onChange={e => setNewProject({...newProject, project_url: e.target.value})} className="w-full bg-white border border-[#E5E7EB] rounded-lg px-4 py-2 font-sans tracking-tight text-sm text-[#171717] focus:outline-none focus:border-brand-primary" />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-widest text-[#737373] mb-1">Repository URL (Optional)</label>
                      <input type="text" value={newProject.repository_url || ''} onChange={e => setNewProject({...newProject, repository_url: e.target.value})} className="w-full bg-white border border-[#E5E7EB] rounded-lg px-4 py-2 font-sans tracking-tight text-sm text-[#171717] focus:outline-none focus:border-brand-primary" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block font-mono text-[10px] uppercase tracking-widest text-[#737373] mb-1">Technologies Used</label>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          value={techInput} 
                          onChange={e => setTechInput(e.target.value)} 
                          onKeyDown={e => {
                            if (e.key === 'Enter' && techInput.trim()) {
                              e.preventDefault();
                              setNewProject({...newProject, technologies_used: [...(newProject.technologies_used || []), techInput.trim()]});
                              setTechInput('');
                            }
                          }}
                          placeholder="e.g. React (Press Enter)" 
                          className="w-full bg-white border border-[#E5E7EB] rounded-lg px-4 py-2 font-sans tracking-tight text-sm text-[#171717] focus:outline-none focus:border-brand-primary" 
                        />
                        <button 
                          onClick={() => {
                            if (techInput.trim()) {
                              setNewProject({...newProject, technologies_used: [...(newProject.technologies_used || []), techInput.trim()]});
                              setTechInput('');
                            }
                          }}
                          className="bg-[#F0F2F5] text-[#171717] px-4 py-2 rounded-lg font-mono text-[10px] font-bold uppercase hover:bg-white/20 transition-colors"
                        >
                          Add
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {newProject.technologies_used?.map((tech, idx) => (
                          <span key={idx} className="bg-white text-black font-mono text-[9px] font-bold px-3 py-1 rounded flex items-center gap-1">
                            {tech}
                            <button onClick={() => {
                              const newTech = [...(newProject.technologies_used || [])];
                              newTech.splice(idx, 1);
                              setNewProject({...newProject, technologies_used: newTech});
                            }} className="hover:text-red-500"><Trash2 size={10} /></button>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-[#E5E7EB]">
                    <button onClick={() => setIsAddingProject(false)} className="px-6 py-2.5 font-mono text-xs uppercase tracking-widest font-bold text-[#737373] hover:text-[#171717] transition-colors cursor-pointer">Cancel</button>
                    <button onClick={handleSaveProject} disabled={!newProject.title || !newProject.description} className="bg-emerald-500 hover:bg-emerald-400 text-[#171717] font-mono text-xs uppercase tracking-widest font-bold px-6 py-2.5 rounded-xl transition-all shadow-md disabled:opacity-50 active:scale-95 cursor-pointer">
                      Save Project
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {projects.length === 0 && !isAddingProject && (
                <div className="md:col-span-2 text-center py-16 bg-white rounded-3xl border border-dashed border-[#D4D4D8]">
                  <p className="font-mono text-xs uppercase tracking-widest text-[#737373]">No projects added yet.</p>
                </div>
              )}
              {projects.map((proj) => (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  key={proj.id} 
                  className="bg-white rounded-3xl p-6 border border-[#E5E7EB] shadow-sm hover:border-brand-primary/50 transition-all duration-300 flex flex-col group relative"
                >
                  {isOwnProfile && (
                    <button 
                      onClick={() => handleDeleteProject(proj.id)}
                      className="absolute top-4 right-4 text-[#737373] hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                  <h4 className="font-sans tracking-tight font-bold text-xl text-[#171717] pr-6 group-hover:text-brand-primary transition-colors">{proj.title}</h4>
                  <p className="font-sans tracking-tight text-sm text-[#404040] mt-2 flex-1 whitespace-pre-wrap">{proj.description}</p>
                  
                  {proj.technologies_used?.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-4">
                      {proj.technologies_used.map((tech, idx) => (
                        <span key={idx} className="bg-[#F0F2F5] text-[#171717] font-mono text-[9px] px-2.5 py-1 rounded-lg uppercase tracking-wide font-bold">
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-4 mt-6 pt-4 border-t border-[#E5E7EB]">
                    {proj.project_url && (
                      <a href={safeUrl(proj.project_url)} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest font-bold text-brand-primary hover:text-brand-primary/80 transition-colors">
                        <LinkIcon size={12} /> Live Demo
                      </a>
                    )}
                    {proj.repository_url && (
                      <a href={safeUrl(proj.repository_url)} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest font-bold text-[#171717] hover:text-[#171717]/80 transition-colors">
                        <GithubIcon size={12} /> Repository
                      </a>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        );
      case 'about':
        return (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-sm">
            <h3 className="text-[18px] font-bold text-[#171717] mb-4 flex items-center gap-2">
              <Users size={18} className="text-[#737373]" /> About
            </h3>
            <p className="text-[14.5px] text-[#404040] whitespace-pre-wrap leading-relaxed">
              {profile.bio || 'No bio provided yet.'}
            </p>
          </motion.div>
        );
      case 'followers':
        return (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {followers.length === 0 && <p className="text-xs uppercase tracking-widest text-[#737373] p-6 col-span-full text-center bg-white border border-dashed border-[#D4D4D8] rounded-2xl">No followers yet.</p>}
            {followers.map(f => {
              const targetUsername = f.follower_detail?.username;
              return (
                <button
                  type="button"
                  key={f.id}
                  onClick={() => targetUsername && navigate(`/profile/${targetUsername}`)}
                  className="text-left bg-white p-4 rounded-2xl border border-[#E5E7EB] flex items-center gap-3.5 shadow-xs hover:shadow-md hover:border-[#171717] transition-all cursor-pointer group"
                >
                  <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-[#171717] to-[#404040] text-white flex items-center justify-center font-bold text-base shrink-0">
                    {(f.follower_detail?.full_name || targetUsername || 'U')[0].toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-[14px] text-[#171717] truncate group-hover:underline">{f.follower_detail?.full_name || targetUsername}</div>
                    <div className="text-[11px] uppercase tracking-wider text-[#737373] truncate">{f.follower_detail?.company_name || f.follower_detail?.role || 'Candidate'}</div>
                  </div>
                </button>
              );
            })}
          </motion.div>
        );
      case 'following':
        return (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {following.length === 0 && <p className="text-xs uppercase tracking-widest text-[#737373] p-6 col-span-full text-center bg-white border border-dashed border-[#D4D4D8] rounded-2xl">Not following anyone yet.</p>}
            {following.map(f => {
              const targetUsername = f.following_detail?.username;
              return (
                <button
                  type="button"
                  key={f.id}
                  onClick={() => targetUsername && navigate(`/profile/${targetUsername}`)}
                  className="text-left bg-white p-4 rounded-2xl border border-[#E5E7EB] flex items-center gap-3.5 shadow-xs hover:shadow-md hover:border-[#171717] transition-all cursor-pointer group"
                >
                  <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-[#171717] to-[#404040] text-white flex items-center justify-center font-bold text-base shrink-0">
                    {(f.following_detail?.full_name || targetUsername || 'U')[0].toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-[14px] text-[#171717] truncate group-hover:underline">{f.following_detail?.full_name || targetUsername}</div>
                    <div className="text-[11px] uppercase tracking-wider text-[#737373] truncate">{f.following_detail?.company_name || f.following_detail?.role || 'Candidate'}</div>
                  </div>
                </button>
              );
            })}
          </motion.div>
        );
    }
  };

  const publicUrl = `${window.location.origin}/profile/${profile.username || profile.id}`;
  const displayBadges = isOwnProfile ? Object.values(badges) : (profile.public_badges || []);

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8 py-6 pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* MAIN COLUMN (8 cols) */}
        <div className="lg:col-span-8 space-y-5">
          {/* LinkedIn-Style Hero Card (overflow-visible so Share dropdown never clips) */}
          <div className="bg-white border border-[#E5E7EB] rounded-2xl shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)] relative z-20">
            {/* Cover Banner */}
            <div className="h-44 md:h-48 w-full rounded-t-2xl relative overflow-hidden group bg-gradient-to-r from-[#171717] via-[#262626] to-[#3f3f46]">
              {(profile.cover_image || coverFile) && (
                <img
                  src={coverFile ? URL.createObjectURL(coverFile) : (profile.cover_image?.startsWith('http') ? profile.cover_image : `http://localhost:8000${profile.cover_image}`)}
                  alt="Cover"
                  className="w-full h-full object-cover"
                />
              )}
              {isOwnProfile && (
                <>
                  <button
                    onClick={() => coverInputRef.current?.click()}
                    className="absolute top-4 right-4 bg-white/95 hover:bg-white text-[#171717] text-xs font-semibold px-3 py-1.5 rounded-full shadow-md flex items-center gap-1.5 transition-all cursor-pointer"
                    title="Change Cover Image"
                  >
                    <Code size={13} /> Edit cover
                  </button>
                  <input
                    type="file"
                    ref={coverInputRef}
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        const file = e.target.files[0];
                        setCoverFile(file);
                        handleDirectImageUpload(file, 'cover_image');
                      }
                    }}
                  />
                </>
              )}
            </div>

            {/* Identity Body */}
            <div className="px-6 pb-6">
              {/* Avatar overlapping cover */}
              <div className="flex items-end justify-between -mt-16 mb-4">
                <div className="relative group">
                  <div className="w-28 h-28 md:w-32 md:h-32 rounded-full border-4 border-white bg-gradient-to-tr from-[#171717] to-[#404040] flex items-center justify-center font-bold text-white text-4xl overflow-hidden shadow-md">
                    {(profile.avatar_url || avatarFile) ? (
                      <img
                        src={avatarFile ? URL.createObjectURL(avatarFile) : (profile.avatar_url?.startsWith('http') ? profile.avatar_url : `http://localhost:8000${profile.avatar_url}`)}
                        alt="Avatar"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span>{(profile.full_name || profile.username || 'U')[0].toUpperCase()}</span>
                    )}
                  </div>
                  {isOwnProfile && (
                    <>
                      <button
                        onClick={() => avatarInputRef.current?.click()}
                        className="absolute bottom-1 right-1 bg-white hover:bg-[#F5F5F5] text-[#171717] p-2 rounded-full shadow-md border border-[#E5E7EB] transition-all cursor-pointer"
                        title="Update Profile Photo"
                      >
                        <Plus size={14} />
                      </button>
                      <input
                        type="file"
                        ref={avatarInputRef}
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            const file = e.target.files[0];
                            setAvatarFile(file);
                            handleDirectImageUpload(file, 'avatar_url');
                          }
                        }}
                      />
                    </>
                  )}
                </div>

                {/* Company / College badge on desktop right */}
                {profile.company_name && (
                  <div className="hidden sm:flex items-center gap-2 text-[13px] font-semibold text-[#171717] pb-2">
                    <div className="w-7 h-7 rounded-md bg-[#F0F2F5] border border-[#E5E7EB] flex items-center justify-center text-[#525252]">
                      <Briefcase size={14} />
                    </div>
                    <span>{profile.company_name}</span>
                  </div>
                )}
              </div>

              {/* Name + Verified + Headline */}
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl md:text-[26px] font-bold text-[#171717] tracking-tight">
                  {profile.full_name || profile.username || 'Candidate'}
                </h1>
                {profile.is_verified && (
                  <span
                    className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#43A047]/15 text-[#43A047]"
                    title="Verified SkillProof Profile"
                  >
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                  </span>
                )}
                {profile.role && (
                  <span className="text-[11px] font-medium uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#F0F2F5] text-[#525252] border border-[#E5E7EB]">
                    {profile.role}
                  </span>
                )}
              </div>

              <p className="text-[15px] text-[#404040] mt-1.5 leading-snug">
                {profile.headline || 'Add a headline describing your skills and goals.'}
              </p>

              {/* Location & Connection counts */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2.5 text-[13px] text-[#737373]">
                {profile.location && (
                  <span className="flex items-center gap-1">
                    <MapPin size={13} /> {profile.location}
                  </span>
                )}
                <span>·</span>
                <button
                  onClick={() => setActiveTab('followers')}
                  className="font-semibold text-[#171717] hover:underline"
                >
                  {followers.length} followers
                </button>
                <span>·</span>
                <button
                  onClick={() => setActiveTab('following')}
                  className="font-semibold text-[#171717] hover:underline"
                >
                  {following.length} following
                </button>
              </div>

              {/* Action Buttons (LinkedIn style) */}
              <div className="flex flex-wrap items-center gap-2.5 mt-5">
                {isOwnProfile ? (
                  <>
                    <button
                      onClick={() => setActiveTab('activity')}
                      className="px-4 py-2 rounded-full bg-[#171717] hover:bg-[#262626] text-white text-[13px] font-semibold transition-colors shadow-xs"
                    >
                      + Create a post
                    </button>
                    <button
                      onClick={() => {
                        setEditData(profile);
                        setIsEditing(true);
                      }}
                      className="px-4 py-2 rounded-full bg-white hover:bg-[#F5F5F5] text-[#171717] border border-[#171717] text-[13px] font-semibold transition-colors"
                    >
                      Edit profile
                    </button>
                    <ShareMenu profileUrl={publicUrl} profileName={profile.full_name || profile.username || 'Candidate'} />
                    <button
                      onClick={() => {
                        logout();
                        navigate('/');
                        toast.success('Logged out successfully');
                      }}
                      className="px-3.5 py-2 rounded-full bg-white hover:bg-red-50 text-[#E53935] border border-[#E5E7EB] text-[13px] font-medium transition-colors flex items-center gap-1.5 ml-auto"
                      title="Log out"
                    >
                      <LogOut size={14} /> Log out
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={toggleFollow}
                      className={`px-5 py-2 rounded-full text-[13px] font-semibold transition-colors flex items-center gap-1.5 ${
                        isFollowing
                          ? 'bg-white text-[#171717] border border-[#171717] hover:bg-[#F5F5F5]'
                          : 'bg-[#171717] text-white hover:bg-[#262626]'
                      }`}
                    >
                      <UserPlus size={14} /> {isFollowing ? 'Following' : 'Follow'}
                    </button>
                    <button
                      onClick={handleMessage}
                      className="px-4 py-2 rounded-full bg-white hover:bg-[#F5F5F5] text-[#171717] border border-[#E5E7EB] text-[13px] font-semibold transition-colors"
                    >
                      Message
                    </button>
                    <ShareMenu profileUrl={publicUrl} profileName={profile.full_name || profile.username || 'Candidate'} />
                  </>
                )}
              </div>

              {/* Open to Work Banner */}
              <div className="mt-5 p-4 rounded-xl bg-[#F0F7F4] border border-[#D1E7DD] flex items-start justify-between gap-3">
                <div>
                  <p className="text-[13px] font-semibold text-[#171717]">
                    Open to work · <span className="font-normal text-[#404040]">Verified opportunities on SkillProof</span>
                  </p>
                  <p className="text-[12px] text-[#525252] mt-0.5">
                    {profile.location ? `${profile.location} · ` : ''}On-site · Hybrid · Remote
                  </p>
                </div>
                <span className="text-[11px] font-semibold text-[#43A047] bg-white px-2.5 py-1 rounded-full border border-[#D1E7DD] shrink-0">
                  Active
                </span>
              </div>
            </div>
          </div>

          {/* Crisp LinkedIn-style Tab Bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar p-1.5 bg-white rounded-2xl border border-[#E5E7EB] shadow-[0_2px_8px_-2px_rgba(0,0,0,0.04)]">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`relative px-4 py-2 text-[12.5px] font-semibold whitespace-nowrap transition-all rounded-xl ${
                  activeTab === tab.id
                    ? 'bg-[#171717] text-white shadow-xs'
                    : 'text-[#525252] hover:text-[#171717] hover:bg-[#F5F5F5]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="min-h-[360px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.18 }}
              >
                {renderTabContent()}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* RIGHT SIDEBAR (4 cols — LinkedIn style) */}
        <aside className="lg:col-span-4 space-y-5">
          {/* Profile Language & Public URL */}
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)] space-y-4">
            <div>
              <h3 className="text-[14px] font-bold text-[#171717]">Profile language</h3>
              <p className="text-[13px] text-[#737373] mt-1">English</p>
            </div>
            <div className="pt-4 border-t border-[#F0F2F5]">
              <h3 className="text-[14px] font-bold text-[#171717]">Public profile & URL</h3>
              <p className="text-[12px] text-[#737373] mt-1 break-all font-mono">{publicUrl}</p>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(publicUrl);
                  toast.success('Profile URL copied!');
                }}
                className="mt-3 w-full py-2 px-3 rounded-xl bg-[#FAFAFA] hover:bg-[#F0F2F5] border border-[#E5E7EB] text-[12px] font-semibold text-[#171717] transition-colors flex items-center justify-center gap-1.5"
              >
                <LinkIcon size={13} /> Copy public link
              </button>
            </div>
          </div>

          {/* Snapshot Analytics */}
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)]">
            <h3 className="text-[14px] font-bold text-[#171717] mb-3.5">Profile highlights</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-[#FAFAFA] border border-[#E5E7EB]">
                <div className="text-xl font-bold text-[#171717]">{displayBadges.length}</div>
                <div className="text-[11px] text-[#737373] mt-0.5">Verified Badges</div>
              </div>
              <div className="p-3 rounded-xl bg-[#FAFAFA] border border-[#E5E7EB]">
                <div className="text-xl font-bold text-[#171717]">{projects.length}</div>
                <div className="text-[11px] text-[#737373] mt-0.5">Projects</div>
              </div>
            </div>
          </div>

          {/* Social & Links Card */}
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)] space-y-2.5">
            <h3 className="text-[14px] font-bold text-[#171717] mb-2">Links & Accounts</h3>
            {profile.github_url || profile.linkedin_url || profile.website_url ? (
              <>
                {profile.github_url && (
                  <a href={safeUrl(profile.github_url)} target="_blank" rel="noreferrer" className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#FAFAFA] hover:bg-[#F0F2F5] border border-[#E5E7EB] text-[13px] font-medium text-[#171717] transition-colors">
                    <GithubIcon size={16} /> GitHub Profile
                  </a>
                )}
                {profile.linkedin_url && (
                  <a href={safeUrl(profile.linkedin_url)} target="_blank" rel="noreferrer" className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#FAFAFA] hover:bg-[#F0F2F5] border border-[#E5E7EB] text-[13px] font-medium text-[#171717] transition-colors">
                    <LinkedinIcon size={16} /> LinkedIn Profile
                  </a>
                )}
                {profile.website_url && (
                  <a href={safeUrl(profile.website_url)} target="_blank" rel="noreferrer" className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#FAFAFA] hover:bg-[#F0F2F5] border border-[#E5E7EB] text-[13px] font-medium text-[#171717] transition-colors">
                    <Globe size={16} /> Portfolio Website
                  </a>
                )}
              </>
            ) : (
              <p className="text-[12.5px] text-[#737373]">No links added yet. Add GitHub, LinkedIn, or your portfolio in Settings.</p>
            )}
          </div>
        </aside>
      </div>

      {/* Enhanced Edit Modal */}
      <AnimatePresence>
        {isEditing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 "
              onClick={() => setIsEditing(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-[#E5E7EB]"
            >
              <div className="p-6 border-b border-[#E5E7EB] flex justify-between items-center bg-white">
                <h3 className="font-sans tracking-tight text-2xl font-bold text-[#171717]">Edit Profile</h3>
                <button onClick={() => setIsEditing(false)} className="text-[#737373] hover:text-[#171717] text-xl p-2 rounded-full hover:bg-[#F0F2F5] transition-colors">✕</button>
              </div>
              <div className="p-8 overflow-y-auto space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-[#737373] mb-2 font-bold">Full Name</label>
                    <input type="text" value={editData.full_name || ''} onChange={e => setEditData({...editData, full_name: e.target.value})} className="w-full bg-white border border-[#E5E7EB] rounded-xl px-4 py-3 font-sans tracking-tight text-base text-[#171717] focus:outline-none focus:border-brand-primary transition-colors" />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-[#737373] mb-2 font-bold">Headline</label>
                    <input type="text" value={editData.headline || ''} onChange={e => setEditData({...editData, headline: e.target.value})} placeholder="e.g. AI & Web Developer" className="w-full bg-white border border-[#E5E7EB] rounded-xl px-4 py-3 font-sans tracking-tight text-base text-[#171717] focus:outline-none focus:border-brand-primary transition-colors" />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-[#737373] mb-2 font-bold">Location</label>
                    <input type="text" value={editData.location || ''} onChange={e => setEditData({...editData, location: e.target.value})} placeholder="e.g. Mumbai, India" className="w-full bg-white border border-[#E5E7EB] rounded-xl px-4 py-3 font-sans tracking-tight text-base text-[#171717] focus:outline-none focus:border-brand-primary transition-colors" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-[#737373] mb-2 font-bold">Company / University</label>
                    <input type="text" value={editData.company_name || ''} onChange={e => setEditData({...editData, company_name: e.target.value})} className="w-full bg-white border border-[#E5E7EB] rounded-xl px-4 py-3 font-sans tracking-tight text-base text-[#171717] focus:outline-none focus:border-brand-primary transition-colors" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-[#737373] mb-2 font-bold">About / Bio</label>
                    <textarea value={editData.bio || ''} onChange={e => setEditData({...editData, bio: e.target.value})} className="w-full bg-white border border-[#E5E7EB] rounded-xl px-4 py-3 font-sans tracking-tight text-base text-[#171717] focus:outline-none focus:border-brand-primary transition-colors min-h-[120px]" />
                  </div>
                  
                  <div className="md:col-span-2 pt-4 border-t border-[#E5E7EB]">
                    <h4 className="font-sans tracking-tight font-bold text-lg text-[#171717] mb-4">Social Links</h4>
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-[#737373] mb-2 font-bold flex items-center gap-1.5"><GithubIcon size={12}/> GitHub URL</label>
                    <input type="url" value={editData.github_url || ''} onChange={e => setEditData({...editData, github_url: e.target.value})} placeholder="https://github.com/..." className="w-full bg-white border border-[#E5E7EB] rounded-xl px-4 py-3 font-sans tracking-tight text-base text-[#171717] focus:outline-none focus:border-brand-primary transition-colors" />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-[#737373] mb-2 font-bold flex items-center gap-1.5"><LinkedinIcon size={12}/> LinkedIn URL</label>
                    <input type="url" value={editData.linkedin_url || ''} onChange={e => setEditData({...editData, linkedin_url: e.target.value})} placeholder="https://linkedin.com/in/..." className="w-full bg-white border border-[#E5E7EB] rounded-xl px-4 py-3 font-sans tracking-tight text-base text-[#171717] focus:outline-none focus:border-brand-primary transition-colors" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-[#737373] mb-2 font-bold flex items-center gap-1.5"><Globe size={12}/> Personal Website</label>
                    <input type="url" value={editData.website_url || ''} onChange={e => setEditData({...editData, website_url: e.target.value})} placeholder="https://..." className="w-full bg-white border border-[#E5E7EB] rounded-xl px-4 py-3 font-sans tracking-tight text-base text-[#171717] focus:outline-none focus:border-brand-primary transition-colors" />
                  </div>
                </div>
              </div>
              <div className="p-6 border-t border-[#E5E7EB] bg-white flex justify-end gap-4">
                <button onClick={() => setIsEditing(false)} className="px-6 py-3 font-mono text-xs uppercase tracking-widest font-bold text-[#737373] hover:text-[#171717] transition-colors rounded-xl hover:bg-[#F0F2F5] cursor-pointer">Cancel</button>
                <button onClick={handleEditSave} disabled={isSaving} className="bg-emerald-500 hover:bg-emerald-400 text-[#171717] font-mono text-xs uppercase tracking-widest font-bold px-8 py-3 rounded-xl transition-all shadow-md disabled:opacity-50 cursor-pointer">
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
