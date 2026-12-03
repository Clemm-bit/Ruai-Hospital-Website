
import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  apiGet,
  partitionServices,
  DEFAULT_CLINICAL_SERVICES,
  DEFAULT_SUPPORT_SERVICES,
} from '../utils/servicesHelper';
import './ServicesPage.css';

export default function ServicesPage({ mode = 'all' }) {
  const [clinicalServices, setClinicalServices] = useState(
    DEFAULT_CLINICAL_SERVICES
  );
  const [supportServices, setSupportServices] = useState(
    DEFAULT_SUPPORT_SERVICES
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { hash } = useLocation();

  useEffect(() => {
    let isMounted = true;

    const loadServices = async () => {
      try {
        setLoading(true);
        setError('');

        const data = await apiGet('/services/');

        // Support a normal array or a paginated API response.
        const services = Array.isArray(data)
          ? data
          : Array.isArray(data?.results)
            ? data.results
            : [];

        const { clinical, support } = partitionServices(services);

        if (isMounted) {
          setClinicalServices(clinical);
          setSupportServices(support);
        }
      } catch (err) {
        console.error('Unable to load hospital services:', err);

        if (isMounted) {
          setError(
            'We are currently unable to load our services. Please try again later.'
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadServices();

    return () => {
      isMounted = false;
    };
  }, []);

  // Scroll to the requested section after services finish loading.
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
  }[mode] || {
    title: 'Our Services',
    subtitle:
      'Comprehensive clinical and diagnostic support services designed around patient safety, dignity, and timely recovery.',
  };

  const renderServices = (services, emptyMessage, enquiryText) => {
    if (loading) {
      return <p>Loading services...</p>;
    }

    if (error) {
      return <p role="alert">{error}</p>;
    }

    if (services.length === 0) {
      return <p>{emptyMessage}</p>;
    }

    return (
      <div className="services-cards-grid">
        {services.map((service) => (
          <article
            key={service.service_id}
            id={service.slug || undefined}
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
                <span className="service-dept-badge">
                  {service.department_name}
                </span>
              )}

              <h3>{service.service_name}</h3>

              <p>
                {service.description ||
                  'Quality healthcare services tailored to your needs.'}
              </p>

              <Link to="/contact" className="service-book-link">
                {enquiryText} &rarr;
              </Link>
            </div>
          </article>
        ))}
      </div>
    );
  };

  return (
    <div className="services-page">
      {/* LAYER 1: Intro Header */}
      <section className="services-intro-layer">
        <div className="services-container">
          <h1 className="services-page-title">{pageMeta.title}</h1>

          <p className="services-page-subtitle">
            {pageMeta.subtitle}
          </p>

          <div className="services-filter-tabs">
            <Link
              to="/services"
              className={`services-tab ${mode === 'all' ? 'active' : ''}`}
            >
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

      {/* LAYER 2: Clinical Services */}
      {(mode === 'all' || mode === 'clinical') && (
        <section
          id="clinical-services"
          className="services-section-layer bg-soft"
        >
          <div className="services-container">
            <div className="services-section-header">
              <h2>Clinical Services</h2>
              <p>
                Direct medical, surgical, maternal, and paediatric care
                delivered by experienced clinicians
              </p>
            </div>

            {renderServices(
              clinicalServices,
              'No clinical services are currently available.',
              'Enquire or Book Visit'
            )}
          </div>
        </section>
      )}

      {/* LAYER 3: Support Services */}
      {(mode === 'all' || mode === 'support') && (
        <section
          id="support-services"
          className="services-section-layer bg-white"
        >
          <div className="services-container">
            <div className="services-section-header">
              <h2>Support Services</h2>
              <p>
                Essential diagnostic and pharmaceutical services backing
                every clinical unit
              </p>
            </div>

            {renderServices(
              supportServices,
              'No support services are currently available.',
              'Enquire About Service'
            )}
          </div>
        </section>
      )}
    </div>
  );
}
