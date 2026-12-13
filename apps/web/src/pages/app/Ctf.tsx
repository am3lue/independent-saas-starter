'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { api } from '@minza/api-client';
import { Button } from '@minza/ui/primitives/Button';
import { Card, PageHeader, StatCard, EmptyState, ErrorNote, SuccessNote } from '../../components/Page';
import { Shield, Terminal, Medal, Clock, Activity, CheckCircle2, AlertTriangle } from 'lucide-react';
import { cn } from '@minza/shared';

interface CtfChallenge {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'critical';
  points: number;
  isActive: boolean;
  solved?: boolean;
  solvedAt?: string;
  pointsEarned?: number;
}

interface CtfSolve {
  id: string;
  userId: string;
  challengeId: string;
  submittedFlag: string;
  pointsEarned: number;
  solvedAt: string;
  challengeTitle?: string;
  challengeCategory?: string;
  challengeDifficulty?: string;
  userEmail?: string;
}

interface CtfLeaderboardEntry {
  userId: string;
  userName: string;
  userEmail: string;
  totalPoints: number;
  solvesCount: number;
  lastSolveAt?: string;
}

interface CtfStats {
  totalChallenges: number;
  totalSolved: number;
  totalPoints: number;
  completionPercent: number;
}

const DIFFICULTY_STYLES: Record<string, { tone: 'default' | 'success' | 'warning' | 'danger' | 'info'; label: string }> = {
  easy: { tone: 'success', label: 'Easy' },
  medium: { tone: 'warning', label: 'Medium' },
  hard: { tone: 'danger', label: 'Hard' },
  critical: { tone: 'danger', label: 'Critical' },
};

