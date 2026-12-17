import type { ObjectId } from 'mongodb';
import type { Timestamps } from './common.ts';

export interface SupportTicketDoc extends Timestamps {
  _id?: ObjectId;
  ticketId?: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'Open' | 'In-Progress' | 'Resolved';
}
