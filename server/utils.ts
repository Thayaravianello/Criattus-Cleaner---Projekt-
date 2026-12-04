export const sanitizeUser = (user: any) => {
  if (!user) return user;
  const sanitized = { ...user };
  const fieldsToRemove = [
    'password', 
    'token', 
    'resetToken', 
    'reset_token', 
    'reset_token_expiry', 
    'resetTokenExpiry',
    'secret', 
    'apiKey',
    'api_key'
  ];
  
  fieldsToRemove.forEach(field => {
    delete sanitized[field];
  });
  
  return sanitized;
};
