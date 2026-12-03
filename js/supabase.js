import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://rpauolfftznicrhvfzss.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_9joY3JaHFHMafhpmLQmqWQ_EJlifY61";

export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);
