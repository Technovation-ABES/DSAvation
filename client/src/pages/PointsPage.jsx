
import React from 'react';
import { PotionIcon } from '../components/common/PotionIcon.jsx';
import './PointsPage.css';

const difficultyRules = [
  { name: 'Easy', base: 150, color: 'easy' },
  { name: 'Medium', base: 200, color: 'medium' },
  { name: 'Hard', base: 250, color: 'hard' },
];

function PointsPage() {
  return (
    <main className="points-page">

      {/* HERO */}
      <section className="points-hero">
        <div className="points-hero-icon">🔥</div>

        <h1>
          Points <span>&</span> Blaze
        </h1>

        <p>
          Every submission counts. Every explanation matters.
          Understand how you earn points and build your Blaze.
        </p>
      </section>

      {/* NORMAL POINTS */}
      <section className="points-section">
        <div className="points-section-heading">
          <span>01</span>
          <div>
            <h2>Normal Points</h2>
            <p>Your daily consistency builds your score.</p>
          </div>
        </div>

        <div className="points-overview">
          <article className="points-card normal-card">
            <div className="points-card-icon">🎯</div>
            <h2>Daily Question Submission</h2>
            <div className="points-value">+1 Point</div>
            <p>
              Every successful daily question submission earns
              one Normal Point.
            </p>
          </article>

          <article className="points-card">
            <div className="points-card-icon">🔥</div>
            <h2>Blaze Points</h2>
            <div className="points-value">Tie Breaker</div>
            <p>
              Blaze Points are used to break ties between members
              having equal Normal Points on the leaderboard.
            </p>
          </article>
        </div>
      </section>

      {/* SOLVING REWARDS */}
      <section className="points-section">
        <div className="points-section-heading">
          <span>02</span>
          <div>
            <h2>Blaze Points – Solving Rewards</h2>
            <p>
              Your solving rank determines your Blaze reward.
              Higher difficulty means higher rewards.
            </p>
          </div>
        </div>

        <div className="difficulty-grid">
          {difficultyRules.map((rule) => (
            <article className="difficulty-card" key={rule.name}>
              <h3>{rule.name}</h3>

              <div className="difficulty-base">
                +{rule.base}
              </div>

              <strong>Blaze Points</strong>
              <small>Reward for Rank 1</small>

              <div className="difficulty-divider" />

              <div className="rank-examples">
                {[0, 1, 2, 3].map((index) => (
                  <span key={index}>
                    Rank {index + 1}
                    <strong>
                      {rule.base - index * 5}
                    </strong>
                  </span>
                ))}
              </div>

              <p>
                Each subsequent rank receives 5 fewer Blaze Points.
              </p>
            </article>
          ))}
        </div>

        <div className="points-note">
          <strong>Important:</strong> Only successful submissions
          count towards solving rankings and rewards.
        </div>
      </section>

      {/* ASSIGNED EXPLAINER DAY */}
      <section className="points-section">
        <div className="points-section-heading">
          <span>03</span>
          <div>
            <h2>Assigned Explainer Day</h2>
            <p>
              Randomly assigned members are responsible for
              explaining the day's question.
            </p>
          </div>
        </div>

        <div className="explainer-grid">
          <article className="explainer-card">
            <div className="explainer-symbol">🎤</div>
            <h3>Successful Explanation</h3>
            <strong>No Deduction</strong>
            <p>
              If the assigned member successfully explains the
              question, no Blaze Points are deducted.
            </p>
          </article>

          <article className="explainer-card">
            <div className="explainer-symbol">⚠️</div>
            <h3>Unable to Explain</h3>
            <strong>-50 Blaze</strong>
            <p>
              If the assigned member cannot explain the question,
              50 Blaze Points are deducted.
            </p>
          </article>
        </div>

        <div className="points-example">
          <h3>What happens if the assigned member fails?</h3>

          <div className="optional-grid">
            <article className="optional-card">
              <div>🙋</div>
              <h3>A Volunteer Steps Up</h3>
              <strong>+100 Blaze</strong>
              <p>
                A volunteer who successfully explains the question
                earns 100 Blaze Points.
              </p>
            </article>

            <article className="optional-card">
              <div>🎲</div>
              <h3>No Volunteer Available</h3>
              <strong>+50 Blaze</strong>
              <p>
                A random member is selected. Successful explanation
                earns 50 Blaze Points.
              </p>
            </article>
          </div>

          <div className="points-note">
            If the randomly selected replacement member also fails,
            another random member is selected. A successful
            replacement explanation earns 50 Blaze Points.
            Replacement explainers receive no deductions.
          </div>
        </div>

        <div className="points-note">
          <strong>Explanation Format:</strong> Only audio or video
          explanations are accepted on assigned explainer days.
          Text explanations are not accepted.
        </div>
      </section>

      {/* FESTIVAL HOLIDAYS */}
      <section className="points-section">
        <div className="points-section-heading">
          <span>04</span>
          <div>
            <h2>Non-Assigned Days & Festival Holidays</h2>
            <p>
              Explanations are optional on these days.
              Share your knowledge and earn extra Blaze.
            </p>
          </div>
        </div>

        <div className="optional-grid">
          <article className="optional-card">
            <div>🎥</div>
            <h3>Audio / Video</h3>
            <strong>+100 Blaze</strong>
            <p>
              Share your explanation through an audio or video
              submission.
            </p>
          </article>

          <article className="optional-card">
            <div>💬</div>
            <h3>Text / Chat</h3>
            <strong>+50 Blaze</strong>
            <p>
              Share your explanation through text or chat.
            </p>
          </article>
        </div>
      </section>

      {/* RECOVERY POTIONS */}
      <section className="points-section">
        <div className="points-section-heading">
          <span>05</span>
          <div>
            <h2>Recovery Potions</h2>
            <p>
              Catch up on missed daily challenges without losing your leaderboard momentum.
            </p>
          </div>
        </div>

        <div className="optional-grid">
          <article className="optional-card potion-info-card">
            <div className="points-card-icon">
              <PotionIcon size={30} />
            </div>
            <h3>Earn While Clearing Backlog</h3>
            <strong className="potion-inline-stat">
              <PotionIcon size={18} /> +0.5
            </strong>
            <p>
              When you have at least one missed past challenge, solving Today&apos;s
              Question of the Day awards <strong>+0.5</strong> toward your Recovery Potion
              balance.
            </p>
          </article>

          <article className="optional-card potion-info-card">
            <div className="points-card-icon">
              <PotionIcon size={30} />
            </div>
            <h3>Recover a Missed Question</h3>
            <strong className="potion-inline-stat">
              <PotionIcon size={18} /> 1 = +1 Point
            </strong>
            <p>
              Use <strong>1</strong> to unlock and submit a missed challenge completed
              within the <strong>last 24 hours</strong> (GitHub or LeetCode). It grants
              <strong> +1 Normal Point</strong> without affecting Blaze or punctuality.
            </p>
          </article>
        </div>

        <div className="points-note">
          <strong>Note:</strong> Recovery Potions are only awarded when you have
          at least one missed question in <strong>Missed Challenges</strong> on the
          Club Challenge page.
        </div>
      </section>

      {/* FOOTER */}
      <footer className="points-footer">
        <span>🔥</span>
        <h2>Solve. Explain. Earn. Climb the Leaderboard.</h2>
        <p>Consistency is the real achievement.</p>
      </footer>

    </main>
  );
}

export default PointsPage;
