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
      return <Badge variant="indigo">In progress</Badge>;
    case 'COMPLETED':
      return <Badge variant="emerald">Completed</Badge>;
    case 'REJECTED':
      return <Badge variant="rose">Declined</Badge>;
    case 'CANCELLED':
      return <Badge variant="slate">Cancelled</Badge>;
    case 'DISPUTED':
      return <Badge variant="rose">Disputed</Badge>;
  }
}

/** The request type is a category, not a state, so both types share the neutral style. */
export function LearningRequestTypeBadge({ type }: { type: LearningRequestType }) {
  return (
    <Badge variant="slate">
      {type === 'REQUEST_TO_LEARN' ? 'Request to learn' : 'Offer to teach'}
    </Badge>
  );
}

export function CreditReservationBadge({ status }: { status: CreditReservationStatus }) {
  switch (status) {
    case 'NONE':
      return <Badge variant="slate">No hold</Badge>;
    case 'RESERVED':
      return <Badge variant="amber">Credits on hold</Badge>;
    case 'RELEASED':
      return <Badge variant="slate">Hold released</Badge>;
    case 'SETTLED':
      return <Badge variant="emerald">Credits settled</Badge>;
    case 'HELD_IN_DISPUTE':
      return <Badge variant="rose">Held in dispute</Badge>;
  }
}
