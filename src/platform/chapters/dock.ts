import { Hash, Inbox, Mail, Phone, Send } from 'lucide-react';

/** Dock order matches the order of the windows in WorkflowsChapter. */
export const DOCK = [
  { id: 'chat', label: 'Chat', tint: 'bg-[#3a3068]', Icon: Hash },
  { id: 'outlook', label: 'Outlook', tint: 'bg-[#0f6cbd]', Icon: Mail },
  { id: 'whatsapp', label: 'WhatsApp', tint: 'bg-[#1f9e5a]', Icon: Send },
  { id: 'phone', label: 'Phone', tint: 'bg-[#0f1116]', Icon: Phone },
  { id: 'email', label: 'Email', tint: 'bg-[#d93025]', Icon: Inbox },
] as const;
