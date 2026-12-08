import React from 'react';
import { Icon } from '../components/common/Icon.jsx';
import { Pill } from '../components/common/Pill.jsx';
import { MemberAvatar } from '../components/common/MemberAvatar.jsx';
import { HeroFactBanner } from '../components/home/HeroFactBanner.jsx';
import { SolvedHeatmapCard } from '../components/home/SolvedHeatmapCard.jsx';
import { QuestionActionsGuide } from '../components/home/QuestionActionsGuide.jsx';
import { QuestionRow } from '../components/home/QuestionRow.jsx';
import { QUESTIONS_PER_PAGE } from '../data/constants.js';

export function HomePage({
  account,
  assignedQuestion,
  club,
  navigate,
  solvedCount,
  personalStreak = { current: 0, best: 0 },
  setAuthMode,
  setAuthOpen,
  allQuestions,
  visibleQuestions,
  query,
  setQuery,
  topic,
  setTopic,
  topics,
  difficulty,
  setDifficulty,
  structure,
  setStructure,
  structures,
  pattern,
  setPattern,
  patterns,
  sort,
  setSort,
  paginatedQuestions,
  progress,
  clubLocked,
  handleSolve,
  clearFilters,
  totalQuestionPages,
  safeQuestionPage,
  setQuestionPage,
}) {
  const hour = new Date().getHours();
  const timeGreeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const displayName = account
    ? (account.name?.trim().split(' ')[0] || 'Coder')
    : '';

  return (
    <main className="content-shell home-page">
      <section className="welcome-row home-welcome-row">
        <div className="welcome-hero-lead">
          <div className="hero-mascot-wrapper">
            <img src="/technovation-mascot.webp" alt="Technovation Club Mascot" className="hero-mascot-img" />
          </div>
          <div className="hero-content hero-greeting">
            <div className="hero-time-pill">
              <Icon name={hour >= 17 || hour < 6 ? 'moon' : 'sun'} size={13} />
              <span>{account ? timeGreeting : 'Welcome'}</span>
            </div>
            {account ? (
              <>
                <h1 className="hero-greeting-title">
                  Hey, <em>{displayName}</em>
                </h1>
                <HeroFactBanner questions={allQuestions} />
              </>
            ) : (
              <>
                <h1 className="hero-greeting-title">
                  Welcome to <em>DSAvation</em>
                </h1>
                <HeroFactBanner questions={allQuestions} />
              </>
            )}
          </div>
        </div>

        <article className="overview-card today-card hero-qotd-card">
          <div className="card-fluid-mesh" aria-hidden="true">
            <span className="fluid-blob fluid-blob-1" />
            <span className="fluid-blob fluid-blob-2" />
            <span className="fluid-blob fluid-blob-3" />
            <span className="fluid-shimmer-sweep" />
          </div>
          <div className="today-card-content">
            <div className="card-kicker">
              <span className="live-dot" />
              <span>QUESTION OF THE DAY</span>
            </div>
            {!account ? (
              <div className="empty-assignment">
                <h2>Sign in to view today’s question</h2>
                <p>Approved members can see the daily question and track their practice.</p>
              </div>
            ) : assignedQuestion ? (
              <>
                <div className="today-date">
                  <span>
                    {club?.assignment?.dateKey ? club.assignment.dateKey.split('-').reverse().join('-') : ''}
                  </span>
                  <span className="date-sep">·</span>
                  <span className="topic-name">{assignedQuestion.topic}</span>
                </div>
                <h2>{assignedQuestion.title}</h2>
                <div className="today-details">
                  <Pill tone={assignedQuestion.difficulty.toLowerCase()}>{assignedQuestion.difficulty}</Pill>
                  <span className="meta-badge">LeetCode #{assignedQuestion.id}</span>
                  <span className="meta-badge">Day {assignedQuestion.day} / 220</span>
                </div>
                <div className="club-participation">
                  <button className="challenge-link-btn" onClick={() => navigate('club')}>
                    View challenge <Icon name="arrow" size={13} />
                  </button>
                </div>
              </>
            ) : (
              <div className="empty-assignment">
                <h2>No question assigned today</h2>
                <p>
                  Club leads can publish the next Question of the Day. Holidays and break days do not count as missed practice.
                </p>
              </div>
            )}
          </div>
        </article>
      </section>

      <section className="overview-grid" aria-label="Club and personal overview">
        <SolvedHeatmapCard
          account={account}
          progress={progress}
          solvedCount={solvedCount}
        />
        <article className="overview-card personal-card">
          <div className="card-kicker">YOUR PRIVATE TRACKER</div>

          <div className="personal-hero-row">
            <div className="personal-stat">
              <strong>{account ? solvedCount : '—'}</strong>
              <span>
                <b>{account ? `${Math.round((solvedCount / 220) * 100)}%` : 'Personal'}</b>
                <br />
                {account ? 'of 220 tracked' : 'progress stays private'}
              </span>
            </div>

            <div
              className={`personal-flame-badge ${account && (solvedCount > 0 || personalStreak.current > 0) ? 'is-lit' : 'is-idle'}`}
              title={account ? `${personalStreak.current} day personal streak` : 'Sign in to ignite your streak'}
            >
              <img src="/streak-flame.png" alt="Practice streak flame" className="personal-flame-img" />
              <div className="personal-streak-meta">
                <strong>{account ? personalStreak.current : 0}</strong>
                <span>{account && personalStreak.current === 1 ? 'day streak' : 'days streak'}</span>
              </div>
            </div>
          </div>

          <div className="personal-track" aria-hidden="true">
            <i
              style={{
                width: `${account ? Math.min(100, (solvedCount / 220) * 100) : 0}%`,
                minWidth: account && solvedCount > 0 ? '10px' : '0px',
              }}
            />
          </div>

          <p>
            {account
              ? 'Manual checkmarks stay visible only to you and never add club points.'
              : 'Sign in to save which questions you have solved.'}
          </p>

          <div className="personal-card-foot">
            <button
              className="text-button"
              onClick={() => {
                if (!account) {
                  setAuthMode('login');
                  setAuthOpen(true);
                  return;
                }
                navigate('activity');
              }}
            >
              {account ? 'View activity' : 'Sign in to track'} <Icon name="arrow" size={14} />
            </button>
            {account && (
              <span className="personal-best-pill" title="Longest personal solve streak">
                Best streak: {personalStreak.best}d
              </span>
            )}
          </div>
        </article>
        <article className="overview-card community-card">
          <div className="card-kicker">
            <Icon name="users" size={14} /> CLUB PARTICIPATION
          </div>
          <div className="community-figure">
            <strong>{club?.acceptedCount || 0}</strong>
            <span>members accepted today</span>
          </div>
          {club?.participants?.length ? (
            <div className="participant-list">
              {club.participants.slice(0, 3).map((person, idx, arr) => (
                <span className="participant" key={`${person.githubUsername}-${person.name}`}>
                  <MemberAvatar person={person} label="" />
                  <span className="participant-name">{person.name.split(' ')[0]}</span>
                  {idx === arr.length - 1 && club.participants.length > 3 && (
                    <span className="participant-more">+{club.participants.length - 3}</span>
                  )}
                </span>
              ))}
            </div>
          ) : (
            <p className="privacy-note">
              Approved members with accepted club submissions appear here; personal checkmarks stay private.
            </p>
          )}
          <button className="text-button" onClick={() => navigate('club')}>
            See the scoreboard <Icon name="arrow" size={14} />
          </button>
        </article>
      </section>

      {!account && (
        <section className="library-locked panel">
          <div>
            <h2>
              Sign in to access the curriculum<span>.</span>
            </h2>
            <p>Question titles, patterns, and solution notes are available to approved members.</p>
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
        </section>
      )}

      {account && (
        <section className="library-section" id="library">
          <div className="section-heading">
            <div>
              <h2>
                Find your next rep<span>.</span>
              </h2>
            </div>
            <span className="question-total">
              {visibleQuestions.length} <i>/</i> 220 QUESTIONS
            </span>
          </div>
          <div className="filter-bar">
            <label className="search-input">
              <Icon name="search" size={16} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search a title, pattern, algorithm or LC number"
              />
              <kbd>/</kbd>
            </label>
            <label className="filter-select">
              <span>TOPIC</span>
              <select value={topic} onChange={(event) => setTopic(event.target.value)}>
                <option>All topics</option>
                {topics.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="filter-select">
              <span>LEVEL</span>
              <select value={difficulty} onChange={(event) => setDifficulty(event.target.value)}>
                <option>Any level</option>
                {['Easy', 'Medium', 'Hard'].map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="filter-select">
              <span>DATA STRUCTURE</span>
              <select value={structure} onChange={(event) => setStructure(event.target.value)}>
                <option>Any data structure</option>
                {structures.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="filter-select">
              <span>PATTERN</span>
              <select value={pattern} onChange={(event) => setPattern(event.target.value)}>
                <option>Any pattern</option>
                {patterns.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <button
              className="sort-button"
              onClick={() => setSort((current) => (current === 'day' ? 'title' : 'day'))}
            >
              Sort: {sort === 'day' ? 'Day' : 'Title'} ↕
            </button>
          </div>
          <QuestionActionsGuide />
          {visibleQuestions.length ? (() => {
            const midpoint = Math.ceil(paginatedQuestions.length / 2);
            const leftColumn = paginatedQuestions.slice(0, midpoint);
            const rightColumn = paginatedQuestions.slice(midpoint);
            const renderRow = (question, idx) => (
              <QuestionRow
                key={question.id}
                question={question}
                displayNumber={(safeQuestionPage - 1) * QUESTIONS_PER_PAGE + idx + 1}
                solved={Boolean(progress[question.id] || clubLocked[question.id])}
                solvedAt={progress[question.id]}
                locked={Boolean(clubLocked[question.id])}
                onSolve={handleSolve}
              />
            );
            return (
              <div className="question-columns">
                <div className="question-list">
                  {leftColumn.map((question, index) => renderRow(question, index))}
                </div>
                {rightColumn.length > 0 && (
                  <div className="question-list">
                    {rightColumn.map((question, index) => renderRow(question, midpoint + index))}
                  </div>
                )}
              </div>
            );
          })() : (
            <div className="no-results">
              <span>⌕</span>
              <strong>No questions match those filters.</strong>
              <p>Try a different topic, level, or keyword.</p>
              <button onClick={clearFilters}>Reset filters</button>
            </div>
          )}
          {visibleQuestions.length > 0 && totalQuestionPages > 1 && (
            <div className="pagination-controls" aria-label="Question library pages">
              <button
                type="button"
                className="button button-quiet"
                disabled={safeQuestionPage <= 1}
                onClick={() => {
                  setQuestionPage((p) => Math.max(1, p - 1));
                  document.getElementById('library')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Previous
              </button>
              <span>
                Page {safeQuestionPage} of {totalQuestionPages} · {visibleQuestions.length} questions
              </span>
              <button
                type="button"
                className="button button-quiet"
                disabled={safeQuestionPage >= totalQuestionPages}
                onClick={() => {
                  setQuestionPage((p) => Math.min(totalQuestionPages, p + 1));
                  document.getElementById('library')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Next
              </button>
            </div>
          )}
        </section>
      )}
      <footer className="site-footer">
        <span>DSAvation</span>
        <span>Technovation – The Networking Club</span>
      </footer>
    </main>
  );
}

