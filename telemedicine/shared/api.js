import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'

const supabaseUrl = 'https://kxcziqwgorqlkfnenylb.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4Y3ppcXdnb3JxbGtmbmVueWxiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQzNjQwOTUsImV4cCI6MjA4OTk0MDA5NX0.gle1id6EvP9vIHrjrrvRqhWxBgFdh64Q-cNLUGtCa9w'

export const supabase = createClient(supabaseUrl, supabaseKey)

// ======================================
// SUPABASE DATABASE INTEGRATION
// ======================================

export const saveData = async (key, data) => {
  const { data: result, error } = await supabase.from(key).insert(data).select();
  if (error) {
      console.error("Save Error:", error);
      return null;
  }
  // If an array was inserted, return all; if single, return first
  if (Array.isArray(data)) return result || [];
  return result ? result[0] : null;
};

export const getData = async (key) => {
    // some tables might need ordering, but generic select is fine
  const { data, error } = await supabase.from(key).select('*');
  if (error) {
      console.error("Get Error:", error);
      return [];
  }
  return data || [];
};

export const updateData = async (key, id, newData) => {
    const { error } = await supabase.from(key).update(newData).eq('id', id);
    if (error) {
        console.error("Update Error:", error);
        return false;
    }
    return true;
};

export const deleteData = async (key, id) => {
    const { error } = await supabase.from(key).delete().eq('id', id);
    if (error) {
        console.error("Delete Error:", error);
        return false;
    }
    return true;
};
