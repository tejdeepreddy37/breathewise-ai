import { VulnerabilityProfile } from './engines';
import { OperationEvidence } from '../services/operationRouter';

export interface RoutineSlot {
  timeSlot: string; // e.g. "07:00 - 09:00"
  activityName: string;
  exposureRisk: 'SAFE' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  directive: string;
  alternativeSuggestion: string;
}

export interface GroundedAiLivingPlan {
  summaryTitle: string; // Punchy executive takeaway
  summaryBody: string; // ~35 words
  cleanAirWindowAdvisory: string;
  vulnerabilityGuidance: {
    profile: VulnerabilityProfile;
    cautionNotice: string;
    actionableStep: string;
  };
  dailyRoutine: RoutineSlot[];
  indoorProtocol: string;
  ecoActionOfTheDay: string;
  scientificConfidence: string;
}

export type AiResponseSource =
  | 'Gemini — hosted service'
  | 'Gemini — user API key'
  | 'Safety guard — server triage'
  | 'Safety guard — client triage'
  | 'Engine response — AI unavailable';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  sourceLabel?: AiResponseSource;
  contextSummary?: string;
  suggestedFollowUps?: string[];
  evidence?: OperationEvidence;
  evidences?: OperationEvidence[];
}
