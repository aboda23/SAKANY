import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { supabase } from '../../lib/supabase';
import { profileUpdateSchema } from '../../lib/validators';
import { translateAuthOrDbError } from '../../lib/formatters';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';

export const OwnerProfilePage: React.FC = () => {
  const { profile, refreshProfile } = useAuth();
  const toast = useToast();

  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [gender, setGender] = useState<'male' | 'female'>(profile?.gender || 'male');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    const parsed = profileUpdateSchema.safeParse({ full_name: fullName, phone, gender });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || 'بيانات غير صالحة');
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: parsed.data.full_name,
          phone: parsed.data.phone,
          gender: parsed.data.gender,
        })
        .eq('id', profile.id);
      if (error) throw error;
      await refreshProfile();
      toast.success('تم تحديث بيانات الحساب بنجاح');
    } catch (err) {
      toast.error('تعذّر الحفظ', translateAuthOrDbError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy">الملف الشخصي</h1>
          <p className="mt-1 text-sm text-softgray-text">بيانات حسابك كمالك / وسيط عقاري.</p>
        </div>
        {profile?.user_code && (
          <Badge tone="navy" className="font-latin px-3 py-1">
            {profile.user_code}
          </Badge>
        )}
      </div>

      <form onSubmit={handleSubmit} className="card-surface space-y-4 p-6">
        <Input
          label="الاسم الكامل"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />
        <Input
          label="رقم الموبايل (خاص — لا يظهر للطلاب)"
          dir="ltr"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
        />
        <Select
          label="النوع"
          value={gender}
          onChange={(e) => setGender(e.target.value as 'male' | 'female')}
        >
          <option value="male">ذكر</option>
          <option value="female">أنثى</option>
        </Select>
        <Input label="البريد الإلكتروني" value={profile?.email || ''} disabled />

        <Button
          type="submit"
          variant="navy"
          loading={saving}
          leftIcon={<Save className="h-4 w-4" />}
        >
          حفظ التغييرات
        </Button>
      </form>
    </div>
  );
};
