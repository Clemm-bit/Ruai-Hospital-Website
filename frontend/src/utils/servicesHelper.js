export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/auth';

export function toServiceSlug(name = '') {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const SUPPORT_KEYWORDS = ['laboratory', 'lab', 'pharmacy', 'radiology', 'imaging', 'diagnostic'];

export function isSupportService(service) {
  const haystack = `${service.department_name || ''} ${service.service_name || ''}`.toLowerCase();
  return SUPPORT_KEYWORDS.some((kw) => haystack.includes(kw));
}

export function partitionServices(servicesList) {
  const clinical = [];
  const support = [];

  servicesList.forEach((svc) => {
    const item = {
      ...svc,
      slug: toServiceSlug(svc.service_name),
    };
    if (isSupportService(item)) {
      support.push(item);
    } else {
      clinical.push(item);
    }
  });

  return { clinical, support };
}

export const DEFAULT_CLINICAL_SERVICES = [
  {
    service_id: 'default-emergency',
    service_name: 'Emergency',
    slug: 'emergency',
    department_name: 'Emergency & Casualty',
    description:
      '24/7 rapid-response emergency care, trauma stabilization, and acute medical interventions staffed by dedicated emergency clinicians.',
  },
  {
    service_id: 'default-inpatient',
    service_name: 'Inpatient',
    slug: 'inpatient',
    department_name: 'Inpatient Care',
    description:
      'Comfortable, well-monitored general and private wards backed by round-the-clock nursing and specialist physician rounds.',
  },
  {
    service_id: 'default-outpatient',
    service_name: 'Outpatient',
    slug: 'outpatient',
    department_name: 'Outpatient Department',
    description:
      'Prompt general consultations, specialist clinics, minor procedures, and follow-up reviews without overnight admission.',
  },
  {
    service_id: 'default-maternity',
    service_name: 'Maternity',
    slug: 'maternity',
    department_name: 'Maternity & Reproductive Health',
    description:
      'Comprehensive antenatal clinics, modern delivery suites, and supportive postnatal care for mothers and newborns.',
  },
  {
    service_id: 'default-paediatrics',
    service_name: 'Paediatrics',
    slug: 'paediatrics',
    department_name: 'Paediatrics & Child Health',
    description:
      'Gentle, specialized medical care, childhood immunizations, and growth monitoring tailored for infants, children, and adolescents.',
  },
];

export const DEFAULT_SUPPORT_SERVICES = [
  {
    service_id: 'default-laboratory',
    service_name: 'Laboratory',
    slug: 'laboratory',
    department_name: 'Diagnostic Laboratory',
    description:
      'Accredited clinical pathology, hematology, microbiology, and biochemistry testing delivering accurate, timely diagnostic results.',
  },
  {
    service_id: 'default-pharmacy',
    service_name: 'Pharmacy',
    slug: 'pharmacy',
    department_name: 'Hospital Pharmacy',
    description:
      '24-hour fully stocked inpatient and outpatient pharmacy dispensing quality-assured medications with professional pharmacist counseling.',
  },
];