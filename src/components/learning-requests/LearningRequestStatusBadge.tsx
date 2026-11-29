import { Badge } from '@/components/ui/Badge';
import type {
  CreditReservationStatus,
  LearningRequestStatus,
  LearningRequestType,
} from '@/types/learningRequest.types';

export function LearningRequestStatusBadge({ status }: { status: LearningRequestStatus }) {
  switch (status) {
    case 'PENDING':
      return <Badge variant="amber">Pending</Badge>;
    case 'ACCEPTED':
      return <Badge variant="indigo">Accepted</Badge>;
    case 'IN_PROGRESS':
      return <Badge variant="violet">In Progress</Badge>;
    case 'COMPLETED':
      return <Badge variant="emerald">Completed</Badge>;
    case 'REJECTED':
      return <Badge variant="rose">Rejected</Badge>;
    case 'CANCELLED':
      return <Badge variant="slate">Cancelled</Badge>;
    case 'DISPUTED':
      return <Badge variant="rose">Disputed</Badge>;
  }
}

export function LearningRequestTypeBadge({ type }: { type: LearningRequestType }) {
  return type === 'REQUEST_TO_LEARN' ? (
    <Badge variant="indigo">Request to Learn</Badge>
  ) : (
    <Badge variant="violet">Offer to Teach</Badge>
  );
}

export function CreditReservationBadge({ status }: { status: CreditReservationStatus }) {
  switch (status) {
    case 'NONE':
      return <Badge variant="slate">No Hold</Badge>;
    case 'RESERVED':
      return <Badge variant="amber">Credits Reserved</Badge>;
    case 'RELEASED':
      return <Badge variant="slate">Credits Released</Badge>;
    case 'SETTLED':
      return <Badge variant="emerald">Credits Settled</Badge>;
    case 'HELD_IN_DISPUTE':
      return <Badge variant="rose">Held in Dispute</Badge>;
  }
}

