import { Link } from 'react-router-dom';
import { FileSearch, ArrowRight } from 'lucide-react';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Badge } from '../../components/ui/Badge.jsx';

export function ScreeningPage() {
  return (
    <div>
      <PageHeader
        title="Resume Screening"
        subtitle="AI-powered candidate evaluation and explainable ranking against job requirements."
        action={<Badge variant="violet">Scheduled for Commit 02–03</Badge>}
      />

      <EmptyState
        icon={FileSearch}
        title="AI Resume Screening Coming Soon"
        description="The AI provider interface and database models are ready. Bulk resume upload, Gemini-powered evaluation, and explainable candidate ranking will be enabled in upcoming commits."
        action={
          <Link to="/jobs/new">
            <Button variant="secondary" size="sm">
              <span>Prepare a Job Opening</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        }
      />
    </div>
  );
}
