import React, { useState } from 'react';
import { Icon as IconifyIcon } from '@iconify/react';
import { Icon } from '../components/common/Icon.jsx';
import { Pill } from '../components/common/Pill.jsx';
import { MemberAvatar } from '../components/common/MemberAvatar.jsx';
import { PotionIcon, formatPotionQty } from '../components/common/PotionIcon.jsx';
import { formatDmy, localDay, studyYearLabel } from '../utils/dateUtils.js';

const BACKLOG_PAGE_SIZE = 5;

function PodiumAvatarDeco({ rank }) {
  if (rank === 1) {
    return (
      <svg className="podium-avatar-deco deco-rank-1" viewBox="0 0 120 120" aria-hidden="true">
        <defs>
          <linearGradient id="decoGoldClean" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#d97706" stopOpacity="0.35" />
          </linearGradient>
        </defs>
        <g className="deco-spin-cw">
          <circle cx="60" cy="60" r="50" fill="none" stroke="url(#decoGoldClean)" strokeWidth="2.4" />
          <path d="M60 4 l2 4.5 l4.5 2 l-4.5 2 l-2 4.5 l-2 -4.5 l-4.5 -2 l4.5 -2 z" fill="#fef08a" />
          <path d="M60 104 l1.6 3.6 l3.6 1.6 l-3.6 1.6 l-1.6 3.6 l-1.6 -3.6 l-3.6 -1.6 l3.6 -1.6 z" fill="#f59e0b" />
        </g>
        <g className="deco-spin-ccw">
          <circle cx="60" cy="60" r="55" fill="none" stroke="url(#decoGoldClean)" strokeWidth="1.4" opacity="0.55" />
          <circle cx="115" cy="60" r="3" fill="#fde047" />
        </g>
      </svg>
    );
  }
  if (rank === 2) {
    return (
      <svg className="podium-avatar-deco deco-rank-2" viewBox="0 0 120 120" aria-hidden="true">
        <defs>
          <linearGradient id="decoSilverClean" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#e2e8f0" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#94a3b8" stopOpacity="0.25" />
          </linearGradient>
        </defs>
        <g className="deco-spin-cw">
          <circle cx="60" cy="60" r="49" fill="none" stroke="url(#decoSilverClean)" strokeWidth="2.2" />
          <circle cx="60" cy="11" r="4.2" fill="#e0f2fe" />
          <circle cx="60" cy="11" r="2.2" fill="#38bdf8" />
        </g>
      </svg>
    );
  }
  return (
    <svg className="podium-avatar-deco deco-rank-3" viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <linearGradient id="decoBronzeClean" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fed7aa" stopOpacity="0.9" />
          <stop offset="50%" stopColor="#f97316" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#9a3412" stopOpacity="0.25" />
        </linearGradient>
      </defs>
      <g className="deco-spin-ccw">
        <circle cx="60" cy="60" r="49" fill="none" stroke="url(#decoBronzeClean)" strokeWidth="2.2" />
        <circle cx="60" cy="109" r="4" fill="#fdba74" />
        <circle cx="60" cy="109" r="2" fill="#ea580c" />
      </g>
    </svg>
  );
}

function getDailySolutionLink(person) {
  const isLeetCode =
    person.submissionType === 'leetcode' ||
    String(person.commitUrl || '').includes('leetcode.com');
  const leetcodeUser = person.leetcodeUsername || '';
  const targetUrl = isLeetCode
    ? leetcodeUser
      ? `https://leetcode.com/u/${encodeURIComponent(leetcodeUser)}/`
      : person.commitUrl || 'https://leetcode.com'
    : person.commitUrl ||
      (person.githubUsername
        ? `https://github.com/${encodeURIComponent(person.githubUsername)}`
        : '');
  return { targetUrl, isLeetCode };
}

