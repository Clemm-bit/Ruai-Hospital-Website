import { useState, useEffect } from 'react';
import {
  HeartHandshake,
  GraduationCap,
  ShieldCheck,
  Users,
  Briefcase,
  Building2,
  MapPin,
  Clock,
  Calendar,
  Mail,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
} from 'lucide-react';
import './Careers.css';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/auth';

const whyWorkWithUsPillars = [
  {
    id: 'impact',
    title: 'Meaningful Community Impact',
    description:
      'Serve families across Ruai and neighboring communities with compassionate, patient-centered medical care every single day.',
    icon: <HeartHandshake size={26} />,
  },
  {
    id: 'growth',
    title: 'Continuous Clinical & Tech Growth',
    description:
      'Advance your skills through mentorship, CME workshops, modern diagnostic equipment, and digital health systems.',
    icon: <GraduationCap size={26} />,
  },
  {
    id: 'teamwork',
    title: 'Collaborative Multidisciplinary Teams',
    description:
      'Work alongside experienced consultants, nurses, pharmacists, lab technologists, and administrative specialists.',
    icon: <Users size={26} />,
  },
  {
    id: 'welfare',
    title: 'Supportive & Ethical Workplace',
    description:
      'We uphold clinical integrity, occupational safety, fair remuneration, and comprehensive medical staff welfare.',
    icon: <ShieldCheck size={26} />,
  },
];

