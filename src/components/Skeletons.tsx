import React from 'react';

export function CardSkeleton() {
  return <div className="pr-skel" style={{ width: '100%', height: '100%' }} />;
}

export function RowSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div style={{ marginBottom: 6 }}>
      <div style={{ padding: '0 48px' }}>
        <div className="pr-skel" style={{ width: 200, height: 24, borderRadius: 6 }} />
      </div>
      <div style={{ display: 'flex', gap: 15, padding: '24px 48px 30px', overflow: 'hidden' }}>
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} style={{ flex: '0 0 300px', aspectRatio: '16 / 9' }}>
            <CardSkeleton />
          </div>
        ))}
      </div>
    </div>
  );
}

export function HeroSkeleton() {
  return (
    <div style={{ display: 'flex', alignItems: 'stretch', gap: 44, padding: '96px 48px 40px', minHeight: '86vh' }}>
      <div style={{ flex: '0 1 540px', minWidth: 300, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 18 }}>
        <div className="pr-skel" style={{ width: 180, height: 16, borderRadius: 5 }} />
        <div className="pr-skel" style={{ width: '85%', height: 56, borderRadius: 8 }} />
        <div className="pr-skel" style={{ width: '60%', height: 16, borderRadius: 5 }} />
        <div className="pr-skel" style={{ width: '95%', height: 52, borderRadius: 6 }} />
        <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
          <div className="pr-skel" style={{ width: 180, height: 46, borderRadius: 8 }} />
          <div className="pr-skel" style={{ width: 120, height: 46, borderRadius: 8 }} />
        </div>
      </div>
      <div style={{ flex: '1 1 0', minWidth: 0 }}>
        <div className="pr-skel" style={{ width: '100%', height: '100%', minHeight: 360, borderRadius: 16 }} />
      </div>
    </div>
  );
}

export function GridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(278px,1fr))', gap: 16 }}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} style={{ aspectRatio: '16 / 9', width: '100%' }}>
          <CardSkeleton />
        </div>
      ))}
    </div>
  );
}
