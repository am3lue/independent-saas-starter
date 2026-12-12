import { EmailLog, EmailStatus } from '@minza/shared';

interface QueuedEmail {
  id: string;
  toEmail: string;
  toName?: string;
  fromEmail: string;
  fromName?: string;
  subject: string;
  html: string;
  text: string;
  templateName?: string;
  templateData?: Record<string, unknown>;
  createdAt: Date;
}

const emailQueue: QueuedEmail[] = [];
const emailLogs: EmailLog[] = [];
let logId = 0;

function generateId(): string {
  return `sim_${Date.now()}_${++logId}`;
}

function createEmailLog(email: QueuedEmail, status: EmailStatus, providerMessageId?: string): EmailLog {
  return {
    id: generateId(),
    toEmail: email.toEmail,
    toName: email.toName,
    fromEmail: email.fromEmail,
    fromName: email.fromName,
    subject: email.subject,
    templateName: email.templateName,
    templateData: email.templateData ? JSON.stringify(email.templateData) : undefined,
    status,
    provider: 'simulation',
    providerMessageId,
    sentAt: status !== 'queued' ? new Date() : undefined,
    deliveredAt: status === 'delivered' ? new Date() : undefined,
    createdAt: email.createdAt,
  };
}

export const emailSimulation = {
  async send(params: {
    to: string;
    template: string;
    data: Record<string, unknown>;
    from?: string;
    fromName?: string;
  }): Promise<{ success: boolean; id: string }> {
    const email: QueuedEmail = {
      id: generateId(),
      toEmail: params.to,
      fromEmail: params.from || 'noreply@minza.local',
      fromName: params.fromName || 'MINZA',
      subject: this.getSubject(params.template, params.data),
      html: this.renderTemplate(params.template, params.data),
      text: this.renderTextTemplate(params.template, params.data),
      templateName: params.template,
      templateData: params.data,
      createdAt: new Date(),
    };

    emailQueue.push(email);

    // Simulate async processing
    setTimeout(() => {
      const log = createEmailLog(email, 'sent', `sim_${email.id}`);
      emailLogs.push(log);
      
      // Simulate delivery after a short delay
      setTimeout(() => {
        const deliveredLog = createEmailLog(email, 'delivered', log.providerMessageId);
        emailLogs.push(deliveredLog);
      }, 500);
    }, 100);

    console.log(`📧 [SIM] Email queued: ${email.subject} → ${email.toEmail}`);
    return { success: true, id: email.id };
  },

  getSubject(template: string, data: Record<string, unknown>): string {
    const subjects: Record<string, string> = {
      'welcome': 'Welcome to MINZA!',
      'verify-email': 'Verify your email address',
      'reset-password': 'Reset your password',
      'order-confirmation': `Order Confirmation #${data.orderNumber || 'XXXX'}`,
      'order-shipped': `Your order #${data.orderNumber || 'XXXX'} has shipped`,
      'invoice': `Invoice #${data.invoiceNumber || 'XXXX'} from MINZA`,
      'api-key-created': 'New API Key Created',
      'support-ticket': `Support Ticket #${data.ticketNumber || 'XXXX'} Update`,
    };
    return subjects[template] || `MINZA: ${template}`;
  },

  renderTemplate(template: string, data: Record<string, unknown>): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>${this.getSubject(template, data)}</title>
        </head>
        <body style="font-family: system-ui, sans-serif; line-height: 1.6; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: #1E293B; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
            <h1 style="margin: 0;">MINZA</h1>
          </div>
          <div style="border: 1px solid #E2E8F0; border-top: none; padding: 20px; border-radius: 0 0 8px 8px;">
            <h2>${this.getSubject(template, data)}</h2>
            <pre style="background: #F1F5F9; padding: 16px; border-radius: 6px; overflow-x: auto;">
${JSON.stringify(data, null, 2)}
            </pre>
            <hr style="border: none; border-top: 1px solid #E2E8F0; margin: 20px 0;">
            <p style="color: #64748B; font-size: 14px;">
              This is a simulated email from MINZA development environment.
            </p>
          </div>
        </body>
      </html>
    `;
  },

  renderTextTemplate(template: string, data: Record<string, unknown>): string {
    return `
MINZA - ${this.getSubject(template, data)}

${JSON.stringify(data, null, 2)}

---
This is a simulated email from MINZA development environment.
    `.trim();
  },

  getLogs(): EmailLog[] {
    return [...emailLogs].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  },

  getQueue(): QueuedEmail[] {
    return [...emailQueue];
  },

  clear(): void {
    emailQueue.length = 0;
    emailLogs.length = 0;
  },
};