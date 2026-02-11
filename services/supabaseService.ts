import { supabase } from '../lib/supabase';
import { User, Activity } from '../types';
import { getTodayDateString } from '../utils';

export const supabaseService = {
  // Profile operations
  async getProfile(userId: string) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    
    if (error) throw error;
    return data;
  },

  async getAllProfiles() {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: true });
    
    if (error) throw error;
    return data;
  },

  async updateProfile(userId: string, updates: Partial<User>) {
    const { data, error } = await supabase
      .from('profiles')
      .update({
        name: updates.name,
        handle: updates.handle,
        avatar: updates.avatar,
        session_state: updates.sessionState,
        session_start_time: updates.sessionStartTime,
        witnesses: updates.witnesses,
      })
      .eq('id', userId)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Log operations
  async createLog(userId: string, date: string, success: boolean, duration: number, aiSummary?: string) {
    const { data, error } = await supabase
      .from('logs')
      .insert({
        user_id: userId,
        date,
        success,
        duration_seconds: duration,
        ai_summary: aiSummary,
      })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async getUserLogs(userId: string) {
    const { data, error } = await supabase
      .from('logs')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false });
    
    if (error) throw error;
    
    // Convert to the format the app expects
    const logsMap: Record<string, boolean> = {};
    data.forEach(log => {
      logsMap[log.date] = log.success;
    });
    return logsMap;
  },

  // Activity operations
  async createActivity(activity: Omit<Activity, 'id'>) {
    const { data, error } = await supabase
      .from('activities')
      .insert({
        user_id: activity.userId,
        user_name: activity.userName,
        user_handle: activity.userHandle,
        user_avatar: activity.userAvatar,
        type: activity.type,
        title: activity.title,
        date: activity.date,
        time_str: activity.timeStr,
        timestamp: activity.timestamp,
        witness_count: activity.witnessCount,
        data: activity.data || null,
      })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async getAllActivities() {
    const { data, error } = await supabase
      .from('activities')
      .select('*')
      .order('timestamp', { ascending: false })
      .limit(100);
    
    if (error) throw error;
    
    // Convert to app format
    return data.map(act => ({
      id: act.id,
      userId: act.user_id,
      userName: act.user_name,
      userHandle: act.user_handle,
      userAvatar: act.user_avatar,
      type: act.type as 'START' | 'SUCCESS',
      title: act.title,
      date: act.date,
      timeStr: act.time_str,
      timestamp: act.timestamp,
      witnessCount: act.witness_count,
      data: act.data,
    }));
  },

  async incrementWitness(activityId: string, userId: string) {
    // Update activity witness count
    const { error: actError } = await supabase.rpc('increment_witness', {
      activity_id: activityId
    });
    
    if (actError) throw actError;

    // Update user witness count
    const { error: userError } = await supabase.rpc('increment_user_witness', {
      p_user_id: userId
    });
    
    if (userError) throw userError;
  },

  // Real-time subscriptions
  subscribeToActivities(callback: (activity: Activity) => void) {
    return supabase
      .channel('activities_channel')
      .on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'activities' },
        (payload) => {
          const newActivity = payload.new;
          callback({
            id: newActivity.id,
            userId: newActivity.user_id,
            userName: newActivity.user_name,
            userHandle: newActivity.user_handle,
            userAvatar: newActivity.user_avatar,
            type: newActivity.type,
            title: newActivity.title,
            date: newActivity.date,
            timeStr: newActivity.time_str,
            timestamp: newActivity.timestamp,
            witnessCount: newActivity.witness_count,
            data: newActivity.data,
          });
        }
      )
      .subscribe();
  },

  subscribeToProfiles(callback: (profile: any) => void) {
    return supabase
      .channel('profiles_channel')
      .on('postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'profiles' },
        (payload) => {
          callback(payload.new);
        }
      )
      .subscribe();
  }
};
