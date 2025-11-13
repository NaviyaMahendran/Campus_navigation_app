import { SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseClient } from './supabaseClient';

export interface Location {
  id: string;
  title: string;
  subtitle: string;
  description?: string;
}

class LocationService {
  private locations: Location[] = [];
  private supabase: SupabaseClient | null = null;

  private getClient(): SupabaseClient | null {
    if (!this.supabase) this.supabase = getSupabaseClient();
    return this.supabase;
  }

  async getAllLocations(): Promise<Location[]> {
    const client = this.getClient();
    if (!client) return [...this.locations];
    try {
      const { data, error } = await client
        .from('locations')
        .select('id, title, subtitle, description')
        .order('created_at', { ascending: false });
      if (error || !data) return [...this.locations];
      this.locations = data.map((row: any) => ({
        id: String(row.id),
        title: row.title,
        subtitle: row.subtitle,
        description: row.description ?? undefined,
      }));
      return [...this.locations];
    } catch {
      return [...this.locations];
    }
  }

  async addLocation(location: Omit<Location, 'id'>): Promise<Location> {
    const client = this.getClient();
    const local: Location = { ...location, id: Date.now().toString() };
    if (!client) {
      this.locations.unshift(local);
      return local;
    }
    try {
      const { data, error } = await client
        .from('locations')
        .insert({ title: location.title, subtitle: location.subtitle, description: location.description })
        .select('id, title, subtitle, description')
        .single();
      if (error || !data) {
        throw new Error(error?.message || 'Failed to insert location');
      }
      const saved: Location = {
        id: String(data.id),
        title: data.title,
        subtitle: data.subtitle,
        description: data.description ?? undefined,
      };
      this.locations.unshift(saved);
      return saved;
    } catch (e) {
      // Do not mutate local cache when Supabase client exists; surface the error to caller
      throw e;
    }
  }

  async removeLocation(id: string): Promise<boolean> {
    const client = this.getClient();
    if (!client) {
      this.locations = this.locations.filter(l => l.id !== id);
      return true;
    }
    try {
      const { error } = await client.from('locations').delete().eq('id', id);
      if (error) throw new Error(error.message);
      this.locations = this.locations.filter(l => l.id !== id);
      return true;
    } catch (e) {
      throw e;
    }
  }

  async updateLocation(id: string, updates: Partial<Location>): Promise<Location | null> {
    const client = this.getClient();
    const index = this.locations.findIndex(l => l.id === id);
    if (!client) {
      if (index === -1) return null;
      this.locations[index] = { ...this.locations[index], ...updates };
      return this.locations[index];
    }
    try {
      const payload: any = {};
      if (updates.title !== undefined) payload.title = updates.title;
      if (updates.subtitle !== undefined) payload.subtitle = updates.subtitle;
      if (updates.description !== undefined) payload.description = updates.description;
      const { error } = await client.from('locations').update(payload).eq('id', id);
      if (error) throw new Error(error.message);
      if (index === -1) return null;
      this.locations[index] = { ...this.locations[index], ...updates };
      return this.locations[index];
    } catch (e) {
      throw e;
    }
  }

  async getLocationById(id: string): Promise<Location | null> {
    const client = this.getClient();
    if (!client) return this.locations.find(l => l.id === id) || null;
    try {
      const { data, error } = await client
        .from('locations')
        .select('id, title, subtitle, description')
        .eq('id', id)
        .single();
      if (error || !data) return this.locations.find(l => l.id === id) || null;
      return {
        id: String(data.id),
        title: data.title,
        subtitle: data.subtitle,
        description: data.description ?? undefined,
      } as Location;
    } catch {
      return this.locations.find(l => l.id === id) || null;
    }
  }
}

export const locationService = new LocationService();
