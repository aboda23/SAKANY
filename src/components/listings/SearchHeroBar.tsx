import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import {
  ACCOMMODATION_TYPE_LABELS,
  CITY_LIST,
  EGYPT_CITIES,
  RENTAL_DURATION_LABELS,
} from '../../lib/constants';
import { Button } from '../ui/Button';
import { Select } from '../ui/Select';
import { Input } from '../ui/Input';

export const SearchHeroBar: React.FC = () => {
  const navigate = useNavigate();
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [type, setType] = useState('');
  const [duration, setDuration] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const districts = city ? EGYPT_CITIES[city] || [] : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (city) params.set('city', city);
    if (district) params.set('district', district);
    if (type) params.set('type', type);
    if (duration) params.set('duration', duration);
    if (maxPrice) params.set('max_price', maxPrice);
    navigate(`/explore${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-softgray-border bg-white p-4 shadow-elevated sm:p-5"
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <Select
          label="المدينة"
          value={city}
          onChange={(e) => {
            setCity(e.target.value);
            setDistrict('');
          }}
        >
          <option value="">كل المدن</option>
          {CITY_LIST.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>

        <Select
          label="المنطقة"
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
          disabled={!city}
        >
          <option value="">{city ? 'كل المناطق' : 'اختر المدينة أولًا'}</option>
          {districts.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </Select>

        <Select label="نوع السكن" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">الكل</option>
          <option value="full_apartment">{ACCOMMODATION_TYPE_LABELS.full_apartment}</option>
          <option value="private_room">{ACCOMMODATION_TYPE_LABELS.private_room}</option>
          <option value="shared_room">{ACCOMMODATION_TYPE_LABELS.shared_room}</option>
          <option value="individual_bed">{ACCOMMODATION_TYPE_LABELS.individual_bed}</option>
        </Select>

        <Select label="مدة الإيجار" value={duration} onChange={(e) => setDuration(e.target.value)}>
          <option value="">الكل</option>
          <option value="daily">{RENTAL_DURATION_LABELS.daily}</option>
          <option value="monthly">{RENTAL_DURATION_LABELS.monthly}</option>
          <option value="academic_term">{RENTAL_DURATION_LABELS.academic_term}</option>
        </Select>

        <Input
          label="أقصى سعر (ج.م)"
          type="number"
          min={0}
          step={100}
          placeholder="مثال: 4000"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
        />

        <div className="flex items-end">
          <Button
            type="submit"
            variant="navy"
            fullWidth
            leftIcon={<Search className="h-4 w-4" />}
          >
            ابحث الآن
          </Button>
        </div>
      </div>
    </form>
  );
};
