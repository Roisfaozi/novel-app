// Email adapter placeholder — will be implemented in Phase 2
export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export interface EmailService {
  send(input: SendEmailInput): Promise<void>;
}

export class ConsoleEmailService implements EmailService {
  async send(input: SendEmailInput): Promise<void> {
    console.log(`📧 [EMAIL] To: ${input.to} | Subject: ${input.subject}`);
  }
}
