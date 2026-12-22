export const CONTACT_COPY = {
  eyebrow: 'Contact',
  heading: 'Request a private AI assessment.',
  intro:
    'Tell us where AI is stuck in your organisation. A short, focused conversation with our engineers gives you a clear view of your data readiness, your options and your risks.',
  interests: ['Private AI', 'Data engineering', 'AI safety', 'Not sure yet'],
  next: [
    { title: 'We reply within one working day', body: 'A real person from our team reads every message.' },
    { title: 'A conversation with our engineers', body: 'The people you meet are the people who would build your system.' },
    { title: 'Your assessment', body: 'Data readiness, options and risks, written down and yours to keep.' },
  ],
  consent: 'I agree that Vancel may use these details to respond to my enquiry.',
  success: {
    heading: 'Message sent',
    // {email} is replaced with the address the visitor entered.
    body: 'It is in our secure mailbox. We will reply to {email} within one working day.',
    again: 'Write another',
  },
  toast: { title: 'Vancel received your message', body: 'Expect a reply within one working day.' },
  error: 'Something went wrong sending your message. Please try again in a moment.',
} as const;
