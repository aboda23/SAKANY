import { useEffect, useState } from 'react';
import { DEFAULT_WHATSAPP_NUMBER, supabase } from '../lib/supabase';
import type { PlatformSettings } from '../types/database';

const FALLBACK_SETTINGS: PlatformSettings = {
  id: 1,
  platform_name_ar: 'سَكَني',
  platform_name_en: 'SAKANY',
  whatsapp_number: DEFAULT_WHATSAPP_NUMBER,
  support_phone: null,
  support_email: 'support@sakany.eg',
  office_address: 'القاهرة، مصر',
  working_hours: 'السبت – الخميس، 10:00 صباحًا – 8:00 مساءً',
  facebook_url: null,
  instagram_url: null,
  linkedin_url: null,
};

export function usePlatformSettings() {
  const [settings, setSettings] = useState<PlatformSettings>(FALLBACK_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const { data } = await supabase
          .from('public_platform_settings')
          .select('*')
          .eq('id', 1)
          .maybeSingle();

        if (mounted && data) {
          setSettings(data as PlatformSettings);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, []);

  return { settings, loading };
}
