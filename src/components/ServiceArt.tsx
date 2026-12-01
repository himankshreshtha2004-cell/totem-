// Original line drawings for the service wheel cards, one per service, in the site's lime-on-ink palette.
import type { ServiceId } from '@/content/site';

const L = 'var(--lime)';
const S = { fill: 'none', stroke: L, strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

export default function ServiceArt({ id }: { id: ServiceId }) {
  return (
    <svg className="svc-art" viewBox="0 0 200 120" aria-hidden="true">
      {id === 'automation' && <g {...S}>
        {/* a workflow running by itself: steps, a gear, and work flowing through */}
        <rect x="14" y="20" width="44" height="26" rx="5" strokeOpacity=".6" /><rect x="14" y="74" width="44" height="26" rx="5" strokeOpacity=".6" />
        <rect x="142" y="47" width="44" height="26" rx="5" />
        <path d="M58 33h22a8 8 0 0 1 8 8v38a8 8 0 0 1-8 8H58M88 60h54" strokeOpacity=".8" /><path d="m136 55 6 5-6 5" />
        <circle cx="108" cy="60" r="11" /><circle cx="108" cy="60" r="4" fill={L} />
        {[0, 45, 90, 135, 180, 225, 270, 315].map(a => <path key={a} d="M108 45v-4" transform={`rotate(${a} 108 60)`} />)}
        <circle cx="72" cy="87" r="3" fill={L} stroke="none" /><circle cx="126" cy="60" r="3" fill={L} stroke="none" />
      </g>}
      {id === 'legacy' && <g {...S}>
        {/* paper and an old system, moved across to a modern screen */}
        <path d="M18 30h34l10 10v50H18z" strokeOpacity=".55" /><path d="M52 30v10h10M26 52h26M26 62h26M26 72h18" strokeOpacity=".55" />
        <path d="M76 60h34" strokeDasharray="4 5" /><path d="m104 54 7 6-7 6" />
        <rect x="122" y="28" width="64" height="44" rx="5" /><path d="M146 84h16M154 72v12" />
        <rect x="130" y="36" width="22" height="12" rx="2" fill={L} fillOpacity=".25" /><path d="M158 38h20M158 46h14M130 58h48M130 64h34" strokeOpacity=".7" />
      </g>}
      {id === 'websites' && <g {...S}>
        {/* a page built around one job: the button, and the enquiries it brings */}
        <rect x="16" y="14" width="120" height="92" rx="6" /><path d="M16 28h120" strokeOpacity=".6" />
        <circle cx="25" cy="21" r="1.6" fill={L} stroke="none" /><circle cx="32" cy="21" r="1.6" fill={L} stroke="none" />
        <path d="M28 44h70M28 54h50" strokeWidth="4" strokeOpacity=".5" />
        <rect x="28" y="68" width="40" height="14" rx="3" fill={L} fillOpacity=".9" stroke="none" />
        <path d="m60 76 8 18 3-7 7-3z" fill="var(--color-ink, #121716)" />
        <path d="M150 98V76M164 98V62M178 98V40" strokeWidth="7" /><path d="M146 50l14-12 10 6 14-16" strokeOpacity=".7" />
      </g>}
      {id === 'autonomous' && <g {...S}>
        {/* an agent working a loop by itself, with a person checking where it counts */}
        <rect x="70" y="30" width="60" height="46" rx="12" /><path d="M100 30V18" /><circle cx="100" cy="15" r="3.5" fill={L} stroke="none" />
        <circle cx="86" cy="52" r="5" fill={L} stroke="none" /><circle cx="114" cy="52" r="5" fill={L} stroke="none" /><path d="M90 66h20" strokeOpacity=".7" />
        <path d="M44 60a56 40 0 0 1 22-38" strokeOpacity=".6" /><path d="m60 20 7 2-2 7" strokeOpacity=".6" />
        <path d="M156 60a56 40 0 0 1-22 38" strokeOpacity=".6" /><path d="m140 100-7-2 2-7" strokeOpacity=".6" />
        <path d="m22 92 5 5 10-11M166 30l5 5 10-11" />
      </g>}
      {id === 'custom' && <g {...S}>
        {/* a dashboard that pulls teams and customers into one place */}
        <rect x="14" y="14" width="172" height="92" rx="6" /><path d="M54 14v92" strokeOpacity=".5" />
        <path d="M24 30h20M24 42h16M24 54h20M24 66h12" strokeOpacity=".6" />
        <rect x="64" y="24" width="52" height="30" rx="4" strokeOpacity=".7" /><rect x="124" y="24" width="52" height="30" rx="4" strokeOpacity=".7" />
        <path d="M70 46l10-8 8 4 14-12 8 4" /><circle cx="150" cy="39" r="9" /><path d="M150 30v9h9" fill="none" />
        <path d="M64 70h112M64 82h90M64 94h104" strokeOpacity=".45" /><rect x="64" y="66" width="34" height="8" rx="2" fill={L} fillOpacity=".5" stroke="none" />
      </g>}
      {id === 'ecommerce' && <g {...S}>
        {/* products, a bag and a checkout that finishes */}
        <rect x="14" y="22" width="40" height="52" rx="5" strokeOpacity=".6" /><rect x="60" y="22" width="40" height="52" rx="5" strokeOpacity=".6" />
        <circle cx="34" cy="42" r="10" strokeOpacity=".6" /><path d="M70 50l10-14 10 14z" strokeOpacity=".6" /><path d="M22 64h24M68 64h24" strokeOpacity=".5" />
        <path d="M122 46h52l-5 54h-42z" /><path d="M136 46v-6a12 12 0 0 1 24 0v6" />
        <path d="m136 74 8 8 16-18" strokeWidth="2.4" />
        <path d="M14 96h86" strokeOpacity=".5" /><circle cx="94" cy="96" r="4" fill={L} stroke="none" />
      </g>}
      {id === 'partners' && <g {...S}>
        {/* a rocket on its way: prototype, launch, growth */}
        <path d="M120 22c18 4 26 18 26 18l-28 28-16-16z" /><circle cx="128" cy="40" r="5" />
        <path d="M102 52 88 50l-8 10 18 4M118 68l2 14 10 8 4-18" strokeOpacity=".8" />
        <path d="M96 74 80 90" strokeWidth="2.4" strokeOpacity=".9" /><path d="M88 80 76 92M104 82 92 94" strokeOpacity=".5" />
        {[[22, 100], [44, 92], [64, 80]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.5 + i} fill={L} fillOpacity={0.4 + i * 0.25} stroke="none" />)}
      </g>}
    </svg>
  );
}
