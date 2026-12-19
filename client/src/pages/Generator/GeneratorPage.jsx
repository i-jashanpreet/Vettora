import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Badge } from '../../components/ui/Badge.jsx';

export function GeneratorPage() {
  return (
    <div>
      <PageHeader
        title="AI Job Generator"
        subtitle="Generate structured job descriptions and recruitment platform recommendations."
        action={<Badge variant="violet">Scheduled for Commit 04</Badge>}
      />

      <EmptyState
        icon={Sparkles}
        title="AI Job & Platform Generator Coming in Commit 04"
        description="This module will generate tailored job postings and recommend the best-fit hiring channels using Vettora's configurable AI provider."
        action={
          <Link to="/jobs/new">
            <Button variant="secondary" size="sm">
              <span>Create Job Manually</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        }
      />
    </div>
  );
}