/** Shared Top-3 podium rendered above both the Daily and Overall leaderboards. */
function LeaderboardPodium({ entries, ariaLabel, canOpenSolution = false }) {
  const [openTooltipRank, setOpenTooltipRank] = useState(null);
  if (!entries?.length) return null;
  const slots = [
    entries[1] ? { person: entries[1], rank: 2 } : null,
    entries[0] ? { person: entries[0], rank: 1 } : null,
    entries[2] ? { person: entries[2], rank: 3 } : null,
  ];
  return (
    <div className="leaderboard-podium" aria-label={ariaLabel}>
      {slots.map((slot, idx) => {
        if (!slot) {
          return <div className="podium-slot podium-slot-empty" key={`podium-empty-${idx}`} aria-hidden="true" />;
        }
        const { person, rank } = slot;
        const shortName = String(person.name || '').trim().split(' ')[0] || 'Member';
        const tooltipId = `podium-blaze-tooltip-${rank}`;
        const { targetUrl, isLeetCode } = canOpenSolution
          ? getDailySolutionLink(person)
          : { targetUrl: '', isLeetCode: false };
        const openSolution = () => {
          if (targetUrl) {
            window.open(targetUrl, '_blank', 'noopener,noreferrer');
            return;
          }
          setOpenTooltipRank((openRank) => (openRank === rank ? null : rank));
        };
        return (
          <div
            className={`podium-slot podium-rank-${rank}${openTooltipRank === rank ? ' is-tooltip-open' : ''}${targetUrl ? ' is-clickable' : ''}`}
            key={`podium-${person.userId || person.name}-${rank}`}
            role="button"
            tabIndex={0}
            aria-label={`${person.name}, rank ${rank}`}
            aria-describedby={tooltipId}
            title={
              targetUrl
                ? isLeetCode
                  ? `Open ${person.name}'s LeetCode profile`
                  : `Open ${person.name}'s verified GitHub commit`
                : undefined
            }
            onClick={openSolution}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                setOpenTooltipRank(null);
              } else if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                openSolution();
              }
            }}
            onBlur={() => setOpenTooltipRank(null)}
          >
            {rank === 1 && (
              <span className="podium-crown" aria-hidden="true">
                <IconifyIcon icon="mdi:crown" width={22} height={22} />
              </span>
            )}
            <div className="podium-avatar-wrap">
              <PodiumAvatarDeco rank={rank} />
              <div className={`podium-avatar-ring rank-${rank}`}>
                <MemberAvatar person={person} label="" />
              </div>
              <span className={`podium-rank-dot rank-${rank}`}>{rank}</span>
            </div>
            <strong className="podium-name">{shortName}</strong>
            <div
              className={`podium-pedestal rank-${rank}`}
              aria-label={`Rank ${rank}; ${person.blaze ?? person.aura ?? 0} points`}
            >
              <span className="podium-rank-number" aria-hidden="true">
                {rank}
              </span>
              <span className="podium-normal-points">
                {person.blaze ?? person.aura ?? 0} pts
              </span>
            </div>
            <span className="podium-blaze-tooltip" id={tooltipId} role="tooltip">
              <IconifyIcon icon="at-icons:fire" width={12} height={12} />
              <strong>{person.blaze ?? person.aura ?? 0}</strong> Blaze Points
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function ClubChallengePage({
  account,
  club,
  assignedQuestion,
  isAdmin,
  isLeader,
  copiedAnnouncement,
  handleCopyAnnouncement,
  isLeetcodeApproved,
  submissions,
  submissionHelpOpen,
  setSubmissionHelpOpen,
  submitClubSolution,
  commitUrl,
  setCommitUrl,
  submissionBusy,
  submitLeetCodeSolution,
  backlogData = { backlog: [], backlogCount: 0, recoveryPotions: 0 },
  recoveryPotions = 0,
  recoverBacklogQuestion,
  recoveryBusyId = '',
  navigate,
  editingTodayAssignment,
  deleteTodayAssignment,
  assignmentBusy,
  publishAssignment,
  assignmentDate,
  setAssignmentDate,
  assignmentQuestion,
  setAssignmentQuestion,
  questions,
  history,
  selectedExplainer,
  openMessageModal,
  handlePickRandomExplainer,
  pickExplainerBusy,
  openRepickModal,
  pending,
  memberBusy,
  review,
  pendingPagination,
  pendingBusy,
  refreshPendingSubmissions,
  historyPagination,
  byId,
  clubLocked,
  clubActivity,
  historyBusy,
  loadHistoryPage,
  setExportStudyYear,
  setExportModalOpen,
  onOpenBlazeModal,
  todaySubmissionsData,
  refreshLeaderboardData,
  refreshingLeaderboard,
  leaderboardScope,
  setLeaderboardScope,
  currentUserRank,
  leaderboard,
  leaderboardPagination,
  leaderboardBusy,
  loadLeaderboardPage,
  setAuthMode,
  setAuthOpen,
}) {
  const [activeRecoveryId, setActiveRecoveryId] = useState('');
  const [recoveryCommitUrl, setRecoveryCommitUrl] = useState('');
  const [recoveryMethod, setRecoveryMethod] = useState('');
  const [backlogPage, setBacklogPage] = useState(1);
  const [backlogOpen, setBacklogOpen] = useState(false);
  const [questionInfoOpen, setQuestionInfoOpen] = useState(false);

  const backlogList = backlogData?.backlog || [];
  const totalBacklogPages = Math.max(1, Math.ceil(backlogList.length / BACKLOG_PAGE_SIZE));
  const safeBacklogPage = Math.min(backlogPage, totalBacklogPages);
  const visibleBacklog = backlogList.slice(
    (safeBacklogPage - 1) * BACKLOG_PAGE_SIZE,
    safeBacklogPage * BACKLOG_PAGE_SIZE
  );
  const canRedeemPotion = Number(recoveryPotions || 0) >= 1;
  const defaultRecoveryMethod =
    isLeetcodeApproved && account?.defaultSubmissionMethod !== 'github' ? 'leetcode' : 'github';
  const activeMethod = recoveryMethod || defaultRecoveryMethod;

  const toggleRecoveryDrawer = (itemId) => {
    if (activeRecoveryId === itemId) {
      setActiveRecoveryId('');
      setRecoveryCommitUrl('');
      return;
    }
    setActiveRecoveryId(itemId);
    setRecoveryCommitUrl('');
    setRecoveryMethod(defaultRecoveryMethod);
  };

  return (
    <main className="content-shell page-content">
      <div className="page-heading">
        <div>
          <h1>
            Today&apos;s problem. Your move<span>.</span>
          </h1>
        </div>
        <div className="club-heading-meta">
          <div className="club-date-badge">
            <IconifyIcon icon="griddy-icons:calendar-date" width={18} height={18} />
            <strong>{formatDmy(club?.dateKey || localDay())}</strong>
          </div>
        </div>
      </div>
      {account ? (
        <div className="club-grid">
          <div className="club-main-column">
            <section className="panel qotd-panel">
              <div className="card-fluid-mesh" aria-hidden="true">
                <span className="fluid-blob fluid-blob-1" />
                <span className="fluid-blob fluid-blob-2" />
                <span className="fluid-blob fluid-blob-3" />
                <span className="fluid-shimmer-sweep" />
              </div>
              <div className="qotd-panel-content">
                <div className="panel-header">
                  <div className="qotd-title-row">
                    <h2>{assignedQuestion ? assignedQuestion.title : 'No assignment today'}</h2>
                    {assignedQuestion && (
                      <span
                        className="qotd-info-wrap"
                        onMouseEnter={() => setQuestionInfoOpen(true)}
                        onMouseLeave={() => setQuestionInfoOpen(false)}
                      >
                        <button
                          type="button"
                          className="submission-info qotd-info-btn"
                          aria-label="Show topic and pattern"
                          aria-expanded={questionInfoOpen}
                          title="Show topic and pattern"
                          onClick={() => setQuestionInfoOpen((open) => !open)}
                        >
                          <Icon name="info" size={13} />
                        </button>
                      </span>
                    )}
                  </div>
                  <div className="panel-heading-actions">
                    {assignedQuestion && (
                      <Pill tone={assignedQuestion.difficulty.toLowerCase()}>{assignedQuestion.difficulty}</Pill>
                    )}
                  </div>
                </div>
                {assignedQuestion ? (
                  <>
                    <div className="assignment-meta">
                      <span>LeetCode #{assignedQuestion.id}</span>
                      {questionInfoOpen && (
                        <>
                          <span>{assignedQuestion.topic}</span>
                          <span>{assignedQuestion.pattern}</span>
                        </>
                      )}
                    </div>
                    <p className="assignment-prompt">
                      Submit today’s verified solution{' '}
                      {isLeetcodeApproved && account?.defaultSubmissionMethod !== 'github' ? (
                        <>
                          directly via <strong>LeetCode</strong>
                        </>
                      ) : (
                        <>
                          using your <strong>GitHub commit</strong>
                        </>
                      )}
                      .
                    </p>
                    <div className="assignment-counts">
                      <div>
                        <strong>{club?.acceptedCount || 0}</strong>
                        <span>ACCEPTED</span>
                      </div>
                      <a
                        href={`https://leetcode.com/problems/${assignedQuestion.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}/`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Open on LeetCode <Icon name="external" size={13} />
                      </a>
                    </div>
                    {!account ? (
                      <div className="inline-callout">
                        <Icon name="lock" size={16} />
                        <span>Sign in with an approved account to submit a club solution.</span>
                        <button
                          onClick={() => {
                            setAuthMode('login');
                            setAuthOpen(true);
                          }}
                        >
                          Sign in
                        </button>
                      </div>
                    ) : submissions.some(
                        (item) => item.assignment?.dateKey === club?.assignment?.dateKey && item.status !== 'invalidated'
                      ) ? (
                      <div className="inline-callout submitted">
                        <Icon name="check" size={16} />
                        <span>
                          Your submission for today is{' '}
                          {
                            submissions.find(
                              (item) => item.assignment?.dateKey === club?.assignment?.dateKey && item.status !== 'invalidated'
                            )?.status
                          }{' '}
                          ·{' '}
                          {
                            submissions.find(
                              (item) => item.assignment?.dateKey === club?.assignment?.dateKey && item.status !== 'invalidated'
                            )?.points ?? 0
                          }{' '}
                          point(s).
                        </span>
                      </div>
                    ) : (
                      <div className="submission-box-wrap">
                        {!(isLeetcodeApproved && account?.defaultSubmissionMethod !== 'github') ? (
                          !account.githubVerified ? (
                            <div className="inline-callout">
                              <Icon name="github" size={15} />
                              <span>
                                Connect the GitHub account you want to use; its verified username will replace the signup value.
                              </span>
                              <button
                                onClick={() => {
                                  window.location.href = '/api/auth/github/start';
                                }}
                              >
                                Link GitHub
                              </button>
                            </div>
                          ) : (
                            <form className="submission-form" onSubmit={submitClubSolution}>
                              <div className="submission-form-heading">
                                <label htmlFor="commit-url">GITHUB COMMIT CODE OR FULL URL</label>
                                <button
                                  className="submission-info"
                                  type="button"
                                  aria-label="How to submit a solution"
                                  aria-expanded={submissionHelpOpen}
                                  aria-controls="submission-help"
                                  onClick={() => setSubmissionHelpOpen((open) => !open)}
                                >
                                  <Icon name="info" size={13} />
                                </button>
                              </div>
                              {submissionHelpOpen && (
                                <div className="submission-help" id="submission-help">
                                  <strong>Before you submit</strong>
                                  <ol>
                                    <li>
                                      Create or use a public repository that you own under <code>@{account.githubUsername}</code>.
                                    </li>
                                    <li>
                                      Create or update <code>{assignedQuestion.id}/solution.txt</code> (or <code>.cpp</code>,{' '}
                                      <code>.py</code>, <code>.java</code>, <code>.js</code>, <code>.c</code>) directly inside the
                                      question folder. The file can contain any language, but must have at least one byte.
                                    </li>
                                    <li>
                                      Commit and push it during today’s assignment date. The GitHub author must match your linked
                                      account; commits made in GitHub's web editor use its web-flow committer and are accepted.
                                    </li>
                                    <li>
                                      Enter either your commit code/hash (e.g. <code>76c3f95</code>) or your full commit URL (e.g.{' '}
                                      <code>
                                        https://github.com/{account.githubUsername}/YOUR-REPO/commit/FULL_SHA
                                      </code>
                                      ).
                                    </li>
                                  </ol>
                                  <p>Only the first valid submission for today earns a point. Admins can adjust points if needed.</p>
                                </div>
                              )}
                              <div className="submission-input-row">
                                <input
                                  id="commit-url"
                                  type="text"
                                  required
                                  value={commitUrl}
                                  onChange={(event) => setCommitUrl(event.target.value)}
                                  placeholder={`e.g. 76c3f95 or https://github.com/${account.githubUsername}/REPO/commit/FULL_SHA`}
                                />
                                <button className="button button-dark" disabled={submissionBusy}>
                                  {submissionBusy ? 'Verifying…' : 'Verify and submit'} <Icon name="arrow" size={13} />
                                </button>
                              </div>
                            </form>
                          )
                        ) : !account.leetcodeUsername ? (
                          <div className="inline-callout">
                            <Icon name="info" size={15} />
                            <span>
                              Your LeetCode username is not added yet. Add it in your Account profile to submit directly.
                            </span>
                            <button type="button" onClick={() => navigate('progress')}>
                              Go to Account
                            </button>
                          </div>
                        ) : (
                          <div className="leetcode-direct-box">
                            <div className="leetcode-direct-meta">
                              <span className="leetcode-user-tag">
                                <IconifyIcon icon="bxl:leetcode" width={14} height={14} />
                                LeetCode: <strong>@{account.leetcodeUsername}</strong>
                              </span>
                            </div>
                            <p>
                              Solve <strong>{assignedQuestion.title}</strong> on LeetCode under{' '}
                              <strong>@{account.leetcodeUsername}</strong> and obtain an <strong>Accepted</strong> status{' '}
                              <strong>today</strong>.<br /> Once submitted on LeetCode, click below to verify directly and award your
                              club point.
                            </p>
                            <div className="leetcode-direct-actions">
                              <button
                                type="button"
                                className="leetcode-submit-button"
                                disabled={submissionBusy}
                                onClick={submitLeetCodeSolution}
                              >
                                {submissionBusy ? (
                                  'Verifying on LeetCode…'
                                ) : (
                                  <>
                                    Verify & Submit
                                    <Icon name="arrow" size={13} />
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="no-assignment-note">
                    <p>
                      A club lead has not assigned a question for this date. Unassigned holidays and breaks are excluded from
                      punctuality calculations.
                    </p>
                  </div>
                )}
              </div>
            </section>

            <section className={`panel backlog-panel ${backlogOpen ? 'is-open' : 'is-collapsed'}`} aria-label="Missed backlog questions">
              <button
                type="button"
                className="backlog-panel-toggle"
                aria-expanded={backlogOpen}
                onClick={() => setBacklogOpen((prev) => !prev)}
              >
                <div className="backlog-toggle-left">
                  <h2>Missed Challenges</h2>
                </div>
                <div className="panel-heading-actions backlog-heading-actions">
                  <span
                    className="backlog-balance-pill"
                    title="Available recovery balance"
                  >
                    <PotionIcon size={16} />
                    <strong>{formatPotionQty(recoveryPotions)}</strong>
                  </span>
                  <Pill tone={backlogList.length ? 'amber' : 'green'}>
                    {backlogList.length ? `${backlogList.length} missed` : 'Caught up'}
                  </Pill>
                  <span className={`backlog-chevron ${backlogOpen ? 'is-open' : ''}`} aria-hidden="true">
                    <Icon name="chevron" size={14} />
                  </span>
                </div>
              </button>

              {backlogOpen && (
                <div className="backlog-panel-body">
                  <p className="backlog-rule-note">
                    <span className="backlog-rule-chunk">
                      Solve today’s challenge while you have missed questions to earn <strong>+0.5</strong>
                      <PotionIcon size={14} />
                    </span>
                    <span className="backlog-rule-sep" aria-hidden="true">·</span>
                    <span className="backlog-rule-chunk">
                      Use <strong>1</strong>
                      <PotionIcon size={14} />
                      to submit a missed question (done within 24h) for <strong>+1 normal point</strong> only.
                    </span>
                  </p>

                  {backlogList.length ? (
                    <>
                      <div className="backlog-list">
                        {visibleBacklog.map((item) => {
                          const q = byId.get(Number(item.questionId));
                          const title = q?.title || item.title || `LeetCode #${item.questionId}`;
                          const difficulty = q?.difficulty || item.difficulty || 'Medium';
                          const topic = q?.topic || item.topic || '';
                          const isExpanded = activeRecoveryId === item.id;
                          const isBusy = recoveryBusyId === item.id;
                          const leetcodeSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');

                          return (
                            <article className={`backlog-item ${isExpanded ? 'is-expanded' : ''}`} key={item.id}>
                              <div className="backlog-item-main">
                                <span className="backlog-date">
                                  {item.dateKey ? item.dateKey.split('-').slice(1).reverse().join('-') : ''}
                                </span>
                                <div className="backlog-copy">
                                  <div className="backlog-title-row">
                                    <a
                                      className="backlog-question-title"
                                      href={`https://leetcode.com/problems/${leetcodeSlug}/`}
                                      target="_blank"
                                      rel="noreferrer"
                                    >
                                      {title}
                                      <Icon name="external" size={12} />
                                    </a>
                                  </div>
                                  <div className="backlog-meta-row">
                                    <span>LC #{item.questionId}</span>
                                    {topic && <span>· {topic}</span>}
                                    <span>·</span>
                                    <span className={`difficulty ${difficulty.toLowerCase()}`}>
                                      <i />
                                      {difficulty}
                                    </span>
                                  </div>
                                </div>
                                <div className="backlog-actions">
                                  {isExpanded ? (
                                    <button
                                      type="button"
                                      className="button button-quiet backlog-action-btn"
                                      disabled={isBusy}
                                      onClick={() => toggleRecoveryDrawer(item.id)}
                                    >
                                      Cancel
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      className={`button backlog-action-btn ${canRedeemPotion ? 'button-green' : 'button-quiet'}`}
                                      disabled={!canRedeemPotion || Boolean(recoveryBusyId)}
                                      onClick={() => toggleRecoveryDrawer(item.id)}
                                      title={
                                        canRedeemPotion
                                          ? 'Spend 1 to submit this missed challenge (within 24h)'
                                          : 'Requires 1 recovery balance — earn +0.5 by solving Today’s Challenge'
                                      }
                                    >
                                      <span>{canRedeemPotion ? 'Recover' : 'Need'}</span>
                                      <PotionIcon size={14} />
                                      <span>1</span>
                                    </button>
                                  )}
                                </div>
                              </div>

                              {isExpanded && (
                                <div className="backlog-recover-drawer">
                                  {isLeetcodeApproved && account.githubVerified && (
                                    <div className="backlog-method-switch" role="group" aria-label="Submission method">
                                      <button
                                        type="button"
                                        className={`backlog-method-btn ${activeMethod === 'github' ? 'active' : ''}`}
                                        onClick={() => setRecoveryMethod('github')}
                                      >
                                        <Icon name="github" size={14} /> GitHub (24h commit)
                                      </button>
                                      <button
                                        type="button"
                                        className={`backlog-method-btn ${activeMethod === 'leetcode' ? 'active' : ''}`}
                                        onClick={() => setRecoveryMethod('leetcode')}
                                      >
                                        <Icon name="leetcode" size={14} /> LeetCode (24h accepted)
                                      </button>
                                    </div>
                                  )}

                                  {activeMethod === 'leetcode' ? (
                                    !account.leetcodeUsername ? (
                                      <div className="inline-callout">
                                        <Icon name="info" size={15} />
                                        <span>Add your LeetCode username in Account settings to submit directly.</span>
                                        <button type="button" onClick={() => navigate('progress')}>
                                          Go to Account
                                        </button>
                                      </div>
                                    ) : (
                                      <div className="backlog-leetcode-submit">
                                        <p>
                                          Solve <strong>{title}</strong> on LeetCode under <strong>@{account.leetcodeUsername}</strong>{' '}
                                          within the <strong>last 24 hours</strong>, then verify to redeem with{' '}
                                          <PotionIcon size={14} /> <strong>1</strong>.
                                        </p>
                                        <button
                                          type="button"
                                          className="leetcode-submit-button"
                                          disabled={isBusy}
                                          onClick={async () => {
                                            const ok = await recoverBacklogQuestion?.({
                                              assignmentId: item.id,
                                              method: 'leetcode',
                                            });
                                            if (ok) setActiveRecoveryId('');
                                          }}
                                        >
                                          {isBusy ? (
                                            'Verifying on LeetCode…'
                                          ) : (
                                            <>
                                              Verify & Recover <Icon name="arrow" size={13} />
                                            </>
                                          )}
                                        </button>
                                      </div>
                                    )
                                  ) : !account.githubVerified ? (
                                    <div className="inline-callout">
                                      <Icon name="github" size={15} />
                                      <span>Link your GitHub account before submitting a solution commit.</span>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          window.location.href = '/api/auth/github/start';
                                        }}
                                      >
                                        Link GitHub
                                      </button>
                                    </div>
                                  ) : (
                                    <form
                                      className="backlog-github-form"
                                      onSubmit={async (event) => {
                                        event.preventDefault();
                                        const ok = await recoverBacklogQuestion?.({
                                          assignmentId: item.id,
                                          method: 'github',
                                          commitUrl: recoveryCommitUrl,
                                        });
                                        if (ok) {
                                          setRecoveryCommitUrl('');
                                          setActiveRecoveryId('');
                                        }
                                      }}
                                    >
                                      <p className="backlog-form-hint">
                                        Commit <code>{item.questionId}/solution.txt</code> (or <code>.cpp</code>, <code>.py</code>,{' '}
                                        <code>.java</code>, <code>.js</code>, <code>.c</code>) within the <strong>last 24 hours</strong> under{' '}
                                        <code>@{account.githubUsername}</code>.
                                      </p>
                                      <div className="submission-input-row">
                                        <input
                                          type="text"
                                          required
                                          value={recoveryCommitUrl}
                                          onChange={(event) => setRecoveryCommitUrl(event.target.value)}
                                          placeholder={`e.g. 76c3f95 or https://github.com/${account.githubUsername}/REPO/commit/FULL_SHA`}
                                        />
                                        <button className="button button-dark" disabled={isBusy}>
                                          {isBusy ? 'Verifying…' : 'Verify & Recover'} <Icon name="arrow" size={13} />
                                        </button>
                                      </div>
                                    </form>
                                  )}
                                </div>
                              )}
                            </article>
                          );
                        })}
                      </div>

                      {totalBacklogPages > 1 && (
                        <div className="pagination-controls" aria-label="Backlog challenge pages">
                          <button
                            type="button"
                            className="button button-quiet"
                            disabled={safeBacklogPage <= 1}
                            onClick={() => setBacklogPage((p) => Math.max(1, p - 1))}
                          >
                            Previous
                          </button>
                          <span>
                            Page {safeBacklogPage} of {totalBacklogPages}
                          </span>
                          <button
                            type="button"
                            className="button button-quiet"
                            disabled={safeBacklogPage >= totalBacklogPages}
                            onClick={() => setBacklogPage((p) => Math.min(totalBacklogPages, p + 1))}
                          >
                            Next
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="soft-empty">
                      All past Club Challenges are completed — no missed questions in your backlog!
                    </div>
                  )}
                </div>
              )}
            </section>

            {isLeader && (
              <section className="panel leader-panel">
                <div className="panel-heading">
                  <div>
                    <h2>{editingTodayAssignment ? 'Change today’s question' : 'Publish a Question of the Day'}</h2>
                  </div>
                  <div className="panel-heading-actions">
                    <Pill tone="green">{account.role}</Pill>
                    {editingTodayAssignment && club?.assignment && (
                      <button
                        type="button"
                        className="button button-danger delete-today-btn"
                        onClick={deleteTodayAssignment}
                        disabled={assignmentBusy}
                        title="Delete today’s published question"
                      >
                        <Icon name="trash" size={13} /> <span>Delete today's question</span>
                      </button>
                    )}
                  </div>
                </div>
                <form className="publish-form" onSubmit={publishAssignment}>
                  <label>
                    <span>ASSIGNMENT DATE</span>
                    <input
                      type="date"
                      value={assignmentDate}
                      min={localDay()}
                      onChange={(event) => setAssignmentDate(event.target.value)}
                      required
                    />
                  </label>
                  <label className="wide">
                    <span>QUESTION</span>
                    <select
                      value={assignmentQuestion}
                      onChange={(event) => setAssignmentQuestion(event.target.value)}
                      required
                    >
                      <option value="">Choose from the 220 question curriculum</option>
                      {questions.map((question) => (
                        <option key={question.id} value={question.id}>
                          Day {String(question.day).padStart(3, '0')} · LC {question.id} · {question.title}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    className="button button-green"
                    disabled={
                      assignmentBusy ||
                      !assignmentQuestion ||
                      (editingTodayAssignment &&
                        assignmentDate === localDay() &&
                        Number(assignmentQuestion) === Number(club?.assignment?.questionId)) ||
                      (!editingTodayAssignment && history.some((item) => item.dateKey === assignmentDate))
                    }
                  >
                    {assignmentBusy
                      ? 'Saving…'
                      : editingTodayAssignment && assignmentDate === localDay()
                      ? 'Replace today’s question'
                      : 'Publish assignment'}{' '}
                    <Icon name="arrow" size={14} />
                  </button>
                </form>
                <p className="helper-copy">
                  {editingTodayAssignment && assignmentDate === localDay()
                    ? 'Changing today’s question invalidates existing submissions, removes their points, and lets members submit the corrected question.'
                    : history.some((item) => item.dateKey === assignmentDate)
                    ? 'A question is already published for this date.'
                    : 'Publish at most one question per date. Leave holidays and breaks unassigned.'}
                </p>
              </section>
            )}

            {isLeader && (
              <section className="panel moderation-tools-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Today's Explainer</h2>
                  </div>
                  <div className="panel-heading-actions">
                    {!club?.assignment?.explainer && (
                      <>
                        <button
                          type="button"
                          className="button button-green pick-explainer-head-btn"
                          onClick={handlePickRandomExplainer}
                          disabled={!club?.assignment || pickExplainerBusy}
                          title="Select an explainer for today's question via Randomized Round Robin"
                        >
                          <IconifyIcon icon="andrsrxn:eye-scan" width={14} height={14} />{' '}
                          <span>Pick Explainer</span>
                        </button>
                        <button
                          type="button"
                          className="button button-quiet pick-custom-head-btn"
                          onClick={openRepickModal}
                          disabled={!club?.assignment || pickExplainerBusy}
                          title="Manually select an explainer from the 2nd-year cohort"
                        >
                          <Icon name="users" size={13} /> <span>Custom Pick</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {club?.assignment?.explainer && (
                  <div
                    className="explainer-locked-banner is-clickable"
                    role="button"
                    tabIndex={0}
                    title="View today's selected explainer share card"
                    aria-label={`View share card for ${club.assignment.explainer.name}`}
                    onClick={() => {
                      if (!pickExplainerBusy && club?.assignment) {
                        handlePickRandomExplainer();
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (!pickExplainerBusy && club?.assignment) {
                          handlePickRandomExplainer();
                        }
                      }
                    }}
                  >
                    <div className="explainer-banner-info">
                      <MemberAvatar person={club.assignment.explainer} label="" />
                      <div>
                        <div className="explainer-banner-badge">
                          <IconifyIcon icon="andrsrxn:eye-scan" width={13} height={13} /> TODAY'S SELECTED EXPLAINER
                        </div>
                        <strong>{club.assignment.explainer.name}</strong>
                        <p>
                          {club.assignment.explainer.department} · {studyYearLabel(club.assignment.explainer.studyYear)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="button button-quiet repick-banner-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        openRepickModal();
                      }}
                      disabled={pickExplainerBusy}
                      title="Re-pick another explainer and restore current member's turn"
                    >
                      <IconifyIcon icon="charm:refresh" width={14} height={14} /> <span>Re-pick</span>
                    </button>
                  </div>
                )}

                {pending.length > 0 && (
                  <div className="moderation-subsection">
                    <div className="moderation-subheading">
                      <strong>Pending review ({pending.length})</strong>
                    </div>
                    <div className="review-list">
                      {pending.map((item) => (
                        <article className="review-item" key={item.id}>
                          <div>
                            <strong>
                              {item.member?.name || 'Member'}{' '}
                              <span>· Club Department: {item.member?.department || '—'}</span>
                            </strong>
                            <p>
                              {item.assignment?.dateKey} · LC {item.assignment?.questionId} · {item.assignment?.question}
                            </p>
                            <div className="review-evidence">
                              {item.verifiedPusher ? (
                                <Pill tone="green">PUSH VERIFIED</Pill>
                              ) : (
                                <Pill tone="amber">COMMIT LINK ONLY</Pill>
                              )}
                              <a href={item.commitUrl} target="_blank" rel="noreferrer">
                                Review commit <Icon name="external" size={13} />
                              </a>
                            </div>
                          </div>
                          <div className="review-actions">
                            <button
                              className="button button-quiet"
                              disabled={memberBusy === item.id}
                              onClick={() => review(item, 'rejected')}
                            >
                              Decline
                            </button>
                            <button
                              className="button button-green"
                              disabled={memberBusy === item.id}
                              onClick={() => review(item, 'accepted')}
                            >
                              Accept <Icon name="check" size={14} />
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                    {pendingPagination.totalPages > 1 && (
                      <div className="pagination-controls">
                        <button
                          className="button button-quiet"
                          disabled={pendingBusy || pendingPagination.page <= 1}
                          onClick={() => refreshPendingSubmissions(pendingPagination.page - 1)}
                        >
                          {pendingBusy ? (
                            <>
                              <IconifyIcon icon="charm:refresh" width={13} height={13} className="spin-icon" /> Previous
                            </>
                          ) : (
                            'Previous'
                          )}
                        </button>
                        <span>
                          Page {pendingPagination.page} of {pendingPagination.totalPages}
                        </span>
                        <button
                          className="button button-quiet"
                          disabled={pendingBusy || pendingPagination.page >= pendingPagination.totalPages}
                          onClick={() => refreshPendingSubmissions(pendingPagination.page + 1)}
                        >
                          {pendingBusy ? (
                            <>
                              <IconifyIcon icon="charm:refresh" width={13} height={13} className="spin-icon" /> Next
                            </>
                          ) : (
                            'Next'
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </section>
            )}

            {/* <section className="panel history-panel">
              <div className="panel-heading">
                <div>
                  <h2>Published days</h2>
                </div>
                <span className="micro-count">{historyPagination.total}</span>
              </div>
              {history.length ? (
                <>
                  <div className="history-list">
                    {history.map((item) => {
                      const question = byId.get(Number(item.questionId));
                      const completed = Boolean(clubLocked[item.questionId] || clubActivity[item.questionId]);
                      return (
                        <div className={`history-row ${completed ? 'is-club-complete' : ''}`} key={item.id}>
                          <span className="history-date">
                            {item.dateKey ? item.dateKey.split('-').slice(1).reverse().join('-') : ''}
                          </span>
                          <span className="history-title">
                            {question?.title || `LeetCode #${item.questionId}`}
                          </span>
                          <span className="history-mark">
                            {completed && (
                              <span className="history-club-check" title="Completed in a Club Challenge">
                                <Icon name="check" size={13} />
                              </span>
                            )}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="pagination-controls" aria-label="Assignment log pages">
                    <button
                      className="button button-quiet"
                      disabled={historyBusy || historyPagination.page <= 1}
                      onClick={() => loadHistoryPage(historyPagination.page - 1)}
                    >
                      {historyBusy ? (
                        <>
                          <IconifyIcon icon="charm:refresh" width={13} height={13} className="spin-icon" /> Previous
                        </>
                      ) : (
                        'Previous'
                      )}
                    </button>
                    <span>
                      Page {historyPagination.page} of {historyPagination.totalPages}
                    </span>
                    <button
                      className="button button-quiet"
                      disabled={historyBusy || historyPagination.page >= historyPagination.totalPages}
                      onClick={() => loadHistoryPage(historyPagination.page + 1)}
                    >
                      {historyBusy ? (
                        <>
                          <IconifyIcon icon="charm:refresh" width={13} height={13} className="spin-icon" /> Next
                        </>
                      ) : (
                        'Next'
                      )}
                    </button>
                  </div>
                </>
              ) : (
                <div className="soft-empty">No questions have been assigned yet.</div>
              )}
            </section> */}
          </div>

          <aside className="club-side-column">
            <section className="panel leaderboard-panel">
              <div className="panel-heading">
                <div>
                  <h2>
                    <Icon name="trophy" size={18} /> Leaderboard
                  </h2>
                </div>
                <div className="panel-heading-actions">
                  <button
                    type="button"
                    className="button button-quiet blaze-points-trigger"
                    onClick={() => onOpenBlazeModal?.()}
                    title="View Blaze Points"
                    aria-label="View Blaze Points"
                  >
                    <IconifyIcon icon="at-icons:fire" width={17} height={17} />
                   
                  </button>
                  <button
                    type="button"
                    className="button button-quiet leaderboard-refresh-btn"
                    onClick={refreshLeaderboardData}
                    disabled={refreshingLeaderboard}
                    title="Refresh leaderboard"
                    aria-label="Refresh leaderboard"
                  >
                    <IconifyIcon
                      icon="charm:refresh"
                      width={16}
                      height={16}
                      className={refreshingLeaderboard ? 'spin-icon' : ''}
                    />
                  </button>
                </div>
              </div>

              <div className="leaderboard-scope-toggle">
                <button
                  type="button"
                  className={`scope-toggle-btn ${leaderboardScope === 'daily' ? 'active' : ''}`}
                  onClick={() => setLeaderboardScope('daily')}
                >
                  Daily
                </button>
                <button
                  type="button"
                  className={`scope-toggle-btn ${leaderboardScope === 'overall' ? 'active' : ''}`}
                  onClick={() => setLeaderboardScope('overall')}
                >
                  Overall
                </button>
              </div>

              {leaderboardScope === 'daily' ? (() => {
                const dailyEntries = club?.dailyLeaderboard || [];
                const userDailyRank = account
                  ? (() => {
                      const idx = dailyEntries.findIndex(
                        (p) =>
                          (p.userId && p.userId === account.id) ||
                          (account.githubUsername &&
                            p.githubUsername?.toLowerCase() === account.githubUsername?.toLowerCase())
                      );
                      return idx !== -1 ? idx + 1 : null;
                    })()
                  : null;
                return (
                <>
                  <p className="leaderboard-note">
                    {account && (
                      <span className="user-rank-highlight" title="Your current daily club rank">
                        Your rank: <strong>#{userDailyRank ?? '—'}</strong>
                      </span>
                    )}
                  </p>
                  {dailyEntries.length ? (
                    <>
                      <LeaderboardPodium
                        entries={club.dailyLeaderboard}
                        ariaLabel="Top three daily performers"
                        canOpenSolution={isAdmin || isLeader}
                      />
                      <div className="leaderboard-list">
                        {club.dailyLeaderboard.slice(3).map((person, index) => {
                          const rank = index + 4;
                          const submittedTimeStr = person.submittedAt
                            ? new Date(person.submittedAt).toLocaleTimeString('en-GB', {
                                hour: '2-digit',
                                minute: '2-digit',
                                timeZone: 'Asia/Kolkata',
                              }) + ' IST'
                            : '';
                          const { targetUrl, isLeetCode } = getDailySolutionLink(person);

                          return (
                            <div
                              className="leaderboard-row daily-leaderboard-row"
                              key={`${person.userId || person.name}:${rank}`}
                            >
                              <span className="rank">{String(rank).padStart(2, '0')}</span>
                              <MemberAvatar person={person} label="" />
                              <div className="leader-person">
                                <strong>
                                  {(isAdmin || isLeader) && targetUrl ? (
                                    <span
                                      className="leader-person-clickable"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        window.open(targetUrl, '_blank', 'noopener,noreferrer');
                                      }}
                                      title={
                                        isLeetCode
                                          ? `Open ${person.name}'s LeetCode profile`
                                          : `Open ${person.name}'s verified GitHub commit`
                                      }
                                    >
                                      {person.name}
                                    </span>
                                  ) : (
                                    person.name
                                  )}
                                </strong>
                                <span>
                                  {person.department || 'Club Member'}
                                  {submittedTimeStr ? ` · ${submittedTimeStr}` : ''}
                                </span>
                              </div>
                              <div className="daily-leader-actions">
                                {(person.blaze !== undefined || person.aura !== undefined) && (
                                  <span className="daily-aura-badge" title="Daily Blaze earned">
                                    <IconifyIcon icon="at-icons:fire" width={12} height={12} />{' '}
                                    {person.blaze ?? person.aura}
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  ) : (
                    <div className="soft-empty">
                      {!club?.assignment
                        ? 'No Question of the Day published for today.'
                        : 'No accepted solutions submitted for today yet. Be the first to solve!'}
                    </div>
                  )}
                </>
                );
              })() : (() => {
                const visibleLeaderboard =
                  leaderboardPagination.page === 1 ? leaderboard.slice(3) : leaderboard;
                const userOverallRank =
                  currentUserRank ||
                  (account
                    ? (() => {
                        const idx = leaderboard.findIndex(
                          (p) =>
                            (p.userId && p.userId === account.id) ||
                            (account.githubUsername &&
                              p.githubUsername?.toLowerCase() === account.githubUsername?.toLowerCase())
                        );
                        if (idx !== -1)
                          return (leaderboardPagination.page - 1) * leaderboardPagination.pageSize + idx + 1;
                        return null;
                      })()
                    : null);
                return (
                  <>
                    <p className="leaderboard-note">
                      {account && (
                        <span className="user-rank-highlight" title="Your current overall club rank">
                          Your rank: <strong>#{userOverallRank ?? '—'}</strong>
                        </span>
                      )}
                    </p>
                    {leaderboard.length ? (
                      <>
                        {leaderboardPagination.page === 1 && (
                          <LeaderboardPodium
                            entries={leaderboard}
                            ariaLabel="Top three overall performers"
                          />
                        )}
                        <div className="leaderboard-list">
                          {visibleLeaderboard.map((person, index) => {
                            const rank =
                              (leaderboardPagination.page - 1) * leaderboardPagination.pageSize +
                              index +
                              (leaderboardPagination.page === 1 ? 4 : 1);
                            return (
                              <div
                                className="leaderboard-row"
                                key={`${person.githubUsername || person.name}:${rank}`}
                              >
                                <span className="rank">{String(rank).padStart(2, '0')}</span>
                                <MemberAvatar person={person} label="" />
                                <div className="leader-person">
                                  <strong>
                                    {person.name}
                                    {person.role === 'admin' && (
                                      <span className="admin-verified-badge" title="Administrator">
                                        <IconifyIcon icon="codicon:verified" width={16} height={16} />
                                      </span>
                                    )}
                                  </strong>
                                  <span>
                                    {person.department} · {person.punctuality}% punctuality
                                  </span>
                                </div>
                                <div className="leader-score-cell">
                                  {person.blaze !== undefined || person.aura !== undefined ? (
                                    <span className="daily-aura-badge overall-blaze-badge" title="Total Blaze points">
                                      <IconifyIcon icon="at-icons:fire" width={12} height={12} />
                                      <span className="blaze-digits">{person.blaze ?? person.aura}</span>
                                    </span>
                                  ) : (
                                    <span className="overall-blaze-placeholder" aria-hidden="true" />
                                  )}
                                  <span className="leader-score overall-normal-score" title="Curriculum points">
                                    {person.points ?? 0} pts
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        <div className="pagination-controls" aria-label="Leaderboard pages">
                          <button
                            className="button button-quiet"
                            disabled={leaderboardBusy || leaderboardPagination.page <= 1}
                            onClick={() => loadLeaderboardPage(leaderboardPagination.page - 1)}
                          >
                            {leaderboardBusy ? (
                              <>
                                <IconifyIcon icon="charm:refresh" width={13} height={13} className="spin-icon" /> Previous
                              </>
                            ) : (
                              'Previous'
                            )}
                          </button>
                          <span>
                            Page {leaderboardPagination.page} of {leaderboardPagination.totalPages}
                          </span>
                          <button
                            className="button button-quiet"
                            disabled={leaderboardBusy || leaderboardPagination.page >= leaderboardPagination.totalPages}
                            onClick={() => loadLeaderboardPage(leaderboardPagination.page + 1)}
                          >
                            {leaderboardBusy ? (
                              <>
                                <IconifyIcon icon="charm:refresh" width={13} height={13} className="spin-icon" /> Next
                              </>
                            ) : (
                              'Next'
                            )}
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="soft-empty">No scored club submissions yet. Be first to get on the board.</div>
                    )}
                  </>
                );
              })()}
            </section>
          </aside>
        </div>
      ) : (
        <div className="library-locked panel">
          <span className="prompt-icon">
            <Icon name="lock" size={23} />
          </span>
          <div>
            <h2>Sign in to view club questions and activity.</h2>
            <p>Approved club members can view the current assignment, history, and standings.</p>
          </div>
          <button
            className="button button-dark"
            onClick={() => {
              setAuthMode('login');
              setAuthOpen(true);
            }}
          >
            Sign in <Icon name="arrow" size={14} />
          </button>
        </div>
      )}
      <footer className="site-footer">
        <span>DSAvation</span>
        <span>Technovation – The Networking Club</span>
      </footer>
    </main>
  );
}
