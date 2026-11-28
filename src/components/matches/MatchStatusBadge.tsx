import { Badge } from '@/components/ui/Badge';
import type { MatchParticipantDecision, MatchStatus } from '@/types/match.types';

interface MatchStatusBadgeProps {
  status: MatchStatus;
  myDecision?: MatchParticipantDecision;
}

export function MatchStatusBadge({ status, myDecision }: MatchStatusBadgeProps) {
  if (status === 'MUTUALLY_ACCEPTED') {
    return <Badge variant="emerald">Mutually Accepted</Badge>;
  }
  if (status === 'DISMISSED') {
    return <Badge variant="slate">Dismissed</Badge>;
  }
  if (status === 'INVALIDATED') {
    return <Badge variant="amber">Invalidated</Badge>;
  }
  if (myDecision === 'ACCEPTED') {
    return <Badge variant="violet">Awaiting Peer</Badge>;
  }
  return <Badge variant="indigo">Active Match</Badge>;
}
