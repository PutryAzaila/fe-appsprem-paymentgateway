import type { JSX } from 'solid-js';

interface SkeletonProps {
  class?: string;
  width?: string;
  height?: string;
  rounded?: string;
  style?: JSX.CSSProperties | string;
}

export function Skeleton(props: SkeletonProps) {
  return (
    <div
      class={`skeleton-shimmer ${props.rounded || 'rounded-lg'} ${props.class || ''}`}
      style={typeof props.style === 'string'
        ? `${props.width ? `width:${props.width};` : ''}${props.height ? `height:${props.height};` : ''}${props.style}`
        : { width: props.width, height: props.height, ...(props.style as JSX.CSSProperties || {}) }
      }
    />
  );
}

export function SkeletonCircle(props: { size?: string; class?: string }) {
  const s = props.size || '40px';
  return <Skeleton width={s} height={s} rounded="rounded-full" class={`flex-shrink-0 ${props.class || ''}`} />;
}

export function SkeletonText(props: { lines?: number; class?: string; widths?: string[] }) {
  const count = props.lines || 3;
  const defaults = ['100%', '85%', '70%', '90%', '60%'];
  return (
    <div class={`space-y-2.5 ${props.class || ''}`}>
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton
          height="12px"
          width={props.widths?.[i] || defaults[i % defaults.length]}
        />
      ))}
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div class="card p-6 space-y-4">
      <div class="flex items-start justify-between">
        <Skeleton width="48px" height="48px" rounded="rounded-xl" />
        <Skeleton width="64px" height="24px" rounded="rounded-full" />
      </div>
      <div class="space-y-2">
        <Skeleton height="18px" width="65%" />
        <Skeleton height="14px" width="100%" />
        <Skeleton height="14px" width="80%" />
      </div>
      <div class="space-y-1.5">
        <Skeleton height="28px" width="45%" />
        <Skeleton height="12px" width="30%" />
      </div>
      <div class="space-y-1.5">
        <Skeleton height="12px" width="60%" />
        <Skeleton height="12px" width="50%" />
        <Skeleton height="12px" width="55%" />
      </div>
      <Skeleton height="40px" rounded="rounded-xl" />
    </div>
  );
}

export function TestimonialCardSkeleton() {
  return (
    <div class="card p-6 space-y-4">
      <div class="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map(() => (
          <Skeleton width="14px" height="14px" rounded="rounded-sm" />
        ))}
      </div>
      <SkeletonText lines={3} widths={['100%', '90%', '60%']} />
      <div class="flex items-center gap-3 pt-1">
        <SkeletonCircle size="36px" />
        <div class="space-y-1.5">
          <Skeleton height="14px" width="90px" />
          <Skeleton height="11px" width="65px" />
        </div>
      </div>
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div class="card p-5 space-y-3">
      <div class="flex items-center justify-between">
        <Skeleton width="40px" height="40px" rounded="rounded-xl" />
        <Skeleton width="48px" height="20px" rounded="rounded-full" />
      </div>
      <Skeleton height="28px" width="70%" />
      <Skeleton height="14px" width="50%" />
    </div>
  );
}

export function SummaryCardSkeleton() {
  return (
    <div class="card p-5 space-y-4">
      <div class="flex items-center gap-2">
        <Skeleton width="18px" height="18px" rounded="rounded" />
        <Skeleton height="16px" width="100px" />
      </div>
      <div class="grid grid-cols-2 gap-4">
        <div class="p-4 rounded-xl skeleton-shimmer" style="height: 76px;" />
        <div class="p-4 rounded-xl skeleton-shimmer" style="height: 76px;" />
      </div>
    </div>
  );
}
export function TableSkeleton(props: { rows?: number; cols?: number; class?: string }) {
  const rows = props.rows || 5;
  const cols = props.cols || 6;
  return (
    <div class={`p-4 space-y-4 ${props.class || ''}`}>
      {/* Header */}
      <div class="flex gap-4 pb-3 border-b border-surface-100 dark:border-surface-800">
        {Array.from({ length: cols }).map((_, i) => (
          <Skeleton
            height="12px"
            width={i === 0 ? '80px' : i === cols - 1 ? '50px' : '100px'}
            class="flex-1"
          />
        ))}
      </div>
      {/* Rows */}
      {Array.from({ length: rows }).map(() => (
        <div class="flex items-center gap-4">
          {Array.from({ length: cols }).map((_, i) => (
            <Skeleton
              height="16px"
              class="flex-1"
              width={i === 0 ? '80px' : undefined}
              rounded={i === cols - 2 ? 'rounded-full' : 'rounded-lg'}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function OrderDetailSkeleton() {
  return (
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 space-y-6">
        {/* Customer data */}
        <div class="card p-6 space-y-4">
          <div class="flex items-center gap-2">
            <Skeleton width="16px" height="16px" rounded="rounded" />
            <Skeleton height="16px" width="130px" />
          </div>
          <div class="grid grid-cols-2 gap-4">
            {[1, 2, 3, 4].map(() => (
              <div class="space-y-1.5">
                <Skeleton height="12px" width="60px" />
                <Skeleton height="16px" width="140px" />
              </div>
            ))}
          </div>
        </div>
        {/* Product */}
        <div class="card p-6 space-y-4">
          <div class="flex items-center gap-2">
            <Skeleton width="16px" height="16px" rounded="rounded" />
            <Skeleton height="16px" width="60px" />
          </div>
          <div class="flex items-center justify-between p-4 rounded-xl skeleton-shimmer" style="height: 68px;" />
        </div>
      </div>
      {/* Sidebar */}
      <div class="space-y-4">
        <div class="card p-6 space-y-4">
          <Skeleton height="16px" width="60px" />
          <div class="space-y-3">
            <div class="flex justify-between"><Skeleton height="14px" width="60px" /><Skeleton height="22px" width="80px" rounded="rounded-full" /></div>
            <div class="flex justify-between"><Skeleton height="14px" width="80px" /><Skeleton height="22px" width="60px" rounded="rounded-full" /></div>
            <div class="flex justify-between"><Skeleton height="14px" width="90px" /><Skeleton height="22px" width="50px" rounded="rounded-full" /></div>
          </div>
        </div>
        <div class="card p-6 space-y-2">
          <Skeleton height="14px" width="120px" />
          <Skeleton height="36px" width="60%" />
        </div>
      </div>
    </div>
  );
}

export function AdminProductCardSkeleton() {
  return (
    <div class="card p-5 space-y-3">
      <div class="flex items-start justify-between">
        <Skeleton width="40px" height="40px" rounded="rounded-xl" />
        <div class="flex gap-1">
          <Skeleton width="28px" height="28px" rounded="rounded-lg" />
          <Skeleton width="28px" height="28px" rounded="rounded-lg" />
        </div>
      </div>
      <Skeleton height="16px" width="65%" />
      <Skeleton height="12px" width="100%" />
      <div class="flex items-center justify-between">
        <Skeleton height="18px" width="40%" />
        <div class="flex gap-1.5">
          <Skeleton height="22px" width="60px" rounded="rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function EmailSummaryCardSkeleton() {
  return (
    <div class="card p-4 space-y-2">
      <Skeleton width="32px" height="32px" rounded="rounded-lg" />
      <Skeleton height="28px" width="40px" />
      <Skeleton height="12px" width="55px" />
    </div>
  );
}
