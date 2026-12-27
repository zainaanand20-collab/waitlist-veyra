/**
 * Exact email copy templates from PDF p.6 ("Emails").
 */

export function buildCodeEmail(code: string) {
  return {
    subject: "Your VEYRA code",
    body: `Your code is ${code}. It expires in 10 minutes.`,
  };
}

export function buildWelcomeEmail(name: string, privateLink: string) {
  return {
    subject: "Your founding card is ready",
    body: `Hi ${name}, you’re on the VEYRA waitlist. View your card: ${privateLink}`,
  };
}

export function buildDeletedEmail() {
  return {
    subject: "Your details are deleted",
    body: "We removed your details from the VEYRA waitlist.",
  };
}

export function buildSignInLinkEmail(privateLink: string) {
  return {
    subject: "Access your VEYRA founding card",
    body: `Use this private demo link to view your founding card: ${privateLink}`,
  };
}
