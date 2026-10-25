import React, { useState } from 'react';
import {
  Award,
  Users,
  PlusCircle,
  Phone,
  ShieldCheck,
  Calendar,
  Trash2,
  Edit3,
  X,
  Save,
  CheckCircle2,
  FileText,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ExecutiveMember } from '../../types';
import { Avatar } from '../common/Avatar';
import { UserStatusDot } from '../common/UserStatusDot';
import { EditableText } from '../common/EditableText';
import { extractDirectImageUrl } from '../../utils/imageUtils';

export const ExecutiveCouncilView: React.FC = () => {
  const {
    executiveMembers,
    addExecutiveMember,
    removeExecutiveMember,
    updateExecutiveMember,
    currentUser,
    isGuestMode,
    isOnline,
    triggerSuccess,
    triggerWarning,
  } = useApp();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<ExecutiveMember | null>(null);

  // New member form state
  const [name, setName] = useState('');
  const [designation, setDesignation] = useState('');
  const [phone, setPhone] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [responsibilities, setResponsibilities] = useState('');

  const isModeratorOrAppMod =
    !isGuestMode && (currentUser.role === 'APP_MODERATOR' || currentUser.role === 'MODERATOR');

  const handleOpenAdd = () => {
    setName('');
    setDesignation('');
    setPhone('');
    setAvatarUrl('');
    setResponsibilities('');
    setIsAddModalOpen(true);
  };

  const handleSaveNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !designation.trim() || !responsibilities.trim()) {
      triggerWarning('অসম্পূর্ণ তথ্য', 'দয়া করে নাম, পদবি এবং দায়িত্বের বিবরণ প্রদান করুন।');
      return;
    }

    const cleanAvatar = extractDirectImageUrl(avatarUrl);
    addExecutiveMember({
      name: name.trim(),
      designation: designation.trim(),
      phone: phone.trim() || '০১৭০০-০০০০০০',
      avatarUrl: cleanAvatar || undefined,
      responsibilities: responsibilities.trim(),
      order: executiveMembers.length + 1,
      approvedDate: new Date().toLocaleDateString('en-GB'),
    });

    setIsAddModalOpen(false);
  };

  const handleOpenEdit = (m: ExecutiveMember) => {
    setEditingMember(m);
    setName(m.name);
    setDesignation(m.designation);
    setPhone(m.phone);
    setAvatarUrl(m.avatarUrl || '');
    setResponsibilities(m.responsibilities);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember || !name.trim() || !designation.trim()) return;

    const cleanAvatar = extractDirectImageUrl(avatarUrl);
    updateExecutiveMember(editingMember.id, {
      name: name.trim(),
      designation: designation.trim(),
      phone: phone.trim(),
      avatarUrl: cleanAvatar || undefined,
      responsibilities: responsibilities.trim(),
    });

    setEditingMember(null);
  };

  const handleConfirmRemove = (id: string, memberName: string) => {
    if (window.confirm(`আপনি কি নিশ্চিত যে "${memberName}" কে কার্যনির্বাহী পর্ষদ থেকে অপসারণ করতে চান?`)) {
      removeExecutiveMember(id);
    }
  };

  const designationBadgeColors: Record<string, string> = {
    'প্রধান অ্যাপ মডারেটর ও সমন্বয়ক': 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    'সভাপতি / প্রধান নির্বাহী': 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    'সাধারণ সম্পাদক ও প্রধান অডিটর': 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    'কোষাধ্যক্ষ (Treasurer)': 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Top Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/30 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center font-black">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-black text-white flex items-center gap-2">
                  <EditableText
                    textKey="executive_tab_title"
                    defaultText="কার্যনির্বাহী পর্ষদ ও দায়িত্বশীল পরিচালনা কমিটি"
                    className="text-white text-xl font-black"
                  />
                </h2>
                <p className="text-xs text-amber-300/80">
                  বেসিস ফাউন্ডেশনের সার্বিক নীতি নির্ধারণ, প্রশাসনিক সিদ্ধান্ত ও যৌথ ব্যাংক হিসাব পরিচালনাকারী পর্ষদ।
                </p>
              </div>
            </div>
          </div>

          {isModeratorOrAppMod && (
            <button
              onClick={handleOpenAdd}
              className="py-2.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-black text-xs shadow-lg shadow-amber-600/30 transition-all flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-auto"
            >
              <PlusCircle className="w-4 h-4" />
              <span>নতুন কার্যনির্বাহী সদস্য যুক্ত করুন</span>
            </button>
          )}
        </div>
      </div>

      {/* Guidelines Note on 2/3 Approval & Council Responsibilities */}
      <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-start gap-3 text-xs text-slate-300">
        <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <strong className="text-white block font-bold">
            গঠনতান্ত্রিক অনুমোদন ও দায়িত্ব বণ্টন বিধি:
          </strong>
          <p className="text-slate-400 leading-relaxed text-[11px]">
            কার্যনির্বাহী পর্ষদের সকল সদস্য যৌথ দায়িত্বশীলতার ভিত্তিতে তহবিল পরিচালনা ও প্রতিটি সঞ্চয় এন্ট্রির ২/৩ অংশ অনুমোদন তত্ত্বাবধান করেন। পর্ষদে নতুন সদস্য অন্তর্ভুক্তি বা অপসারণ গঠনতন্ত্রের ধারা অনুযায়ী অনুমোদন সাপেক্ষে কার্যকর হয়।
          </p>
        </div>
      </div>

      {/* Executive Members Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {executiveMembers.map((member, idx) => {
          const badgeClass =
            designationBadgeColors[member.designation] ||
            'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';

          return (
            <div
              key={member.id}
              className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-3xl p-5 shadow-sm transition-all flex flex-col justify-between space-y-4 group relative overflow-hidden"
            >
              <div className="space-y-3.5">
                {/* Header: Photo + Name + Designation Badge */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Avatar
                      src={member.avatarUrl}
                      name={member.name}
                      size="lg"
                      ringColor={idx === 0 ? 'ring-amber-500' : 'ring-emerald-500'}
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-black text-white text-base">{member.name}</h3>
                        {/* Requirement 7: Green/Red status dot */}
                        <UserStatusDot isOnline={isOnline} />
                      </div>
                      <span
                        className={`inline-block text-[11px] font-bold px-2 py-0.5 rounded-full border mt-1 ${badgeClass}`}
                      >
                        {member.designation}
                      </span>
                    </div>
                  </div>

                  {/* Actions for Moderators */}
                  {isModeratorOrAppMod && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEdit(member)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-amber-400 transition-colors"
                        title="তথ্য সম্পাদনা"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleConfirmRemove(member.id, member.name)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950/60 text-slate-400 hover:text-rose-400 transition-colors"
                        title="পর্ষদ থেকে অপসারণ"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Specific Responsibilities (কে কী দায়িত্বে আছে) */}
                <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800/80 space-y-1 text-xs">
                  <span className="text-[11px] font-bold text-amber-400 flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5" />
                    <span>সুনির্দিষ্ট দায়িত্ব ও পোর্টফোলিও:</span>
                  </span>
                  <p className="text-slate-300 leading-relaxed font-medium">
                    {member.responsibilities}
                  </p>
                </div>
              </div>

              {/* Card Footer: Contact & Approval Date */}
              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400 flex-wrap gap-2">
                <span className="flex items-center gap-1 font-mono text-[11px] text-slate-300">
                  <Phone className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{member.phone}</span>
                </span>

                <span className="flex items-center gap-1 text-[10px] text-slate-500 font-medium">
                  <Calendar className="w-3 h-3 text-blue-400" />
                  <span>অনুমোদন: {member.approvedDate || '২০২৫-০১-১০'}</span>
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add New Executive Member Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-in fade-in">
          <form
            onSubmit={handleSaveNew}
            className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-amber-400" />
                <span>নতুন কার্যনির্বাহী সদস্য অন্তর্ভুক্তি</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-300">সদস্যের নাম:</label>
              <input
                type="text"
                placeholder="যেমন: মোঃ জাহিদুল ইসলাম"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-bold"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-300">পদবি ও দায়িত্ব:</label>
              <input
                type="text"
                placeholder="যেমন: সাংগঠনিক সম্পাদক / সহকারী কোষাধ্যক্ষ"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-bold"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-300">মোবাইল নম্বর:</label>
              <input
                type="text"
                placeholder="যেমন: ০১৭০০-০০০০০০"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-300">প্রোফাইল ছবি হোস্টেড লিংক:</label>
              <input
                type="url"
                placeholder="https://images.unsplash.com/... অথবা https://i.ibb.co/..."
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-300">সুনির্দিষ্ট দায়িত্ব ও পোর্টফোলিও:</label>
              <textarea
                rows={3}
                placeholder="কে কী দায়িত্বে আছেন তার সুস্পষ্ট বিবরণ..."
                value={responsibilities}
                onChange={(e) => setResponsibilities(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white leading-relaxed"
                required
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="py-2.5 px-5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-black flex items-center gap-1.5 shadow-lg shadow-amber-600/30 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>সংরক্ষণ করুন</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Executive Member Modal */}
      {editingMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-in fade-in">
          <form
            onSubmit={handleSaveEdit}
            className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-amber-400" />
                <span>কার্যনির্বাহী সদস্য তথ্য সম্পাদনা</span>
              </h3>
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-300">নাম:</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-bold"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-300">পদবি:</label>
              <input
                type="text"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-bold"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-300">মোবাইল নম্বর:</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-300">ছবি লিংক:</label>
              <input
                type="url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-300">সুনির্দিষ্ট দায়িত্ব:</label>
              <textarea
                rows={3}
                value={responsibilities}
                onChange={(e) => setResponsibilities(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white leading-relaxed"
                required
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="py-2.5 px-5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-black flex items-center gap-1.5 shadow-lg shadow-amber-600/30 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>সংরক্ষণ করুন</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
