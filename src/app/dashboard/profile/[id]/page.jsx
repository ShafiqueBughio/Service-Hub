"use client"
import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { getUserById } from '@/lib/api/auth';
import PageHeader from '@/components/general/PageHeader';
import JobStatCard from '@/components/projects/JobStatCard';
import DetailRow from '@/components/ui/DetailRow';
import { FaUser, FaFilePdf, FaStar } from 'react-icons/fa';
import { MdVerifiedUser } from 'react-icons/md';
import toast from 'react-hot-toast';
import ShowRating from '@/components/rating/ShowRating';

// ─── Reused from ContractorProfile ───────────────────────────────────────────
const SectionTitle = ({ children }) => (
  <h3 className="text-base font-bold text-gray-900 mb-3">{children}</h3>
);

const ExperienceCard = ({ exp }) => {
  const years = [exp.start_year, exp.end_year].filter(Boolean).join('–');
  return (
    <div className="py-3 border-b border-gray-100 last:border-0">
      <div className="flex items-start justify-between gap-4">
        <p className="text-sm font-semibold text-primary">{exp.company || '—'}</p>
        {years && <p className="text-sm text-gray-500 shrink-0">{years}</p>}
      </div>
      {(exp.designation || exp.job_type) && (
        <p className="text-sm text-gray-500 mt-0.5">
          {[exp.designation, exp.job_type].filter(Boolean).join(' · ')}
        </p>
      )}
    </div>
  );
};

const DocTile = ({ url, label }) => {
  if (!url) return null;
  const isPdf = typeof url === 'string' && url.toLowerCase().includes('.pdf');
  return (
    <a href={url} target="_blank" rel="noopener noreferrer"
      className="flex flex-col items-center gap-1 cursor-pointer group">
      {isPdf ? (
        <div className="w-16 h-20 bg-red-50 rounded-lg flex items-center justify-center border border-red-100 group-hover:border-red-300 transition-colors">
          <FaFilePdf size={32} className="text-red-500" />
        </div>
      ) : (
        <img src={url} alt={label} className="w-16 h-20 object-cover rounded-lg border border-gray-200" />
      )}
      <p className="text-xs text-gray-500">{label}</p>
    </a>
  );
};

// ─── Tab selector ─────────────────────────────────────────────────────────────
const TABS = ['About', 'Offering Services', 'Portfolio',"Rating & Reviews"];

