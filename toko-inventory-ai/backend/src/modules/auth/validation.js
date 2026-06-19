export const loginValidation = (data) => {
  if (!data.email || !data.password) return false;
  return true;
};
