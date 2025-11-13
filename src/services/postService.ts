import { SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseClient } from './supabaseClient';

export interface Post {
  id: string;
  title: string;
  description: string;
  lastSeenNear: string;
  createdAt: string;
  createdBy: string;
  user_id: string;
  user_email: string;
}

export const LOCATION_OPTIONS = [
  'MunchBox',
  'Library',
  'East KORE',
  'KORE',
  'M-Gate',
  'Main Gate',
  'Back Gate',
  'OSA'
];

class PostService {
  private posts: Post[] = [
    {
      id: '1',
      title: 'Lost Phone',
      description: 'Lost my iPhone 13 with blue case near the library. Please contact if found.',
      lastSeenNear: 'Library',
      createdAt: '2024-01-15T10:30:00',
      createdBy: 'PanelAdmin',
      user_id: 'admin-user-id',
      user_email: 'admin@campusnav.com',
    },
    {
      id: '2',
      title: 'Found Keys',
      description: 'Found a set of keys with a red keychain near MunchBox. Contact to claim.',
      lastSeenNear: 'MunchBox',
      createdAt: '2024-01-15T09:15:00',
      createdBy: 'PanelAdmin',
      user_id: 'admin-user-id-2',
      user_email: 'admin2@campusnav.com',
    }
  ];

  private supabase: SupabaseClient | null = null;

  private getClient(): SupabaseClient | null {
    if (!this.supabase) {
      this.supabase = getSupabaseClient();
    }
    return this.supabase;
  }

  async getAllPosts(): Promise<Post[]> {
    const client = this.getClient();
    if (!client) {
      return [...this.posts].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    try {
      const { data, error } = await client
        .from('lost_found_items')
        .select('id, title, description, last_seen_near, created_at, created_by, user_id, user_email') // Select new fields
        .order('created_at', { ascending: false });
      if (error || !data) {
        return [...this.posts].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      }
      return data.map((row: any) => ({
        id: String(row.id),
        title: row.title,
        description: row.description,
        lastSeenNear: row.last_seen_near,
        createdAt: row.created_at,
        createdBy: row.created_by ?? 'unknown', // Keep for backward compatibility if needed
        user_id: row.user_id ?? 'unknown',
        user_email: row.user_email ?? 'unknown',
      })) as Post[];
    } catch {
      return [...this.posts].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
  }

  async addPost(post: Omit<Post, 'id' | 'createdAt' | 'createdBy'> & { user_id: string, user_email: string }): Promise<Post> {
    const client = this.getClient();
    if (!client) {
      // Fallback for offline mode or supabase client not initialized
      const newPost: Post = {
        ...post,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        createdBy: post.user_email, // Use user_email for createdBy in mock data
      };
      this.posts.push(newPost);
      return newPost;
    }
    try {
      const { data, error } = await client.from('lost_found_items').insert({
        title: post.title,
        description: post.description,
        last_seen_near: post.lastSeenNear,
        user_id: post.user_id,
        user_email: post.user_email,
        created_by: post.user_email, // Storing email in created_by for display purposes
      }).select().single();
      if (error) {
        throw error;
      }
      // Map the returned data to the Post interface
      return {
        id: data.id,
        title: data.title,
        description: data.description,
        lastSeenNear: data.last_seen_near,
        createdAt: data.created_at,
        createdBy: data.created_by,
        user_id: data.user_id,
        user_email: data.user_email,
      };
    } catch (e: any) {
      console.error('Error adding post:', e.message);
      // Fallback for offline mode or supabase client not initialized
      const newPost: Post = {
        ...post,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        createdBy: post.user_email, // Use user_email for createdBy in mock data
      };
      this.posts.push(newPost);
      return newPost;
    }
  }

  async removePost(id: string): Promise<boolean> {
    const index = this.posts.findIndex(post => post.id === id);
    if (index !== -1) {
      this.posts.splice(index, 1);
    }
    
    const client = this.getClient();
    if (!client) return true;
    
    try {
      const { error } = await client.from('lost_found_items').delete().eq('id', id);
      if (error) {
        console.error('Error deleting post:', error);
        throw new Error(error.message);
      }
      return true;
    } catch (error: any) {
      console.error('Failed to delete post:', error);
      throw new Error(error?.message || 'Failed to delete post');
    }
  }

  async getPostById(id: string): Promise<Post | null> {
    const client = this.getClient();
    if (!client) {
      return this.posts.find(post => post.id === id) || null;
    }
    try {
      const { data, error } = await client
        .from('lost_found_items')
        .select('id, title, description, last_seen_near, created_at, created_by, user_id, user_email')
        .eq('id', id)
        .single();
      if (error || !data) {
        return this.posts.find(post => post.id === id) || null;
      }
      return {
        id: String(data.id),
        title: data.title,
        description: data.description,
        lastSeenNear: data.last_seen_near,
        createdAt: data.created_at,
        createdBy: data.created_by ?? 'unknown',
        user_id: data.user_id ?? 'unknown',
        user_email: data.user_email ?? 'unknown',
      } as Post;
    } catch {
      return this.posts.find(post => post.id === id) || null;
    }
  }
}

export const postService = new PostService();
