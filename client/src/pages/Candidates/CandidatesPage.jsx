import { Link } from 'react-router-dom';
import { Users, ArrowRight } from 'lucide-react';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Badge } from '../../components/ui/Badge.jsx';

export function CandidatesPage() {
  return (
    <div>
      <PageHeader
        title="Candidates"
        subtitle="Centralized candidate profiles, parsed resumes, and shortlist comparison."
        action={<Badge variant="violet">Scheduled for Commit 02</Badge>}
      />

      <EmptyState
        icon={Users}
        title="Candidate Pipeline Coming in Commit 02"
        description="In the next milestone, you will be able to upload PDF and DOCX resumes, inspect parsed candidate profiles, and track pipeline stages per job."
        action={
          <Link to="/jobs">
            <Button variant="secondary" size="sm">
              <span>Manage Job Openings</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        }
      />
    </div>
  );
}
