export type YouTubeInputKind =
  | "channel"
  | "handle"
  | "video"
  | "short"
  | "custom";

export interface ValidatedYouTubeInput {
  kind: YouTubeInputKind;
  raw: string;
  url: string;
  label: string;
}

export type ConfidenceLabel =
  | "High confidence"
  | "Moderate confidence"
  | "Experimental insight";

export interface StrategicScore {
  score: number;
  explanation: string;
}

export interface StrategicScorecard {
  hookStrength: StrategicScore;
  audienceClarity: StrategicScore;
  contentFocus: StrategicScore;
  retentionRisk: StrategicScore;
  viralPotential: StrategicScore;
}

export interface EvidenceSignal {
  signal: string;
  confidence: ConfidenceLabel;
  reference: string;
}

export interface AnalysisResearchMeta {
  recentUploadCount: number;
  transcriptAttemptCount: number;
  transcriptAvailableCount: number;
}

export interface StrategicSnapshot {
  channelTitle: string;
  strategicScorecard: StrategicScorecard;
  mostLikelyGrowthBottleneck: string;
  mostLikelyGrowthBottleneckConfidence: ConfidenceLabel;
  mostReplicableWinningPattern: string;
  mostReplicableWinningPatternConfidence: ConfidenceLabel;
  evidenceSignals: EvidenceSignal[];
  strongestHookPattern: string;
  weakestPattern: string;
  audienceBehaviourObservations: string;
  pacingObservations: string;
  recommendedFutureVideoIdeas: string[];
  improvedHookRewrites: string[];
  bluntStrategicInsight: string;
}
