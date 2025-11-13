export interface Event {
  id: string;
  title: string;
  time: string;
  location: string;
  description?: string;
  date: string;
  today: boolean;
}

import { SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseClient } from './supabaseClient';

class EventService {
  private events: Event[] = [
    {
      id: '1',
      title: 'Campus Tour',
      time: '10:00 AM',
      location: 'Main Entrance • Admissions Office',
      description: 'Guided tour of the campus for new students',
      date: '2024-01-15',
      today: true
    },
    {
      id: '2',
      title: 'Engineering Showcase',
      time: '2:00 PM',
      location: 'Engineering Complex • Atrium',
      description: 'Showcase of student engineering projects',
      date: '2024-01-15',
      today: true
    },
    {
      id: '3',
      title: 'Student Club Fair',
      time: '4:30 PM',
      location: 'Student Center • Main Hall',
      description: 'Annual club fair for student organizations',
      date: '2024-01-15',
      today: true
    }
  ];

  private supabase: SupabaseClient | null = null;

  private getClient(): SupabaseClient | null {
    if (!this.supabase) {
      this.supabase = getSupabaseClient();
    }
    return this.supabase;
  }

  async getAllEvents(): Promise<Event[]> {
    const client = this.getClient();
    if (!client) {
      return [...this.events];
    }

    try {
      const { data, error } = await client
        .from('events')
        .select('id, title, time, location, description, date, today')
        .order('date', { ascending: true });

      if (error || !data) {
        return [...this.events];
      }

      return data as Event[];
    } catch {
      return [...this.events];
    }
  }

  async getTodayEvents(): Promise<Event[]> {
    const client = this.getClient();
    if (!client) {
      return this.events.filter(event => event.today);
    }
    try {
      const todayStr = new Date().toISOString().slice(0, 10);
      const { data, error } = await client
        .from('events')
        .select('id, title, time, location, description, date, today')
        .eq('date', todayStr);
      if (error || !data) {
        return this.events.filter(event => event.today);
      }
      return data as Event[];
    } catch {
      return this.events.filter(event => event.today);
    }
  }

  async addEvent(event: Omit<Event, 'id'>): Promise<Event> {
    const newEvent: Event = {
      ...event,
      id: Date.now().toString()
    };
    const client = this.getClient();
    if (!client) {
      this.events.push(newEvent);
      return newEvent;
    }
    try {
      const { error } = await client.from('events').insert({ ...event });
      if (error) {
        throw new Error(error.message);
      }
    } catch (e) {
      // Do not mutate local cache when Supabase client exists; surface the error to caller
      throw e;
    }
    return newEvent;
  }

  async removeEvent(id: string): Promise<boolean> {
    console.log('removeEvent called with id:', id);
    const index = this.events.findIndex(event => event.id === id);
    const client = this.getClient();
    console.log('Supabase client available:', !!client);
    
    if (!client) {
      console.log('No Supabase client, removing from local array');
      if (index !== -1) this.events.splice(index, 1);
      return true;
    }
    
    try {
      console.log('Attempting Supabase delete for event id:', id);
      const { error } = await client.from('events').delete().eq('id', id);
      console.log('Supabase delete result - error:', error);
      
      if (error) {
        console.log('Supabase delete error:', error.message);
        throw new Error(error.message);
      }
      
      if (index !== -1) this.events.splice(index, 1);
      console.log('Event deleted successfully from Supabase and local array');
      return true;
    } catch (e) {
      console.log('removeEvent error:', e);
      throw e;
    }
  }

  async updateEvent(id: string, updates: Partial<Event>): Promise<Event | null> {
    const index = this.events.findIndex(event => event.id === id);
    const client = this.getClient();
    if (!client) {
      if (index !== -1) {
        this.events[index] = { ...this.events[index], ...updates };
        return this.events[index];
      }
      return null;
    }
    try {
      const { error } = await client.from('events').update(updates).eq('id', id);
      if (error) throw new Error(error.message);
      if (index !== -1) {
        this.events[index] = { ...this.events[index], ...updates };
        return this.events[index];
      }
      return null;
    } catch (e) {
      throw e;
    }
  }

  async getEventById(id: string): Promise<Event | null> {
    const client = this.getClient();
    if (!client) {
      return this.events.find(event => event.id === id) || null;
    }
    try {
      const { data, error } = await client
        .from('events')
        .select('id, title, time, location, description, date, today')
        .eq('id', id)
        .single();
      if (error || !data) {
        return this.events.find(event => event.id === id) || null;
      }
      return data as Event;
    } catch {
      return this.events.find(event => event.id === id) || null;
    }
  }
}

export const eventService = new EventService();