export function CtfPage() {
  const [challenges, setChallenges] = useState<CtfChallenge[]>([]);
  const [solves, setSolves] = useState<CtfSolve[]>([]);
  const [stats, setStats] = useState<CtfStats | null>(null);
  const [leaderboard, setLeaderboard] = useState<CtfLeaderboardEntry[]>([]);
  const [recent, setRecent] = useState<CtfSolve[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [selectedChallengeId, setSelectedChallengeId] = useState<string | null>(null);

  const flagInputRef = useRef<HTMLInputElement>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setMessage(null);
    try {
      // Load each endpoint independently so one failure doesn't break the rest
      const challengesRes = await api.ctf.getChallenges().catch(() => ({ data: [] as CtfChallenge[] }));
      const solvesRes = await api.ctf.getSolves().catch(() => ({ data: [] as CtfSolve[] }));
      const statsRes = await api.ctf.getStats().catch(() => ({} as CtfStats));
      const leaderboardRes = await api.ctf.getLeaderboard().catch(() => ({ data: [] as CtfLeaderboardEntry[] }));
      const recentRes = await api.ctf.getRecent().catch(() => ({ data: [] as CtfSolve[] }));

      const challengeData = (challengesRes as unknown as { data?: CtfChallenge[] }).data ?? [];
      const solveData = (solvesRes as unknown as { data?: CtfSolve[] }).data ?? [];

      // Merge solve info into challenges
      const solvedIds = new Set(solveData.map(s => s.challengeId));
      const merged = challengeData.map(c => ({
        ...c,
        solved: solvedIds.has(c.id),
        ...(solveData.find(s => s.challengeId === c.id) && {
          solvedAt: solveData.find(s => s.challengeId === c.id)!.solvedAt,
          pointsEarned: solveData.find(s => s.challengeId === c.id)!.pointsEarned,
        }),
      }));

      setChallenges(merged);
      setSolves(solveData);
      setStats(statsRes as unknown as CtfStats);
      setLeaderboard((leaderboardRes as unknown as { data?: CtfLeaderboardEntry[] }).data ?? []);
      setRecent((recentRes as unknown as { data?: CtfSolve[] }).data ?? []);
    } catch (e: any) {
      setMessage({ type: 'error', text: e.message || 'Failed to load CTF data' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmit = async (challengeId: string, flag: string) => {
    if (!flag.trim()) return;
    setSubmitting(challengeId);
    setMessage(null);

    try {
      const res = await api.ctf.submitFlag(challengeId, flag.trim());
      const result = res as unknown as { success: boolean; message: string; pointsEarned?: number; alreadySolved?: boolean };

      if (result.success) {
        setMessage({ type: 'success', text: result.message });
        setSelectedChallengeId(null);
        flagInputRef.current?.focus();
        await loadData();
      } else {
        if (result.alreadySolved) {
          setMessage({ type: 'error', text: 'Already solved this challenge.' });
        } else {
          setMessage({ type: 'error', text: result.message || 'Incorrect flag. Try again.' });
        }
      }
    } catch (e: any) {
      setMessage({ type: 'error', text: e.message || 'Submission failed. Try again.' });
    } finally {
      setSubmitting(null);
    }
  };

  const difficultyBadge = (difficulty: 'easy' | 'medium' | 'hard' | 'critical') => {
    const s = DIFFICULTY_STYLES[difficulty] || DIFFICULTY_STYLES.medium;
    const toneClass = {
      default: 'bg-muted text-muted-foreground',
      success: 'bg-success/10 text-success dark:bg-success/20',
      warning: 'bg-warning/10 text-warning dark:bg-warning/20',
      danger: 'bg-destructive/10 text-destructive dark:bg-destructive/20',
      info: 'bg-info/10 text-info dark:bg-info/20',
    }[s.tone];
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold capitalize leading-none',
          toneClass,
          'terminal-badge',
        )}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" aria-hidden="true" />
        {s.label}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <div className="terminal-cursor block">_</div>
        <p className="mt-2 text-xs font-mono text-muted-foreground">Loading terminal session…</p>
      </div>
    );
  }

  const totalPoints = stats?.totalPoints ?? 0;
  const totalSolved = stats?.totalSolved ?? 0;
  const totalChallenges = stats?.totalChallenges ?? 0;
  const completionPercent = stats?.completionPercent ?? 0;

  return (
    <div className="min-h-screen bg-background p-4 md:p-6 lg:p-8">
      <PageHeader
        eyebrow="MINZA CTF Terminal"
        title="Capture The Flag"
        description="Solve security challenges, submit flags, and climb the leaderboard."
        actions={
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={() => loadData()}>
              <AlertTriangle className="h-4 w-4 mr-2" /> Refresh
            </Button>
          </div>
        }
      />

      {/* Stats row */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Points"
          value={totalPoints}
          icon={<Medal className="h-5 w-5" />}
          tone="warning"
        />
        <StatCard
          label="Challenges Solved"
          value={totalSolved}
          icon={<CheckCircle2 className="h-5 w-5" />}
          tone="success"
        />
        <StatCard
          label="Available Challenges"
          value={totalChallenges}
          icon={<Shield className="h-5 w-5" />}
          tone="info"
        />
        <StatCard
          label="Completion"
          value={completionPercent + '%'}
          icon={<Activity className="h-5 w-5" />}
          tone="primary"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Challenges */}
        <div className="lg:col-span-7">
          <Card
            title="Active Challenges"
            description={`Select a challenge and submit your flag. Verified server-side — no flags exposed client-side.`}
            bodyClassName="p-0"
          >
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border/70">
                    <th className="whitespace-nowrap px-4 py-3 text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-muted-foreground">Challenge</th>
                    <th className="whitespace-nowrap px-4 py-3 text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-muted-foreground">Category</th>
                    <th className="whitespace-nowrap px-4 py-3 text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-muted-foreground">Difficulty</th>
                    <th className="whitespace-nowrap px-4 py-3 text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-muted-foreground">Points</th>
                    <th className="whitespace-nowrap px-4 py-3 text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-muted-foreground text-right">Status</th>
                    <th className="whitespace-nowrap px-4 py-3 text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-muted-foreground text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {challenges.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-sm text-muted-foreground">
                        No active challenges available.
                      </td>
                    </tr>
                  ) : (
                    challenges.map((challenge) => (
                      <tr
                        key={challenge.id}
                        className={cn(
                          'group hover:bg-accent/40 transition-colors',
                          challenge.solved && 'bg-success/5',
                        )}
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Terminal className="h-4 w-4 flex-none text-muted-foreground group-hover:text-primary" />
                            <span className={cn(
                              'font-medium text-foreground',
                              challenge.solved && 'text-success font-semibold',
                            )}>
                              {challenge.title}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[0.75rem] text-muted-foreground line-clamp-1">
                            {challenge.description}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-xs font-mono text-muted-foreground">
                            {challenge.category}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {difficultyBadge(challenge.difficulty)}
                        </td>
                        <td className="px-4 py-3 font-mono tabular-nums text-foreground">
                          {challenge.points}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {challenge.solved ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold capitalize leading-none bg-success/10 text-success dark:bg-success/20">
                              <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" aria-hidden="true" />
                              Solved
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold capitalize leading-none bg-muted text-muted-foreground">
                              <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" aria-hidden="true" />
                              Open
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {challenge.solved ? (
                            <Button variant="ghost" size="sm" disabled className="opacity-50 cursor-not-allowed">
                              Solved
                            </Button>
                          ) : (
                            <Button
                              variant="default"
                              size="sm"
                              onClick={() => setSelectedChallengeId(challenge.id)}
                              disabled={submitting === challenge.id}
                              className={submitting === challenge.id ? 'opacity-60' : ''}
                            >
                              {submitting === challenge.id ? 'Submitting…' : 'Submit Flag'}
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Flag submission terminal */}
          {selectedChallengeId && (
            <Card
              title="Flag Submission"
              description={`Challenge selected. Enter the flag below to verify.`}
              bodyClassName="p-0 sm:p-0"
            >
              <div className="p-4 sm:p-5">
                <div className="mb-4">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                    Challenge Flag
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono text-muted-foreground">
                      {'FLAG{...}'}
                    </span>
                    <input
                      ref={flagInputRef}
                      type="text"
                      placeholder="Enter your flag here"
                      className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-input bg-card text-foreground shadow-xs transition-colors focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30 font-mono text-sm"
                      autoComplete="off"
                      spellCheck={false}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          const challenge = challenges.find(c => c.id === selectedChallengeId);
                          if (challenge && flagInputRef.current?.value) {
                            handleSubmit(challenge.id, flagInputRef.current.value);
                          }
                        }
                      }}
                    />
                  </div>
                  <p className="mt-1 text-[0.6875rem] text-muted-foreground">
                    Submit the exact flag string. Verification happens server-side — no flags are stored in the browser.
                  </p>
                </div>

                <Button
                  onClick={() => {
                    const challenge = challenges.find(c => c.id === selectedChallengeId);
                    if (challenge && flagInputRef.current?.value) {
                      handleSubmit(challenge.id, flagInputRef.current.value);
                    }
                  }}
                  disabled={submitting === selectedChallengeId || !flagInputRef.current?.value}
                  className={cn(
                    'font-mono text-sm',
                    submitting === selectedChallengeId ? 'opacity-60' : '',
                  )}
                >
                  {submitting === selectedChallengeId ? 'Verifying…' : 'Submit Flag'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedChallengeId(null)}
                  className="ml-2 font-mono text-sm"
                >
                  Cancel
                </Button>
              </div>
            </Card>
          )}
        </div>

        {/* Right: Solved + Leaderboard + Recent */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Solved / Discovered flags */}
          <Card title="Discovered Flags" description="Your submitted and verified flags.">
            <div className="p-4 sm:p-5">
              {solves.length === 0 ? (
                <EmptyState
                  title="No flags discovered yet"
                  description="Start solving challenges to earn flags and points."
                  icon={<Terminal className="h-6 w-6" />}
                />
              ) : (
                <div className="space-y-3 max-h-[320px] overflow-y-auto pr-2">
                  {solves.slice(0, 8).map((solve) => (
                    <div
                      key={solve.id}
                      className="flex items-start gap-3 p-3 rounded-lg border border-border/60 bg-muted/30"
                    >
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-success/10 text-success shrink-0">
                        <CheckCircle2 className="h-3 w-3" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 mb-0.5">
                          <span className="text-xs font-mono font-medium text-foreground truncate">
                            {solve.challengeTitle || 'Challenge'}
                          </span>
                          <span className="text-[0.625rem] font-mono text-success tabular-nums">
                            +{solve.pointsEarned} pts
                          </span>
                        </div>
                        <p className="text-[0.6875rem] text-muted-foreground truncate">
                          {solve.submittedFlag}
                        </p>
                      </div>
                    </div>
                  ))}
                  {solves.length > 8 && (
                    <p className="pt-2 text-[0.6875rem] text-muted-foreground text-center">
                      +{solves.length - 8} more solved…
                    </p>
                  )}
                </div>
              )}
            </div>
          </Card>

          {/* Progress indicator */}
          <Card title="Progress" description="Your progress through the CTF challenges.">
            <div className="p-4 sm:p-5">
              <div className="mb-4">
                <div className="flex justify-between mb-1">
                  <span className="text-xs font-medium text-muted-foreground">Completion</span>
                  <span className="text-xs font-mono tabular-nums text-foreground">
                    {completionPercent}%
                  </span>
                </div>
                <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all duration-500"
                    style={{ width: `${completionPercent}%` }}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <div className="text-xs font-medium text-muted-foreground">Solved</div>
                  <div className="text-lg font-mono font-bold text-foreground">{totalSolved}</div>
                </div>
                <div>
                  <div className="text-xs font-medium text-muted-foreground">Remaining</div>
                  <div className="text-lg font-mono font-bold text-foreground">
                    {totalChallenges - totalSolved}
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Leaderboard */}
          <Card title="Leaderboard" description="Top point earners across all challenges.">
            <div className="p-4 sm:p-5">
              {leaderboard.length === 0 ? (
                <EmptyState
                  title="No leaderboard entries yet"
                  description="Be the first to solve a challenge and appear here."
                  icon={<Medal className="h-6 w-6" />}
                />
              ) : (
                <div className="space-y-2">
                  {leaderboard.slice(0, 5).map((entry, i) => {
                    const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`;
                    return (
                      <div
                        key={entry.userId}
                        className="flex items-center gap-3 p-2.5 rounded-lg border border-border/60 bg-muted/30"
                      >
                        <span className="text-xs font-mono font-medium text-muted-foreground shrink-0">
                          {medal}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-mono font-medium text-foreground truncate">
                            {entry.userName || entry.userEmail}
                          </div>
                          <div className="text-[0.6875rem] text-muted-foreground truncate">
                            {entry.userEmail}
                          </div>
                        </div>
                        <span className="text-sm font-mono tabular-nums text-foreground">
                          {entry.totalPoints} pts
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </Card>

          {/* Recent discoveries */}
          <Card title="Recent Discoveries" description="Latest flags submitted by all users.">
            <div className="p-4 sm:p-5">
              {recent.length === 0 ? (
                <EmptyState
                  title="No recent discoveries"
                  description="Challenge solves will appear here as they happen."
                  icon={<Clock className="h-6 w-6" />}
                />
              ) : (
                <div className="space-y-2 max-h-[240px] overflow-y-auto pr-2">
                  {recent.map((solve) => (
                    <div
                      key={solve.id}
                      className="flex items-center gap-2 p-1.5 rounded-lg border border-transparent hover:border-border/50 hover:bg-accent/40 transition-colors"
                    >
                      <div className="h-2 w-2 rounded-full bg-primary shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-mono text-foreground truncate">
                          {solve.userEmail?.split('@')[0] ?? 'Unknown'} solved <span className="text-primary font-medium">{solve.challengeTitle}</span>
                        </p>
                        <p className="text-[0.625rem] text-muted-foreground truncate">
                          {new Date(solve.solvedAt).toLocaleString()}
                        </p>
                      </div>
                      <span className="text-[0.625rem] font-mono text-muted-foreground">
                        +{solve.pointsEarned}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

      {message && (
        <div className="mt-4">
          {message.type === 'success' ? (
            <SuccessNote message={message.text} />
          ) : (
            <ErrorNote message={message.text} />
          )}
        </div>
      )}
    </div>
  );
}
