/** Login / JWT role from the backend. */
export const ROLE_EMPLOYEE = 'EMPLOYEE'
export const ROLE_IT_SUPPORT = 'IT_SUPPORT'

export function isItSupportRole(role) {
  return String(role ?? '').trim().toUpperCase() === ROLE_IT_SUPPORT
}
