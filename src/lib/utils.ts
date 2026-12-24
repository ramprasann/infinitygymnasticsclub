import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export function downloadICS(title: string, description: string, location: string, dateStr: string, startTime = '16:30', durationMin = 60) {
  const cleanDate = dateStr.replace(/-/g, '');
  const [h, m] = startTime.split(':').map(Number);
  const startH = String(h).padStart(2, '0');
  const startM = String(m).padStart(2, '0');
  const endDate = new Date(2026, 0, 1, h, m + durationMin);
  const endH = String(endDate.getHours()).padStart(2, '0');
  const endM = String(endDate.getMinutes()).padStart(2, '0');

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Infinity Gymnastics Club//Parent App//EN',
    'BEGIN:VEVENT',
    `DTSTART;TZID=America/Denver:${cleanDate}T${startH}${startM}00`,
    `DTEND;TZID=America/Denver:${cleanDate}T${endH}${endM}00`,
    `SUMMARY:${title}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${location}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadSampleReceipt(invoice: {
  id: string;
  title: string;
  amount: number;
  paidAt?: string;
  method?: string;
  gymnastName?: string;
  items: { label: string; amount: number }[];
}) {
  const lines = [
    '========================================',
    '      INFINITY GYMNASTICS CLUB',
    '  1401 Pendale Rd #200, El Paso, TX 79936',
    '  Phone: 915-594-7223 | SMS: 915-330-3343',
    '========================================',
    `SAMPLE RECEIPT (DEMO)`,
    `Receipt #: ${invoice.id}`,
    `Date: ${invoice.paidAt || new Date().toLocaleDateString()}`,
    `Gymnast: ${invoice.gymnastName || 'Family Account'}`,
    `Payment Method: ${invoice.method || 'Visa •••• 4242'}`,
    '----------------------------------------',
    ...invoice.items.map((i) => `${i.label}: ${formatCurrency(i.amount)}`),
    '----------------------------------------',
    `TOTAL PAID: ${formatCurrency(invoice.amount)}`,
    '========================================',
    'Thank you for being part of IGC!',
  ].join('\n');

  const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `IGC-Receipt-${invoice.id}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}
