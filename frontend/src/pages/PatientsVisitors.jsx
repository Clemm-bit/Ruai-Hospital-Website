import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Clock,
  ShieldCheck,
  HelpCircle,
  Users,
  CreditCard,
  Smartphone,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  PhoneCall,
  HeartPulse,
  Baby,
  Stethoscope,
} from 'lucide-react';
import './PatientsVisitors.css';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/auth';

const VISITING_SCHEDULES = [
  {
    id: 'outpatient',
    title: 'Outpatient & Emergency',
    icon: Stethoscope,
    badge: 'Daily Access',
    hours: [
      { label: 'Outpatient Clinics', time: 'Mon – Sun: 8:00 AM – 8:00 PM' },
      { label: 'Emergency & Casualty', time: 'Open 24 Hours / 7 Days' },
      { label: 'Pharmacy & Laboratory', time: 'Open 24 Hours / 7 Days' },
    ],
    note: 'Walk-in patients are welcome during clinic hours; urgent cases are triaged immediately at Casualty.',
  },
  {
    id: 'inpatient',
    title: 'General & Private Wards',
    icon: HeartPulse,
    badge: '3 Daily Windows',
    hours: [
      { label: 'Morning Session', time: '6:30 AM – 7:30 AM' },
      { label: 'Midday Session', time: '12:30 PM – 2:00 PM' },
      { label: 'Evening Session', time: '4:30 PM – 6:30 PM' },
    ],
    note: 'Quiet rest periods are observed outside visiting windows to support patient recovery and ward rounds.',
  },
  {
    id: 'maternity',
    title: 'Maternity & Paediatric Wards',
    icon: Baby,
    badge: 'Protected Care',
    hours: [
      { label: 'Midday Session', time: '12:30 PM – 2:00 PM' },
      { label: 'Evening Session', time: '4:30 PM – 6:30 PM' },
      { label: 'Birth Partner / Parent', time: 'Extended bedside access' },
    ],
    note: 'Strict hand sanitization is required before entering newborn nurseries and paediatric bays.',
  },
];

const VISITOR_GUIDELINES = [
  'Register at the main reception desk to receive a visitor pass before proceeding to the wards.',
  'A maximum of two (2) visitors per patient bedside at a time to prevent ward congestion.',
  'Sanitize hands upon entry and exit; visitors with flu-like symptoms are kindly advised to postpone visits.',
  'Outside food or beverages require prior approval from the ward nurse in charge.',
];

const PAYMENT_METHODS = [
  {
    title: 'M-Pesa Mobile Money',
    logo: '/logos/mpesa.jpg',
    icon: Smartphone,
    description:
      'Instant cashless settlement via our official hospital M-Pesa Paybill / Till at any billing counter.',
  },
  {
    title: 'Card & Bank Transfer',
    logo: '/logos/cards.jpg', 
    icon: CreditCard,
    description:
      'We accept Visa, Mastercard debit/credit cards, and direct EFT/RTGS bank transfers.',
  },
  {
    title: 'Insurance & Corporate LOU',
    logo: null, // uses the Building2 icon cleanly
    icon: Building2,
    description:
      'Direct billing for accredited medical schemes and approved corporate Letters of Undertaking.',
  },
];

const BILLING_STEPS = [
  {
    step: '01',
    title: 'Verification & Pre-Authorization',
    detail:
      'Present your National ID and insurance card (or SHA details) at registration so our billing desk can verify cover limits.',
  },
  {
    step: '02',
    title: 'Transparent Interim Updates',
    detail:
      'Inpatients receive daily itemized bill updates and real-time notifications if an insurer requires top-up approval.',
  },
  {
    step: '03',
    title: 'Clearance & Discharge Summary',
    detail:
      'Once final billing or insurer sign-off is complete, receive your discharge summary, prescriptions, and follow-up date.',
  },
];

