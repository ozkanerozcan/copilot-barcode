export const usernameToEmail = (username, domain) => {
  return `${username}@${domain}`
}

export const emailToUsername = (email) => {
  if (!email) return ''
  return email.split('@')[0]
}

export const getEmailDomain = () => {
  return import.meta.env.VITE_SUPABASE_EMAIL_DOMAIN || 'barcodetracking.com'
}

export const isValidUsername = (username) => {
  const usernameRegex = /^[a-zA-Z0-9_-]{3,50}$/
  return usernameRegex.test(username)
}
