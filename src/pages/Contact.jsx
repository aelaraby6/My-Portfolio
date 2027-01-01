import React, { useState, useMemo } from 'react';
import {
  Send,
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Check,
  Copy,
  Mail,
  MapPin,
  Clock,
  RotateCcw,
} from 'lucide-react';
import {
  GithubIcon,
  LinkedinIcon,
  LeetCodeIcon,
  CodeforcesIcon,
  HackerRankIcon,
  KaggleIcon,
} from '../components/Icons';
import profileData from '../data/profile.json';

const QUICK_TOPICS = [
  'Role / Hiring',
  'Project Collaboration',
  'Mentorship',
  'General Inquiry',
];

const SOCIAL_ICON_MAP = {
  github: GithubIcon,
  linkedin: LinkedinIcon,
  codeforces: CodeforcesIcon,
  leetcode: LeetCodeIcon,
  hackerrank: HackerRankIcon,
  kaggle: KaggleIcon,
};

export default function Contact({ onBackToHome }) {
  const emailAddress = useMemo(() => {
    const raw = profileData.links?.email || 'mailto:abdelrahman.elaraby777@gmail.com';
    return raw.replace(/^mailto:/i, '');
  }, []);

  const socialLinks = useMemo(
    () => (profileData.socials || []).filter((s) => s.icon !== 'gmail' && SOCIAL_ICON_MAP[s.icon]),
    []
  );

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);

  const buildMessageBody = () =>
    `From: ${formData.name} (${formData.email})\n\nMessage:\n${formData.message}`;

  const handleSubmit = (e) => {
    e.preventDefault();
    const subject = formData.subject.trim() || `Portfolio Inquiry from ${formData.name.trim()}`;
    const mailtoUrl = `mailto:${emailAddress}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(buildMessageBody())}`;
    window.location.href = mailtoUrl;
    setSubmitted(true);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(emailAddress);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Fallback ignored if clipboard API is unavailable
    }
  };

  const handleCopyDraft = async () => {
    try {
      const subject = formData.subject.trim() || `Portfolio Inquiry from ${formData.name.trim()}`;
      await navigator.clipboard.writeText(`To: ${emailAddress}\nSubject: ${subject}\n\n${buildMessageBody()}`);
      setCopiedMessage(true);
      setTimeout(() => setCopiedMessage(false), 2000);
    } catch {
      // Fallback ignored if clipboard API is unavailable
    }
  };

  const handleReset = () => {
    setFormData({ name: '', email: '', subject: '', message: '' });
    setSubmitted(false);
    setCopiedMessage(false);
  };

  const handleTopicClick = (topic) => {
    setFormData((prev) => ({
      ...prev,
      subject: prev.subject === topic ? '' : topic,
    }));
  };

  const inputBaseClass =
    'w-full px-3.5 py-2.5 rounded-xl bg-slate-50/90 dark:bg-[#070d20]/85 border border-slate-200 dark:border-white/[0.09] text-slate-900 dark:text-slate-100 text-base sm:text-sm font-sans placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:bg-white dark:focus:bg-[#0a122a] focus:border-sky-500/70 dark:focus:border-sky-400/70 focus:ring-2 focus:ring-sky-500/15 dark:focus:ring-sky-400/15 transition-all';

  const labelBaseClass =
    'block text-[11px] font-mono uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400 mb-1.5';

  return (
    <div className="py-4 sm:py-8 lg:py-10">
      <div className="max-w-5xl xl:max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Navigation Breadcrumb */}
        <div className="mb-6 sm:mb-8">
          <button
            onClick={onBackToHome}
            type="button"
            className="inline-flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-300 transition-colors cursor-pointer group p-1 -ml-1"
          >
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
            <span>RETURN TO BASE (HOME)</span>
          </button>
        </div>

        {/* Main Asymmetric 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">

          {/* Left Column: Heading, Direct Contact & Social Links */}
          <div className="lg:col-span-5 flex flex-col gap-6 sm:gap-7">

            {/* Page Header */}
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 dark:bg-emerald-500/10 border border-emerald-500/20 dark:border-emerald-400/25 text-emerald-700 dark:text-emerald-300 text-[11px] font-mono font-medium mb-4 backdrop-blur-sm">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span>Open to opportunities</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.08] mb-3">
                Get in <span className="cosmos-text-gradient">Touch</span>
              </h1>

              <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-[15px] leading-relaxed max-w-md">
                Have a question, engineering role, or project idea? Drop a message or reach out directly through any channel below.
              </p>
            </div>

            {/* Direct Email Card */}
            <div className="rounded-2xl bg-white/90 dark:bg-[#0d111a]/85 backdrop-blur-md border border-slate-200/80 dark:border-white/[0.08] p-4 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-sky-500/10 dark:bg-sky-500/15 border border-sky-500/20 dark:border-sky-400/25 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                      Direct Email
                    </div>
                    <a
                      href={`mailto:${emailAddress}`}
                      className="block text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 hover:text-sky-600 dark:hover:text-sky-300 transition-colors truncate"
                      title={emailAddress}
                    >
                      {emailAddress}
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    title={copiedEmail ? 'Copied!' : 'Copy email address'}
                    aria-label={copiedEmail ? 'Email copied' : 'Copy email address'}
                    className={`inline-flex items-center justify-center gap-1.5 h-8 px-2.5 rounded-lg text-[11px] font-mono font-medium border transition-all cursor-pointer ${
                      copiedEmail
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-100/90 hover:bg-slate-200/80 dark:bg-white/[0.04] dark:hover:bg-white/[0.09] border-slate-200/80 dark:border-white/[0.08] text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span className="hidden min-[420px]:inline">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span className="hidden min-[420px]:inline">Copy</span>
                      </>
                    )}
                  </button>
                  <a
                    href={`mailto:${emailAddress}`}
                    title="Open in email client"
                    aria-label="Open in email client"
                    className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100/90 hover:bg-slate-200/80 dark:bg-white/[0.04] dark:hover:bg-white/[0.09] border border-slate-200/80 dark:border-white/[0.08] text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-300 transition-colors"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* Quick Location & Response Info */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-mono text-slate-500 dark:text-slate-400">
              <div className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                <span>{profileData.location || 'Egypt'} (UTC+2)</span>
              </div>
              <div className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400 shrink-0" />
                <span>Replies within 24h</span>
              </div>
            </div>

            {/* Social & Developer Profiles */}
            {socialLinks.length > 0 && (
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                    Connect Elsewhere
                  </span>
                  <div className="h-px flex-grow bg-slate-200/80 dark:bg-white/[0.07]" />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {socialLinks.map((social) => {
                    const SocialIcon = SOCIAL_ICON_MAP[social.icon];
                    return (
                      <a
                        key={social.name}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-white/75 dark:bg-[#0d111a]/70 hover:bg-white dark:hover:bg-[#111827] border border-slate-200/80 dark:border-white/[0.07] hover:border-sky-400/50 dark:hover:border-sky-400/35 transition-all duration-200"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <SocialIcon className="w-4 h-4 text-slate-700 dark:text-slate-300 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors shrink-0" />
                          <span className="text-xs font-medium text-slate-800 dark:text-slate-200 group-hover:text-sky-700 dark:group-hover:text-white capitalize truncate">
                            {social.name}
                          </span>
                        </div>
                        <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 group-hover:text-sky-500 dark:group-hover:text-sky-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                      </a>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Message Composer Card */}
          <div className="lg:col-span-7">
            <div className="glass-card rounded-2xl sm:rounded-3xl p-5 sm:p-7 lg:p-8 border border-slate-200/90 dark:border-white/[0.09] relative overflow-hidden shadow-xl shadow-slate-900/5 dark:shadow-black/30">

              {/* Subtle Top Specular Edge */}
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-sky-400/60 to-transparent" />

              {/* Form Header */}
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5 pb-4 border-b border-slate-200/70 dark:border-white/[0.07]">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                  Send a message
                </h2>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  Opens your mail client pre-filled
                </span>
              </div>

              {/* Submitted Confirmation State */}
              {submitted && (
                <div className="mb-5 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-800 dark:text-emerald-200 transition-all">
                  <div className="flex items-start gap-2.5 text-xs leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <div className="flex-grow min-w-0">
                      <p className="font-semibold">Draft ready in your email client.</p>
                      <p className="text-emerald-700/80 dark:text-emerald-300/80 mt-0.5">
                        If no app opened automatically, copy the draft below and send it to{' '}
                        <span className="font-mono break-all">{emailAddress}</span>.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mt-3 pl-6">
                    <button
                      type="button"
                      onClick={handleCopyDraft}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-[11px] font-mono font-medium transition-colors cursor-pointer"
                    >
                      {copiedMessage ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedMessage ? 'Draft copied' : 'Copy draft'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg hover:bg-emerald-500/15 text-[11px] font-mono font-medium transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Clear form</span>
                    </button>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">

                {/* Quick Topic Chips */}
                <div>
                  <span className={labelBaseClass}>Quick Topic</span>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_TOPICS.map((topic) => {
                      const isSelected = formData.subject === topic;
                      return (
                        <button
                          key={topic}
                          type="button"
                          onClick={() => handleTopicClick(topic)}
                          className={`px-3 py-1 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-sky-500/15 dark:bg-sky-500/20 border-sky-500/40 dark:border-sky-400/40 text-sky-700 dark:text-sky-200'
                              : 'bg-slate-100/80 dark:bg-white/[0.03] border-slate-200/80 dark:border-white/[0.08] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-white/[0.16]'
                          }`}
                        >
                          {topic}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Name & Email Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className={labelBaseClass}>
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      autoComplete="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Alex Turing"
                      className={inputBaseClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-email" className={labelBaseClass}>
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="alex@domain.com"
                      className={inputBaseClass}
                    />
                  </div>
                </div>

                {/* Subject Field */}
                <div>
                  <label htmlFor="contact-subject" className={labelBaseClass}>
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    required
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="What's this about?"
                    className={inputBaseClass}
                  />
                </div>

                {/* Message Field */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="contact-message" className="text-[11px] font-mono uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                      Message
                    </label>
                    {formData.message.length > 0 && (
                      <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                        {formData.message.length} chars
                      </span>
                    )}
                  </div>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Tell me about the role, project, or question..."
                    className={`${inputBaseClass} resize-y min-h-[116px] max-h-[240px] leading-relaxed`}
                  />
                </div>

                {/* Submit Button */}
                <div className="pt-1">
                  <button
                    type="submit"
                    className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-semibold text-sm tracking-wide shadow-lg shadow-sky-600/20 dark:shadow-indigo-950/50 hover:shadow-sky-500/30 active:scale-[0.99] transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0b132b]"
                  >
                    <span>Send Message</span>
                    <Send className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </button>
                </div>

              </form>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
