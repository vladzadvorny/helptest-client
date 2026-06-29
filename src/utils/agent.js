import { uri } from '../constants/config'
import { storage } from '../constants/storage'

export const agent = async (...args) => {
  const [resource, config] = args
  const token = localStorage.getItem(storage.token)
  const notFormData = config?.body && !(config?.body instanceof FormData)

  const response = await fetch(`${uri}${resource}`, {
    headers: {
      ...(notFormData && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    ...config,
    ...(notFormData && {
      body: JSON.stringify(config.body),
    }),
  })

  if (!response.ok && response.status === 401) {
    localStorage.removeItem(storage.token)

    return Promise.reject(response)
  }

  if (!response.ok) {
    return Promise.reject(response)
  }

  return response.json()
}
