import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { sanitizeWhatsAppNumber, translateAuthOrDbError } from '../../lib/formatters';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

export const AdminSettingsPage: React.FC = () => {
  const { profile } = useAuth();
  const toast = useToast();

  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [supportPhone, setSupportPhone] = useState('');
  const [supportEmail, setSupportEmail] = useState('');
  const [officeAddress, setOfficeAddress] = useState('');
  const [workingHours, setWorkingHours] = useState('');
  const [commissionRate, setCommissionRate] = useState('10');
  const [facebookUrl, setFacebookUrl] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase
      .from('platform_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setWhatsappNumber(data.whatsapp_number || '');
          setSupportPhone(data.support_phone || '');
          setSupportEmail(data.support_email || '');
          setOfficeAddress(data.office_address || '');
          setWorkingHours(data.working_hours || '');
          setCommissionRate(String(data.default_commission_rate ?? 10));
          setFacebookUrl(data.facebook_url || '');
          setInstagramUrl(data.instagram_url || '');
          setLinkedinUrl(data.linkedin_url || '');
        }
        setLoading(false);
      });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const cleanWa = sanitizeWhatsAppNumber(whatsappNumber);
      const { error } = await supabase
        .from('platform_settings')
        .update({
          whatsapp_number: cleanWa,
          support_phone: supportPhone.trim() || null,
          support_email: supportEmail.trim() || null,
          office_address: officeAddress.trim() || null,
          working_hours: workingHours.trim() || null,
          default_commission_rate: Math.max(0, Math.min(100, Number(commissionRate) || 0)),
          facebook_url: facebookUrl.trim() || null,
          instagram_url: instagramUrl.trim() || null,
          linkedin_url: linkedinUrl.trim() || null,
          updated_by: profile?.id,
        })
        .eq('id', 1);
      if (error) throw error;

      await supabase.rpc('log_admin_action', {
        p_action: 'settings_updated',
        p_entity_type: 'platform_settings',
        p_details: { whatsapp_number: cleanWa, default_commission_rate: Number(commissionRate) },
      });

      setWhatsappNumber(cleanWa);
      toast.success('تم حفظ إعدادات المنصة بنجاح');
    } catch (err) {
      toast.error('تعذّر الحفظ', translateAuthOrDbError(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="card-surface p-10 text-center text-sm text-softgray-text">
        جارٍ تحميل الإعدادات...
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-navy">إعدادات المنصة</h1>
        <p className="mt-1 text-sm text-softgray-text">
          رقم الواتساب الرسمي، بيانات التواصل، ونسبة العمولة الافتراضية.
        </p>
      </div>

      <form onSubmit={handleSave} className="card-surface space-y-5 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="رقم واتساب الإدارة الرسمي"
            dir="ltr"
            placeholder="201000000000"
            hint="بصيغة دولية بدون + (مثال: 201012345678)"
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
            required
          />
          <Input
            label="نسبة العمولة الافتراضية (%)"
            type="number"
            min={0}
            max={100}
            step={0.5}
            value={commissionRate}
            onChange={(e) => setCommissionRate(e.target.value)}
          />
          <Input
            label="رقم الدعم الهاتفي"
            dir="ltr"
            value={supportPhone}
            onChange={(e) => setSupportPhone(e.target.value)}
          />
          <Input
            label="البريد الإلكتروني الرسمي"
            type="email"
            dir="ltr"
            value={supportEmail}
            onChange={(e) => setSupportEmail(e.target.value)}
          />
          <Input
            label="عنوان المكتب"
            value={officeAddress}
            onChange={(e) => setOfficeAddress(e.target.value)}
          />
          <Input
            label="ساعات العمل"
            value={workingHours}
            onChange={(e) => setWorkingHours(e.target.value)}
          />
        </div>

        <div className="border-t border-softgray-border pt-4 space-y-4">
          <h2 className="font-display text-sm font-bold text-navy">روابط التواصل الاجتماعي</h2>
          <Input
            label="Facebook URL"
            dir="ltr"
            placeholder="https://facebook.com/..."
            value={facebookUrl}
            onChange={(e) => setFacebookUrl(e.target.value)}
          />
          <Input
            label="Instagram URL"
            dir="ltr"
            placeholder="https://instagram.com/..."
            value={instagramUrl}
            onChange={(e) => setInstagramUrl(e.target.value)}
          />
          <Input
            label="LinkedIn URL"
            dir="ltr"
            placeholder="https://linkedin.com/..."
            value={linkedinUrl}
            onChange={(e) => setLinkedinUrl(e.target.value)}
          />
        </div>

        <Button
          type="submit"
          variant="navy"
          loading={saving}
          leftIcon={<Save className="h-4 w-4" />}
        >
          حفظ الإعدادات
        </Button>
      </form>
    </div>
  );
};
