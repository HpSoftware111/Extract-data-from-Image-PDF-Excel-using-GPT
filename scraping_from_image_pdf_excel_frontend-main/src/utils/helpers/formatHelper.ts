
export const getMyTimezone = () => {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;   
};