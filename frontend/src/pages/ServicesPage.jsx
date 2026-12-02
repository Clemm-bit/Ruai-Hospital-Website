import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  API_BASE_URL,
  partitionServices,
  DEFAULT_CLINICAL_SERVICES,
  DEFAULT_SUPPORT_SERVICES,
} from '../utils/servicesHelper';
import './ServicesPage.css';

export default function ServicesPage({ mode = 'all' }) {
  const [clinicalServices, setClinicalServices] = useState(DEFAULT_CLINICAL_SERVICES);
  const [supportServices, setSupportServices] = useState(DEFAULT_SUPPORT_SERVICES);
  const [loading, setLoading] = useState(true);
  const { hash } = useLocation();

  useEffect(() => {
    fetch(`${API_BASE_URL}/services/`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const { clinical, support } = partitionServices(data);
          if (clinical.length > 0) setClinicalServices(clinical);
          if (support.length > 0) setSupportServices(support);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Re-trigger smooth hash scroll after dynamic services finish rendering
  useEffect(() => {
    if (!loading && hash) {
      const target = document.getElementById(hash.replace('#', ''));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [loading, hash]);

  const pageMeta = {
    all: {
      title: 'Our Services',
      subtitle:
        'Comprehensive clinical and diagnostic support services designed around patient safety, dignity, and timely recovery.',
    },
    clinical: {
      title: 'Clinical Services',
      subtitle:
        '24/7 emergency response, specialized outpatient clinics, maternity care, paediatrics, and monitored inpatient wards.',
    },
    support: {
      title: 'Support Services',
      subtitle:
        'Modern diagnostic laboratory testing and fully stocked pharmacy services supporting accurate, seamless treatment.',
    },
  }[mode];

  return (
    <div className="services-page">
      {/* LAYER 1: White Intro Header Layer (matching About Us History layer) */}
      <section className="services-intro-layer">
        <div className="services-container">
          <h1 className="services-page-title">{pageMeta.title}</h1>
          <p className="services-page-subtitle">{pageMeta.subtitle}</p>

          <div className="services-filter-tabs">
            <Link to="/services" className={`services-tab ${mode === 'all' ? 'active' : ''}`}>
              All Services
            </Link>
            <Link
              to="/services/clinical"
              className={`services-tab ${mode === 'clinical' ? 'active' : ''}`}
            >
              Clinical Services
            </Link>
            <Link
              to="/services/support"
              className={`services-tab ${mode === 'support' ? 'active' : ''}`}
            >
              Support Services
            </Link>
          </div>
        </div>
      </section>

      {/* LAYER 2: Clinical Services Layer */}
      {(mode === 'all' || mode === 'clinical') && (
        <section id="clinical-services" className="services-section-layer bg-soft">
          <div className="services-container">
            <div className="services-section-header">
              <h2>Clinical Services</h2>
              <p>Direct medical, surgical, maternal, and paediatric care delivered by experienced clinicians</p>
            </div>

            <div className="services-cards-grid">
              {clinicalServices.map((service) => (
                <article
                  key={service.service_id}
                  id={service.slug}
                  className="service-detail-card"
                >
                  {service.image_url && (
                    <img
                      src={service.image_url}
                      alt={service.service_name}
                      className="service-card-img"
                    />
                  )}
                  <div className="service-card-body">
                    {service.department_name && (
                      <span className="service-dept-badge">{service.department_name}</span>
                    )}
                    <h3>{service.service_name}</h3>
                    <p>{service.description || 'Comprehensive medical care tailored to your needs.'}</p>
                    <Link to="/contact" className="service-book-link">
                      Enquire or Book Visit &rarr;
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* LAYER 3: Support Services Layer */}
      {(mode === 'all' || mode === 'support') && (
        <section id="support-services" className="services-section-layer bg-white">
          <div className="services-container">
            <div className="services-section-header">
              <h2>Support Services</h2>
              <p>Essential diagnostic and pharmaceutical services backing every clinical unit</p>
            </div>

            <div className="services-cards-grid">
              {supportServices.map((service) => (
                <article
                  key={service.service_id}
                  id={service.slug}
                  className="service-detail-card"
                >
                  {service.image_url && (
                    <img
                      src={service.image_url}
                      alt={service.service_name}
                      className="service-card-img"
                    />
                  )}
                  <div className="service-card-body">
                    {service.department_name && (
                      <span className="service-dept-badge">{service.department_name}</span>
                    )}
                    <h3>{service.service_name}</h3>
                    <p>{service.description || 'Reliable hospital diagnostic and clinical support.'}</p>
                    <Link to="/contact" className="service-book-link">
                      Enquire About Service &rarr;
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}