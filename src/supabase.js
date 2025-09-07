import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://sfdzwkqgvlplmxvmbkeq.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNmZHp3a3FndmxwbG14dm1ia2VxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTcwNzI5NDEsImV4cCI6MjA3MjY0ODk0MX0.F5jb2rfCT9wwTBuqcDjvJ7Jlo9fQe8Vt83Ibmv06eYk';

export const supabase = createClient(supabaseUrl, supabaseKey);
export default supabase