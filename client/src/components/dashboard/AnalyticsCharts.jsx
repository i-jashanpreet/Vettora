import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Card, CardHeader } from '../ui/Card.jsx';

const STATUS_COLORS = {
  Active: '#635BFF',
  Draft: '#94A3B8',
  Paused: '#F59E0B',
  Closed: '#101827',
};

const tooltipStyle = {
  backgroundColor: '#FFFFFF',
  border: '1px solid #E2E8F0',
  borderRadius: '8px',
  fontSize: '12px',
  color: '#101827',
  boxShadow: '0 4px 12px -2px rgba(16, 24, 39, 0.08)',
};

export function AnalyticsCharts({
  pipeline = [],
  departments = [],
  jobStatusBreakdown = [],
}) {
  const hasPipelineData = pipeline.some((item) => item.count > 0);
  const hasDepartmentData = departments.length > 0;
  const nonZeroStatuses = jobStatusBreakdown.filter((s) => s.value > 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <Card>
        <CardHeader
          title="Candidate Pipeline Distribution"
          subtitle="Live candidate stages from MongoDB"
        />
        {hasPipelineData ? (
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={pipeline}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#E2E8F0"
                  vertical={false}
                />
                <XAxis
                  dataKey="stage"
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#EEF0FF' }} />
                <Bar
                  dataKey="count"
                  name="Candidates"
                  fill="#635BFF"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-56 flex items-center justify-center text-center text-xs text-vettora-slate px-4">
            No candidates uploaded yet. Upload resumes in Resume Screening to populate pipeline analytics.
          </div>
        )}
      </Card>

      <Card>
        <CardHeader
          title="Jobs by Department"
          subtitle="Open and draft requisitions per team"
        />
        {hasDepartmentData ? (
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={departments}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#E2E8F0"
                  vertical={false}
                />
                <XAxis
                  dataKey="department"
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#EEF0FF' }} />
                <Bar
                  dataKey="jobs"
                  name="Jobs"
                  fill="#101827"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-56 flex items-center justify-center text-center text-xs text-vettora-slate px-4">
            Create your first job opening to view department distribution.
          </div>
        )}
      </Card>

      <Card>
        <CardHeader
          title="Requisition Status"
          subtitle="Distribution of job statuses"
        />
        {nonZeroStatuses.length > 0 ? (
          <>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={nonZeroStatuses}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={44}
                    outerRadius={68}
                    paddingAngle={3}
                  >
                    {nonZeroStatuses.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={STATUS_COLORS[entry.name] || '#64748B'}
                      />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 mt-1">
              {jobStatusBreakdown.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between text-xs"
                >
                  <span className="flex items-center gap-1.5 text-vettora-slate">
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{
                        backgroundColor: STATUS_COLORS[item.name] || '#64748B',
                      }}
                    />
                    {item.name}
                  </span>
                  <span className="font-medium text-vettora-navy tabular-nums">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="h-56 flex items-center justify-center text-center text-xs text-vettora-slate px-4">
            No job requisitions found yet.
          </div>
        )}
      </Card>
    </div>
  );
}
