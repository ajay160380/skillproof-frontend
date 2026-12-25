import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Send, CheckCircle2, Mail, MessageSquare, Clock, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast.error('Please fill in all required fields.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/auth/contact/', {
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim() || 'SkillProof Inquiry',
        message: message.trim(),
      });
      toast.success(res.data?.message || 'Message sent successfully!');
      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Could not send message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 bg-[#FAFAFA] text-[#171717] px-5 sm:px-6 py-12 sm:py-16">
      <div className="max-w-5xl mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold uppercase tracking-wider text-[#525252] hover:text-[#171717] mb-8 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Home
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Info Panel */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-5 space-y-6"
          >
            <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-start gap-5">
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                className="w-40 h-40 sm:w-44 sm:h-44 shrink-0 rounded-t-full rounded-b-[28px] bg-[#FBE2CC]/55 overflow-hidden flex items-end justify-center"
              >
                <img
                  src="/characters/contact.jpg"
                  alt="Friendly SkillProof support engineer waving"
                  className="w-[90%] h-[90%] object-contain object-bottom mix-blend-multiply select-none pointer-events-none"
                />
              </motion.div>
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-emerald-700 mb-2">
                  Contact Us
                </p>
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#171717]">
                  Get in touch with SkillProof
                </h1>
                <p className="text-sm sm:text-base text-[#525252] leading-relaxed mt-3">
                  Have a question about assessments, recruiter access, partnerships, or a bug report?
                  Send your details right here — no external email app needed.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {[
                { icon: MessageSquare, title: 'Direct Submission', desc: 'Your message goes straight to our inbox & dashboard.' },
                { icon: Mail, title: 'Automatic Delivery', desc: 'We notify our team automatically as soon as you submit.' },
                { icon: Clock, title: 'Quick Response', desc: 'Typical reply time is within 24 hours.' },
              ].map(({ icon: Icon, title, desc }) => (
                <div
                  key={title}
                  className="p-4 rounded-2xl bg-white border border-[#E5E7EB] flex items-start gap-3.5"
                >
                  <div className="w-9 h-9 rounded-xl bg-[#F5F5F5] border border-[#E5E7EB] flex items-center justify-center shrink-0 text-[#171717]">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#171717]">{title}</h3>
                    <p className="text-xs text-[#525252] mt-0.5">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Form Card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="lg:col-span-7 bg-white border border-[#E5E7EB] rounded-3xl p-6 sm:p-8 shadow-sm"
          >
            {submitted ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h2 className="text-2xl font-bold text-[#171717]">Message Sent!</h2>
                <p className="text-sm text-[#525252] max-w-sm mx-auto leading-relaxed">
                  Thank you for reaching out. Your message has been received and saved — our team
                  will reply to your email soon.
                </p>
                <div className="pt-2 flex justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="px-5 py-2.5 rounded-xl border border-[#E5E7EB] text-xs font-mono font-bold uppercase tracking-wider text-[#171717] hover:bg-[#F5F5F5] transition-colors"
                  >
                    Send Another
                  </button>
                  <Link
                    to="/"
                    className="px-5 py-2.5 rounded-xl bg-[#171717] hover:bg-[#262626] text-white text-xs font-mono font-bold uppercase tracking-wider transition-colors"
                  >
                    Back Home
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#525252] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={150}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FAFAFA] border border-[#E5E7EB] text-sm text-[#171717] focus:outline-none focus:border-[#171717] focus:bg-white transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#525252] mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FAFAFA] border border-[#E5E7EB] text-sm text-[#171717] focus:outline-none focus:border-[#171717] focus:bg-white transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#525252] mb-1.5">
                    Subject
                  </label>
                  <input
                    type="text"
                    maxLength={200}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Recruiter partnership, bug report, assessment query"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAFAFA] border border-[#E5E7EB] text-sm text-[#171717] focus:outline-none focus:border-[#171717] focus:bg-white transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#525252] mb-1.5">
                    Message *
                  </label>
                  <textarea
                    required
                    rows={5}
                    maxLength={3000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us how we can help..."
                    className="w-full px-4 py-3 rounded-xl bg-[#FAFAFA] border border-[#E5E7EB] text-sm text-[#171717] focus:outline-none focus:border-[#171717] focus:bg-white transition-colors resize-none"
                  />
                  <div className="text-right font-mono text-[10px] text-[#737373] mt-1">
                    {message.length} / 3000
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#171717] hover:bg-[#262626] text-white font-mono text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Send Message
                    </>
                  )}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