export default function PatientsVisitors() {
  const location = useLocation();
  const [partners, setPartners] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openFaqId, setOpenFaqId] = useState(null);

  useEffect(() => {
    const fetchPatientsVisitorsData = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await fetch(`${API_BASE_URL}/patients-visitors/`);
        if (!response.ok) {
          throw new Error('Failed to load patient & visitor information.');
        }
        const data = await response.json();
        const partnerList = data.insurance_partners || [];
        const faqList = data.faqs || [];
        setPartners(partnerList);
        setFaqs(faqList);
        if (faqList.length > 0) {
          setOpenFaqId(faqList[0].faq_id);
        }
      } catch (err) {
        setError(
          'Unable to load live insurance partners and FAQs right now. Please refresh or contact reception.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPatientsVisitorsData();
  }, []);

  useEffect(() => {
    if (location.hash) {
      const target = document.getElementById(location.hash.replace('#', ''));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [location]);

  const toggleFaq = (faqId) => {
    setOpenFaqId((prev) => (prev === faqId ? null : faqId));
  };

  return (
    <div className="pv-page">
      {/* Hero Banner */}
      <section className="pv-hero">
        <div className="pv-container">
          <span className="pv-eyebrow">Patient &amp; Family Resource Center</span>
          <h1>Patients &amp; Visitors Guide</h1>
          <p className="pv-hero-subtitle">
            Everything you need to plan your visit, understand ward hours,
            verify accepted medical insurance covers, and prepare for smooth
            admission or discharge at Ruai Family Hospital.
          </p>

          <div className="pv-quick-nav">
            <a href="#visiting-hours" className="pv-pill-link">
              <Clock size={16} /> Visiting Hours
            </a>
            <a href="#billing-insurance" className="pv-pill-link">
              <ShieldCheck size={16} /> Billing &amp; Insurance
            </a>
            <a href="#faqs" className="pv-pill-link">
              <HelpCircle size={16} /> FAQs
            </a>
          </div>
        </div>
      </section>

      {/* Layer 1: Visiting Hours & Ward Guidelines */}
      <section id="visiting-hours" className="pv-section">
        <div className="pv-container">
          <div className="pv-section-header">
            <span className="pv-section-tag">Schedule &amp; Ward Etiquette</span>
            <h2>Visiting Hours &amp; Guidelines</h2>
            <p>
              We encourage family support during recovery while maintaining a
              calm, hygienic healing environment for every patient.
            </p>
          </div>

          <div className="pv-hours-grid">
            {VISITING_SCHEDULES.map((item) => {
              const IconComponent = item.icon;
              return (
                <div key={item.id} className="pv-hours-card">
                  <div className="pv-hours-card-top">
                    <div className="pv-icon-box">
                      <IconComponent size={22} />
                    </div>
                    <span className="pv-badge">{item.badge}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <ul className="pv-time-list">
                    {item.hours.map((slot) => (
                      <li key={slot.label}>
                        <span className="pv-slot-label">{slot.label}</span>
                        <strong className="pv-slot-time">{slot.time}</strong>
                      </li>
                    ))}
                  </ul>
                  <p className="pv-card-note">{item.note}</p>
                </div>
              );
            })}
          </div>

          <div className="pv-guidelines-box">
            <div className="pv-guidelines-title">
              <Users size={20} />
              <h3>Visitor Guidelines</h3>
            </div>
            <ul className="pv-guidelines-grid">
              {VISITOR_GUIDELINES.map((rule, idx) => (
                <li key={idx}>
                  <CheckCircle2 size={17} />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Layer 2: Billing, Payments & Insurance */}
      <section id="billing-insurance" className="pv-section pv-section-alt">
        <div className="pv-container">
          <div className="pv-section-header">
            <span className="pv-section-tag">Transparent Care</span>
            <h2>Billing &amp; Insurance Partners</h2>
            <p>
              We partner with SHA and leading medical insurers across Kenya to
              provide seamless cashless outpatient and inpatient services.
            </p>
          </div>

          {error && (
            <div className="pv-alert-box" role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {/* Dynamic Insurance Partners Grid */}
          <div className="pv-subsection">
            <h3 className="pv-sub-heading">Accredited Insurance Schemes</h3>
            {loading ? (
              <p className="pv-loading">Loading accredited insurance partners...</p>
            ) : partners.length === 0 ? (
              <p className="pv-empty">
                Please contact our billing desk to confirm your insurance scheme.
              </p>
            ) : (
              <div className="pv-partners-grid">
                {partners.map((partner) => (
                  <div key={partner.partner_id} className="pv-partner-card">
                    <div className="pv-partner-header">
                      {partner.logo_url ? (
                       <img
                         src={partner.logo_url}
                         alt={`${partner.name} logo`}
                        className="pv-partner-logo"
                        onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        }}
                      />
                     ) : (
                       <ShieldCheck size={22} className="pv-partner-icon" />
                     )}
                      <h4>{partner.name}</h4>
                    </div>
                    <span className="pv-coverage-pill">
                      {partner.coverage_type}
                    </span>
                    {partner.notes && (
                      <p className="pv-partner-notes">{partner.notes}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Payment Options */}
          <div className="pv-subsection">
            <h3 className="pv-sub-heading">Accepted Payment Options</h3>
            <div className="pv-payments-grid">
              {PAYMENT_METHODS.map((method) => {
                const MethodIcon = method.icon;
                return (
                  <div key={method.title} className="pv-payment-card">
                    {method.logo ? (
                    <img
                       src={method.logo}
                       alt={'${method.title} logo'}   
                       className="pv-payment-logo"
                       />
                    ) : (
                    
                    <div className="pv-icon-box">
                      <MethodIcon size={20} />
                    </div>
                    )}
                    <div>
                      <h4>{method.title}</h4>
                      <p>{method.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3-Step Billing Process */}
          <div className="pv-steps-grid">
            {BILLING_STEPS.map((item) => (
              <div key={item.step} className="pv-step-card">
                <span className="pv-step-num">{item.step}</span>
                <h4>{item.title}</h4>
                <p>{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Layer 3: Frequently Asked Questions */}
      <section id="faqs" className="pv-section">
        <div className="pv-container">
          <div className="pv-section-header">
            <span className="pv-section-tag">Quick Answers</span>
            <h2>Frequently Asked Questions</h2>
            <p>
              Common questions from patients and visitors regarding appointments,
              admissions, insurance verification, and medical records.
            </p>
          </div>

          {loading ? (
            <p className="pv-loading">Loading frequently asked questions...</p>
          ) : faqs.length === 0 ? (
            <p className="pv-empty">No FAQs available at the moment.</p>
          ) : (
            <div className="pv-faq-list">
              {faqs.map((faq) => {
                const isOpen = openFaqId === faq.faq_id;
                return (
                  <div
                    key={faq.faq_id}
                    className={`pv-faq-item ${isOpen ? 'is-open' : ''}`}
                  >
                    <button
                      type="button"
                      className="pv-faq-question"
                      onClick={() => toggleFaq(faq.faq_id)}
                      aria-expanded={isOpen}
                    >
                      <div className="pv-faq-q-left">
                        <span className="pv-faq-cat">{faq.category}</span>
                        <span>{faq.question}</span>
                      </div>
                      {isOpen ? (
                        <ChevronUp size={20} className="pv-faq-chevron" />
                      ) : (
                        <ChevronDown size={20} className="pv-faq-chevron" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="pv-faq-answer">
                        <p>{faq.answer}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Bottom Help Banner */}
          <div className="pv-help-banner">
            <div>
              <h3>Still have a question before your visit?</h3>
              <p>
                Our Patient Relations and Reception desk is available 24/7 to
                assist with insurance pre-authorization and directions.
              </p>
            </div>
            <div className="pv-help-actions">
              <Link to="/contact" className="pv-primary-btn">
                <PhoneCall size={16} /> Contact Reception
              </Link>
              <Link to="/contact/concern" className="pv-secondary-btn">
                Report a Concern
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}