export default function Careers() {
  const [opportunities, setOpportunities] = useState([]);
  const [copiedField, setCopiedField] = useState('');
  const handleCopy = async (text, fieldName) => {
  try {
    await navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(''), 2000);
  } catch {
    // Fallback if clipboard API is restricted
  }
};
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedOpportunity, setSelectedOpportunity] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchCareers() {
      try {
        setLoading(true);
        setError('');
        const response = await fetch(`${API_BASE_URL}/careers/`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`Failed to load career listings (${response.status})`);
        }
        const data = await response.json();
        setOpportunities(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(
            'Unable to load current openings right now. Please try again later or email hr@ruaifamilyhospital.co.ke.'
          );
        }
      } finally {
        setLoading(false);
      }
    }

    fetchCareers();
    return () => controller.abort();
  }, []);

  const vacancies = opportunities.filter((item) => item.category === 'vacancy');
  const internships = opportunities.filter(
    (item) => item.category === 'internship'
  );

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Open until filled';
    const parsed = new Date(dateStr);
    if (Number.isNaN(parsed.getTime())) return dateStr;
    return parsed.toLocaleDateString('en-KE', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="careers-page">
      {/* Page Hero Banner */}
      <section className="careers-hero">
        <div className="careers-container">
          <span className="careers-badge">Join Our Healthcare Team</span>
          <h1>Careers at Ruai Family Hospital</h1>
          <p>
            Build a rewarding career in healthcare. Explore open clinical and
            support vacancies, or launch your profession through our structured
            hospital internships and industrial attachments.
          </p>
        </div>
      </section>

      {/* LAYER 1: Why Work With Us */}
      <section id="why-work-with-us" className="careers-layer why-layer">
        <div className="careers-container">
          <div className="careers-section-header">
            <h2>Why Work With Us</h2>
            <p>
              A supportive clinical environment built on integrity, teamwork,
              and continuous professional excellence
            </p>
          </div>

          <div className="why-grid">
            {whyWorkWithUsPillars.map((pillar) => (
              <div className="why-card" key={pillar.id}>
                <div className="why-icon-circle">{pillar.icon}</div>
                <h3>{pillar.title}</h3>
                <p>{pillar.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LAYER 2: Current Vacancies */}
      <section id="vacancies" className="careers-layer vacancies-layer">
        <div className="careers-container">
          <div className="careers-section-header">
            <h2>Current Vacancies</h2>
            <p>
              Open full-time and contract roles across our clinical and hospital
              operations departments
            </p>
          </div>

          {loading && (
            <div className="careers-status-box">
              Loading current job vacancies...
            </div>
          )}

          {!loading && error && (
            <div className="careers-status-box careers-error">
              <AlertCircle size={20} />
              <span>{error}</span>
            </div>
          )}

          {!loading && !error && vacancies.length === 0 && (
            <div className="careers-status-box">
              No open job vacancies at the moment. You may still send your CV to{' '}
              <strong>hr@ruaifamilyhospital.co.ke</strong> for future
              consideration.
            </div>
          )}

          {!loading && !error && vacancies.length > 0 && (
            <div className="opportunities-grid">
              {vacancies.map((job) => (
                <article
                  className="opportunity-card"
                  key={job.opportunity_id}
                >
                  <div className="opportunity-top">
                    <span className="opp-dept-tag">
                      <Building2 size={14} /> {job.department}
                    </span>
                    <span className="opp-type-badge">{job.employment_type}</span>
                  </div>

                  <h3>{job.title}</h3>
                  <p className="opp-description">{job.description}</p>

                  {job.requirements && (
                    <div className="opp-requirements">
                      <strong>Key Requirements:</strong>
                      <p>{job.requirements}</p>
                    </div>
                  )}

                  <div className="opp-meta">
                    <span>
                      <MapPin size={15} /> {job.location}
                    </span>
                    <span>
                      <Calendar size={15} /> Deadline:{' '}
                      {formatDate(job.application_deadline)}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="opp-apply-btn"
                    onClick={() => setSelectedOpportunity(job)}
                  >
                    <Briefcase size={16} /> Apply Now
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* LAYER 3: Internships & Industrial Attachments */}
      <section id="internships" className="careers-layer internships-layer">
        <div className="careers-container">
          <div className="careers-section-header">
            <h2>Internships &amp; Attachments</h2>
            <p>
              Hands-on clinical rotations and departmental industrial
              attachments for students and recent graduates
            </p>
          </div>

          {loading && (
            <div className="careers-status-box">
              Loading internship and attachment opportunities...
            </div>
          )}

          {!loading && !error && internships.length === 0 && (
            <div className="careers-status-box">
              No open internship or attachment slots listed right now. Inquiries
              with university introduction letters can be sent to{' '}
              <strong>hr@ruaifamilyhospital.co.ke</strong>.
            </div>
          )}

          {!loading && !error && internships.length > 0 && (
            <div className="opportunities-grid">
              {internships.map((intern) => (
                <article
                  className="opportunity-card internship-card"
                  key={intern.opportunity_id}
                >
                  <div className="opportunity-top">
                    <span className="opp-dept-tag">
                      <Building2 size={14} /> {intern.department}
                    </span>
                    <span className="opp-type-badge intern-badge">
                      <Clock size={13} /> {intern.employment_type}
                    </span>
                  </div>

                  <h3>{intern.title}</h3>
                  <p className="opp-description">{intern.description}</p>

                  {intern.requirements && (
                    <div className="opp-requirements">
                      <strong>Eligibility &amp; Documents:</strong>
                      <p>{intern.requirements}</p>
                    </div>
                  )}

                  <div className="opp-meta">
                    <span>
                      <MapPin size={15} /> {intern.location}
                    </span>
                    <span>
                      <Calendar size={15} /> Apply by:{' '}
                      {formatDate(intern.application_deadline)}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="opp-apply-btn"
                    onClick={() => setSelectedOpportunity(intern)}
                  >
                    <GraduationCap size={16} /> Apply for Placement
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Application Instructions Modal */}
   {selectedOpportunity && (
     <div
       className="careers-modal-backdrop"
       onClick={() => {
         setSelectedOpportunity(null);
         setCopiedField('');
       }}
     >
       <div
         className="careers-modal"
         onClick={(e) => e.stopPropagation()}
         role="dialog"
         aria-modal="true"
         aria-labelledby="modal-role-title"
       >
         <div className="modal-header">
           <span className="opp-dept-tag">
             {selectedOpportunity.department} &bull;{' '}
             {selectedOpportunity.employment_type}
           </span>
           <h3 id="modal-role-title">{selectedOpportunity.title}</h3>
         </div>

         <div className="modal-body">
           <p>
             To apply for this position at Ruai Family Hospital, send your
             application package to our Human Resources office before{' '}
             <strong>
               {formatDate(selectedOpportunity.application_deadline)}
             </strong>
             :
           </p>

           <ul className="modal-checklist">
             <li>
               <CheckCircle2 size={16} /> Updated Curriculum Vitae (CV) and
               Cover Letter
             </li>
             <li>
               <CheckCircle2 size={16} /> Copies of relevant academic
               certificates &amp; practicing license (or university
               attachment letter)
             </li>
           </ul>

           <div className="modal-copy-card">
             <div className="modal-copy-row">
               <div>
                 <span className="copy-label">Send To:</span>
                 <strong className="copy-value">
                   hr@ruaifamilyhospital.co.ke
                 </strong>
               </div>
               <button
                 type="button"
                 className="copy-mini-btn"
                 onClick={() =>
                   handleCopy('hr@ruaifamilyhospital.co.ke', 'email')
                 }
               >
                 {copiedField === 'email' ? (
                   <>
                     <Check size={14} /> Copied
                   </>
                 ) : (
                   <>
                     <Copy size={14} /> Copy Email
                   </>
                 )}
               </button>
             </div>

             <div className="modal-copy-row">
               <div>
                 <span className="copy-label">Email Subject:</span>
                 <strong className="copy-value">
                   Application: {selectedOpportunity.title}
                 </strong>
               </div>
               <button
                 type="button"
                 className="copy-mini-btn"
                 onClick={() =>
                   handleCopy(
                     `Application: ${selectedOpportunity.title}`,
                     'subject'
                   )
                 }
               >
                 {copiedField === 'subject' ? (
                   <>
                     <Check size={14} /> Copied
                   </>
                 ) : (
                   <>
                     <Copy size={14} /> Copy Subject
                   </>
                 )}
               </button>
             </div>
           </div>
         </div>

         <div className="modal-actions">
           <a
             href={`https://mail.google.com/mail/?view=cm&fs=1&to=hr@ruaifamilyhospital.co.ke&su=${encodeURIComponent(
               `Application: ${selectedOpportunity.title}`
             )}`}
             target="_blank"
             rel="noopener noreferrer"
             className="opp-apply-btn"
           >
             <Mail size={16} /> Open in Gmail
           </a>

           <a
             href={`mailto:hr@ruaifamilyhospital.co.ke?subject=${encodeURIComponent(
               `Application: ${selectedOpportunity.title}`
             )}`}
             className="modal-secondary-btn"
           >
             Default Mail App
           </a>

           <button
             type="button"
             className="modal-close-btn"
             onClick={() => {
               setSelectedOpportunity(null);
               setCopiedField('');
             }}
           >
             Close
           </button>
         </div>
       </div>
     </div>
   )}
    </div>
  );
}