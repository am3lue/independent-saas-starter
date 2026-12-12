export { emailSimulation } from './email';
export { realtimeSimulation } from './realtime';
export { paymentsSimulation } from './payments';
export { storageSimulation } from './storage';

// Unified simulation mode flag
export const isSimulationMode = () => {
  return process.env.NODE_ENV !== 'production' && 
         (!process.env.RESEND_API_KEY || process.env.RESEND_API_KEY.startsWith('re_your-'));
};

// Get the appropriate service implementation
export function getEmailService() {
  if (isSimulationMode()) {
    console.log('📧 Using EMAIL SIMULATION');
    return emailSimulation;
  }
  // Return real implementation (would import from @minza/email)
  throw new Error('Real email service not configured. Set RESEND_API_KEY or use simulation mode.');
}

export function getRealtimeService() {
  if (isSimulationMode()) {
    console.log('📡 Using REALTIME SIMULATION');
    return realtimeSimulation;
  }
  // Return real implementation (would import from @minza/realtime)
  throw new Error('Real realtime service not configured. Set PUSHER_* keys or use simulation mode.');
}

export function getPaymentsService() {
  if (isSimulationMode()) {
    console.log('💳 Using PAYMENTS SIMULATION');
    return paymentsSimulation;
  }
  // Return real implementation (would import from @minza/payments)
  throw new Error('Real payments service not configured. Set STRIPE_* keys or use simulation mode.');
}

export function getStorageService() {
  if (isSimulationMode()) {
    console.log('📁 Using STORAGE SIMULATION');
    return storageSimulation;
  }
  // Return real implementation (would import from @minza/storage)
  throw new Error('Real storage service not configured. Set AWS_* keys or use simulation mode.');
}