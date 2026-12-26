'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Plus, Trash2 } from 'lucide-react';

export interface RepairCenterRow {
  id: string;
  name: string;
  country: string;
  city: string;
  pin_code: string;
  address: string;
  phone: string;
  specialty: string;
  maps_url: string;
  is_active: boolean;
}

export function AdminRepairCentersClient({ centers }: { centers: RepairCenterRow[] }) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [country, setCountry] = useState('India');
  const [city, setCity] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [mapsUrl, setMapsUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const addCenter = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/repair-centers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          country,
          city,
          pin_code: pinCode,
          address,
          phone,
          specialty,
          maps_url: mapsUrl,
          is_active: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', msg: data.error || 'Could not save center.' });
      } else {
        setFeedback({ type: 'ok', msg: 'Repair center added!' });
        setName(''); setCity(''); setPinCode(''); setAddress(''); setPhone(''); setSpecialty(''); setMapsUrl('');
        router.refresh();
      }
    } catch {
      setFeedback({ type: 'err', msg: 'Network error.' });
    } finally {
      setBusy(false);
    }
  };

  const removeCenter = async (id: string) => {
    if (!confirm('Delete this repair center?')) return;
    setFeedback(null);
    const res = await fetch(`/api/admin/repair-centers?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (res.ok) {
      setFeedback({ type: 'ok', msg: 'Deleted.' });
      router.refresh();
    } else {
      setFeedback({ type: 'err', msg: 'Could not delete.' });
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
      <form onSubmit={addCenter} className="rounded-2xl border border-[var(--border)] bg-white p-6 shadow-xs">
        <h2 className="m-0 mb-4 text-lg font-extrabold text-[var(--navy-950)]">Add Repair Center</h2>
        {feedback && (
          <div role="alert" className={`mb-4 rounded-lg border px-3 py-2.5 text-sm ${feedback.type === 'ok' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-red-200 bg-red-50 text-red-700'}`}>
            {feedback.msg}
          </div>
        )}
        <div className="space-y-3">
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Center Name *" className="min-h-[42px] w-full rounded-lg border border-slate-300 px-3 text-sm" />
          <div className="grid grid-cols-2 gap-3">
            <input required value={country} onChange={(e) => setCountry(e.target.value)} placeholder="Country *" className="min-h-[42px] rounded-lg border border-slate-300 px-3 text-sm" />
            <input required value={city} onChange={(e) => setCity(e.target.value)} placeholder="City *" className="min-h-[42px] rounded-lg border border-slate-300 px-3 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input value={pinCode} onChange={(e) => setPinCode(e.target.value)} placeholder="PIN / Postal Code" className="min-h-[42px] rounded-lg border border-slate-300 px-3 text-sm" />
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" className="min-h-[42px] rounded-lg border border-slate-300 px-3 text-sm" />
          </div>
          <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Full Address" className="min-h-[42px] w-full rounded-lg border border-slate-300 px-3 text-sm" />
          <input value={specialty} onChange={(e) => setSpecialty(e.target.value)} placeholder="Specialty (e.g. SSD / GPU / Board-level)" className="min-h-[42px] w-full rounded-lg border border-slate-300 px-3 text-sm" />
          <input value={mapsUrl} onChange={(e) => setMapsUrl(e.target.value)} placeholder="Optional Google Maps URL" className="min-h-[42px] w-full rounded-lg border border-slate-300 px-3 text-sm" />
        </div>
        <button type="submit" disabled={busy} className="btn btn-primary mt-5 w-full">
          {busy ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
          {busy ? 'Saving...' : 'Add Repair Center'}
        </button>
      </form>

      <div className="space-y-3">
        <h2 className="m-0 text-lg font-extrabold text-[var(--navy-950)]">Saved Centers ({centers.length})</h2>
        {centers.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-[var(--muted)]">
            No repair centers saved yet. Add partner centers here to attach them when replying to hardware fault requests inside the chat thread.
          </div>
        ) : (
          centers.map((c) => (
            <div key={c.id} className="flex items-start justify-between gap-3 rounded-xl border border-[var(--border)] bg-white p-4 shadow-xs">
              <div>
                <strong className="text-[var(--navy-950)]">{c.name}</strong>
                <div className="text-xs text-[var(--muted)]">{c.city} {c.pin_code}, {c.country}</div>
                {c.address && <div className="mt-1 text-xs text-[var(--body)]">{c.address}</div>}
                {c.phone && <div className="mt-0.5 font-mono text-xs text-[var(--blue-600)]">{c.phone}</div>}
                {c.specialty && <span className="badge badge-info mt-2">{c.specialty}</span>}
              </div>
              <button
                type="button"
                onClick={() => removeCenter(c.id)}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                aria-label={`Delete ${c.name}`}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

