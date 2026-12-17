import { ImageResponse } from 'next/og';
import { SITE_DESCRIPTION, SITE_NAME } from '@/lib/site';

export const alt = 'Rural Commonwealth Incentives Calculator share image';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '80px',
          background: 'linear-gradient(135deg, #eff6ff 0%, #e0e7ff 100%)',
          color: '#111827',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', width: '160px', height: '12px', background: '#2563eb', borderRadius: '6px', marginBottom: '40px' }} />
        <div style={{ display: 'flex', fontSize: '76px', fontWeight: 700, lineHeight: 1.15 }}>{SITE_NAME}</div>
        <div style={{ display: 'flex', fontSize: '38px', color: '#374151', marginTop: '32px', lineHeight: 1.3 }}>{SITE_DESCRIPTION}</div>
        <div style={{ display: 'flex', fontSize: '30px', color: '#1d4ed8', marginTop: '48px' }}>www.rdaacalculator.com.au</div>
      </div>
    ),
    { ...size }
  );
}