// ─── Page ─────────────────────────────────────────────────────────────────────
const Page = () => {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading]  = useState(true);
  const [activeTab, setActiveTab] = useState('About');

  useEffect(() => {
    if (!id) return;
    const fetch = async () => {
      try {
        const res = await getUserById(id);
        if (res?.status?.success) setProfile(res.data);
        else toast.error(res?.message || 'Failed to load profile');
      } catch (err) {
        const msg = err?.response?.data?.message;
        toast.error(Array.isArray(msg) ? msg.join(', ') : msg || 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-gray-400 text-sm">Profile not found.</p>
      </div>
    );
  }

  const details    = profile.user_details ?? {};
  const cp         = profile.contractor_profile ?? {};
  const reviews = profile.reviews ?? [];
  const documents  = cp.contractor_documents ?? [];
  const portfolios = cp.contractor_portfolios ?? [];
  const services   = cp.contractor_services  ?? [];
  const experiences = cp.contractor_experiences ?? [];

  const firstName = details.first_name || '';
  const lastName  = details.last_name  || '';
  const fullName  = [firstName, lastName].filter(Boolean).join(' ') || '—';
  const avg_rating = profile?.avg_rating;
  const total_reviews = profile?.total_reviews;
  const verificationStatus = profile?.identity_verification?.verification_status === 'VERIFIED';
  const location  = [details.city, details.state].filter(Boolean).join(', ');

  const businessLicense = documents.find((d) => d.document_type === 'BUSINESS_LICENSE');
  const certifications  = documents.filter((d) => d.document_type === 'CERTIFICATION');

  return (
    <div className="h-full flex flex-col">
      <div className="mb-4">
        <PageHeader title="Contractor Profile" />
      </div>

      <div className="flex-1 overflow-y-auto flex flex-col gap-5 pb-6">

        {/* ── Header card ── */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Avatar */}
            <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-200 shrink-0">
              {details.profile_picture ? (
                <img src={details.profile_picture} alt={fullName} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-primary-gradient">
                  <FaUser size={24} className="text-white" />
                </div>
              )}
            </div>
            {/* Name + location */}
            <div>
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-bold text-gray-900">{fullName}</p>
                {verificationStatus !== "VERIFIED" && (
              <MdVerifiedUser size={20} className="text-green-500 shrink-0" />
            )}
              </div>
              {location && <p className="text-xs text-gray-500 mt-0.5">{location}</p>}
            </div>
          </div>


          <div className="flex items-center gap-1 shrink-0">
            <FaStar size={16} className="text-yellow-400" />
            <span className="text-sm font-bold text-gray-900">{Number(avg_rating).toFixed(1)}</span>
          </div>
        </div>

        {/* ── Tabs ── */}
        <div className="flex items-center gap-2 pb-1 scrollbar-hide">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`shrink-0 px-5 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer
                ${activeTab === tab
                  ? 'bg-primary-gradient text-white shadow-sm'
                  : 'bg-white border border-gray-200 text-gray-600 hover:border-primary/40 hover:text-primary'
                }`}
            >
              {tab}
            </button>
          ))}
        </div>


        {/* ══════════════════ ABOUT TAB ══════════════════ */}
        {activeTab === 'About' && (
          <div className='flex flex-col gap-4'>
             {/* ── Stats row — HARD CODED: replace with real stats from dedicated API ── */}
        <div className="flex gap-3">
          <JobStatCard value="552" label="Done Project" />
          <JobStatCard value="552" label="Active Project" />
          <JobStatCard value="85%" label="Happy Clients" />
        </div>
            {/* About */}
            <div>
              <SectionTitle>About Contractor</SectionTitle>
              <p className="text-sm text-gray-500 leading-relaxed">{cp.about || '—'}</p>
            </div>

            {/* Experience */}
            {experiences.length > 0 && (
              <div>
                <SectionTitle>Experience</SectionTitle>
                <div className="bg-white rounded-xl border border-gray-100 px-4">
                  {experiences.map((exp) => (
                    <ExperienceCard key={exp.id} exp={exp} />
                  ))}
                </div>
              </div>
            )}

            {/* Contact & Business Info */}
            <div>
              <SectionTitle>Contact &amp; Business Info</SectionTitle>
              <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                <DetailRow
                  label="Email Address"
                  value={profile.email || '—'}
                  verified={!!profile.is_email_verified}
                />
                <DetailRow
                  label="Phone Number"
                  value={details.contact_phone || profile.phone || '—'}
                  verified={!!profile.is_phone_verified}
                  last
                />
              </div>
            </div>

            {/* Verification Documents */}
            {(businessLicense || certifications.length > 0) && (
              <div>
                <SectionTitle>Verification Documents</SectionTitle>
                <div className="flex flex-col gap-4">
                  {businessLicense && (
                    <div>
                      <p className="text-sm text-gray-500 mb-2">Business License</p>
                      <DocTile url={businessLicense.document_url} label="Business License" />
                    </div>
                  )}
                  {certifications.length > 0 && (
                    <div>
                      <p className="text-sm text-gray-500 mb-2">Certifications</p>
                      <div className="flex flex-wrap gap-3">
                        {certifications.map((cert, i) => (
                          <DocTile key={cert.id ?? i} url={cert.document_url} label={`Cert ${i + 1}`} />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ══════════════════ OFFERING SERVICES TAB ══════════════════ */}
        {activeTab === 'Offering Services' && (
          <div>
            <SectionTitle>Main Services</SectionTitle>
            {services.length === 0 ? (
              <p className="text-sm text-gray-400">No services listed.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {services.map((s) => (
                  <span key={s.id} className="px-3 py-1.5 bg-primary/10 text-primary text-sm font-medium rounded-full">
                    {s.service_name}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ══════════════════ PORTFOLIO TAB ══════════════════ */}
        {activeTab === 'Portfolio' && (
          <div>
            <SectionTitle>Portfolio</SectionTitle>
            {portfolios.length === 0 ? (
              <p className="text-sm text-gray-400">No portfolio images.</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {portfolios.map((p) => (
                  <a key={p.id} href={p.image_url} target="_blank" rel="noopener noreferrer">
                    <img
                      src={p.image_url}
                      alt="portfolio"
                      className="w-full aspect-square object-cover rounded-xl border border-gray-200 hover:opacity-80 transition-opacity"
                    />
                  </a>
                ))}
              </div>
            )}
          </div>
        )}

        {
          activeTab === "Rating & Reviews" && (
            <ShowRating
             reviews={reviews}
             avg_rating={avg_rating}
             total_reviews={total_reviews}
             verificationStatus={verificationStatus}
             />
          )
        }

      </div>
    </div>
  );
};

export default Page;
