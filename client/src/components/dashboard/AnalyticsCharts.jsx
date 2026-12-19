import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Card, CardHeader } from '../ui/Card.jsx';
import { Badge } from '../ui/Badge.jsx';

const DEMO_APPLICATIONS_TREND = [
  { week: 'W1', applications: 14 },
  { week: 'W2', applications: 22 },
  { week: 'W3', applications: 19 },
  { week: 'W4', applications: 31 },
  { week: 'W5', applications: 28 },
  { week: 'W6', applications: 42 },
];

const DEMO_SOURCE_DISTRIBUTION = [
  { name: 'Direct', value: 42, color: '#635BFF' },
  { name: 'LinkedIn', value: 31, color: '#101827' },
  { name: 'Referrals', value: 16, color: '#16A36A' },
  { name: 'Job Boards', value: 11, color: '#94A3B8' },
];

const DEMO_PIPELINE_FALLBACK = [
  { stage: 'Applied', count: 48 },
  { stage: 'Screened', count: 32 },
  { stage: 'Shortlisted', count: 14 },
  { stage: 'Interview', count: 7 },
  { stage: 'Hired', count: 3 },
];

const tooltipStyle = {
  backgroundColor: '#FFFFFF',
  border: '1px solid #E2E8F0',
  borderRadius: '8px',
  fontSize: '12px',
  color: '#101827',
  boxShadow: '0 4px 12px -2px rgba(16, 24, 39, 0.08)',
};

export function AnalyticsCharts({ pipeline = [] }) {
  const hasRealPipeline = pipeline.some((item) => item.count > 0);
  const pipelineData = hasRealPipeline ? pipeline : DEMO_PIPELINE_FALLBACK;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <Card>
        <CardHeader
          title="Candidate Hiring Pipeline"
          subtitle="Stage distribution across active requisitions"
          action={
            !hasRealPipeline && <Badge variant="neutral">Demo Preview</Badge>
          }
        />
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={pipelineData}
              margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="stage"
                tick={{ fill: '#64748B', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#64748B', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#EEF0FF' }} />
              <Bar dataKey="count" name="Candidates" fill="#635BFF" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Applications Over Time"
          subtitle="Weekly inbound candidate volume"
          action={<Badge variant="neutral">Demo Preview</Badge>}
        />
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={DEMO_APPLICATIONS_TREND}
              margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="vettoraArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#635BFF" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#635BFF" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="week"
                tick={{ fill: '#64748B', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#64748B', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip contentStyle={tooltipStyle} />
              <Area
                type="monotone"
                dataKey="applications"
                name="Applications"
                stroke="#635BFF"
                strokeWidth={2}
                fill="url(#vettoraArea)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Candidate Source Distribution"
          subtitle="Channel breakdown for inbound talent"
          action={<Badge variant="neutral">Demo Preview</Badge>}
        />
        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={DEMO_SOURCE_DISTRIBUTION}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={44}
                outerRadius={68}
                paddingAngle={3}
              >
                {DEMO_SOURCE_DISTRIBUTION.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 mt-1">
          {DEMO_SOURCE_DISTRIBUTION.map((item) => (
            <div key={item.name} className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-vettora-slate">
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                {item.name}
              </span>
              <span className="font-medium text-vettora-navy tabular-nums">
                {item.value}%
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
