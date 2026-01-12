import { Access } from 'payload'

export const isAdmin: Access = ({ req: { user } }) => {
  return Boolean(user?.role === 'admin')
}

export const isCaregiver: Access = ({ req: { user } }) => {
  return Boolean(user?.role === 'admin' || user?.role === 'caregiver')
}

export const isKitchen: Access = ({ req: { user } }) => {
  return Boolean(user?.role === 'admin' || user?.role === 'kitchen')
}

export const isAuthenticated: Access = ({ req: { user } }) => {
  return Boolean(user)
}
