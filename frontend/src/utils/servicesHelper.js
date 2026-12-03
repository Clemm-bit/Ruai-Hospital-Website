
// Shared API configuration
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || '/api/auth'

// Retrieve the saved authentication token
export const getAccessToken = () => {
  return (
    localStorage.getItem('rfh_access_token') ||
    sessionStorage.getItem('rfh_access_token')
  )
}

// Shared API request function
export const apiRequest = async (endpoint, options = {}) => {
  const token = getAccessToken()

  const headers = {
    ...(options.body instanceof FormData
      ? {}
      : { 'Content-Type': 'application/json' }),
    ...options.headers,
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  })

  if (response.status === 204) {
    return null
  }

  const contentType = response.headers.get('content-type')
  const data = contentType?.includes('application/json')
    ? await response.json()
    : await response.text()

  if (response.status === 401) {
    localStorage.removeItem('rfh_access_token')
    sessionStorage.removeItem('rfh_access_token')
    window.location.href = '/admin/login'
    throw new Error('Your session has expired. Please sign in again.')
  }

  if (!response.ok) {
    const message =
      typeof data === 'object' && data !== null
        ? data.detail ||
          data.message ||
          Object.values(data).flat().join(' ')
        : data

    throw new Error(message || `Request failed (${response.status})`)
  }

  return data
}

// Convenient API methods
export const apiGet = (endpoint) =>
  apiRequest(endpoint)

export const apiPost = (endpoint, body) =>
  apiRequest(endpoint, {
    method: 'POST',
    body: body instanceof FormData ? body : JSON.stringify(body),
  })

export const apiPut = (endpoint, body) =>
  apiRequest(endpoint, {
    method: 'PUT',
    body: body instanceof FormData ? body : JSON.stringify(body),
  })

export const apiPatch = (endpoint, body) =>
  apiRequest(endpoint, {
    method: 'PATCH',
    body: body instanceof FormData ? body : JSON.stringify(body),
  })

export const apiDelete = (endpoint) =>
  apiRequest(endpoint, {
    method: 'DELETE',
  })

// Default public services
export const DEFAULT_CLINICAL_SERVICES = []
export const DEFAULT_SUPPORT_SERVICES = []


// Separate services into clinical and support categories
export const partitionServices = (services) => {
  const clinical = []
  const support = []

  const clinicalKeywords = [
    'emergency',
    'inpatient',
    'outpatient',
    'maternity',
    'paediatric',
    'pediatric',
    'surgical',
    'surgery',
    'dental',
    'dentistry',
    'medical',
    'consultation',
    'antenatal',
    'postnatal',
    'child health',
    'family planning',
    'vaccination',
    'immunisation',
    'immunization',
    'minor surgery',
  ]

  const supportKeywords = [
    'laboratory',
    'lab services',
    'pharmacy',
    'diagnostic',
    'imaging',
    'radiology',
    'ultrasound',
    'x-ray',
    'xray',
  ]

  services.forEach((service) => {
    const department = (
      service.department_name ||
      service.category ||
      ''
    ).toLowerCase()

    const serviceName = (
      service.service_name || ''
    ).toLowerCase()

    const isClinicalByName = clinicalKeywords.some(
      (keyword) => serviceName.includes(keyword)
    )

    const isSupportByName = supportKeywords.some(
      (keyword) => serviceName.includes(keyword)
    )

    const isSupportDepartment =
      department.includes('support') ||
      department.includes('laboratory') ||
      department.includes('pharmacy') ||
      department.includes('diagnostic')

    if (
      isSupportByName ||
      (isSupportDepartment && !isClinicalByName)
    ) {
      support.push(service)
    } else {
      // Clinical services are the default category.
      clinical.push(service)
    }
  })

  return { clinical, support }
}
