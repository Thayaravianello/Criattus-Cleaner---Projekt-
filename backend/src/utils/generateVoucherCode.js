/**
 * Generates an elegant and unique voucher code with structure:
 * GESCHENK-YYYY-XXXXX (e.g., GESCHENK-2026-S6JYP)
 * 
 * @returns {string} voucher code
 */
export function generateVoucherCode() {
  const currentYear = new Date().getFullYear();
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Safe alphanumeric selection (no easily confused O, 0, I, 1)
  let randomPart = '';
  
  for (let i = 0; i < 5; i++) {
    const randomIndex = Math.floor(Math.random() * chars.length);
    randomPart += chars[randomIndex];
  }

  return `GESCHENK-${currentYear}-${randomPart}`;
}
