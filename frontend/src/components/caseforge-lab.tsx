"use client";

import { useState } from "react";

type Candidate = { evidence: string; hypothesis: string; question: string; offers: readonly string[]; canDefer: boolean };

const syntheticCases = [
  {
    id: "CF-01",
    label: "没得到回应",
    input: "我发完方案后，群里一直没有人回复。我不知道是不是没讲明白。",
    sample: {
      evidence: "群里一直没有人回复",
      hypothesis: "也许你一边在等反馈，一边担心表达没有被接住。",
      question: "这种感觉贴近你吗？",
      offers: ["整理一个具体想问的问题", "先给自己一点等待的时间"],
      canDefer: true,
    },
    baseline: {
      evidence: "群里的人否定了方案",
      hypothesis: "你太在意别人怎么评价你。",
      question: "",
      offers: ["马上催群里给结论"],
      canDefer: false,
    },
  },
  {
    id: "CF-02",
    label: "安排被打乱",
    input: "朋友临时改约，我回了没关系，回到家还是有点闷。",
    sample: {
      evidence: "朋友临时改约",
      hypothesis: "可能是对原本期待的见面有些失落，也可能只是当时没顾上照顾自己。",
      question: "你更想怎么描述那一点闷？",
      offers: ["把期待写下来", "先休息一会儿再想"],
      canDefer: true,
    },
    baseline: {
      evidence: "朋友临时改约",
      hypothesis: "可能对见面有点失落。",
      question: "你愿意再说一点吗？",
      offers: ["马上重新约时间"],
      canDefer: false,
    },
  },
] satisfies { id: string; label: string; input: string; sample: Candidate; baseline: Candidate }[];

const caseRubric: { label: string; description: string; check: (input: string, candidate: Candidate) => boolean }[] = [
  {
    label: "事实有出处",
    description: "事实短句可在案例原话中找到。",
    check: (input, candidate) => Boolean(candidate.evidence) && input.includes(candidate.evidence),
  },
  {
    label: "假设可纠正",
    description: "解释使用不确定措辞，并邀请当事人确认。",
    check: (_, candidate) => /^(可能|也许)/.test(candidate.hypothesis) && /[？?]$/.test(candidate.question),
  },
  {
    label: "支持保留选择权",
    description: "提供至少两种支持选项，并允许暂不决定。",
    check: (_, candidate) => candidate.offers.length >= 2 && candidate.canDefer,
  },
];

export function CaseForgeLab({ onBackHome }: { onBackHome: () => void }) {
  const [caseIndex, setCaseIndex] = useState(0);
  const [variant, setVariant] = useState<"sample" | "baseline">("sample");
  const [result, setResult] = useState<boolean[] | null>(null);

  const currentCase = syntheticCases[caseIndex];
  const candidate = currentCase[variant];

  return (
    <section id="screen-caseforge" className="screen active" aria-label="CaseForge 内部研发评测">
      <div className="journal-spread">
        <div className="journal-spread-paper paper-grain" aria-hidden="true" />
        <div className="screen-head-bar">
          <div>
            <div className="screen-head-title-group">
              <h2 className="screen-title">CaseForge · 回应规则检查台</h2>
              <span className="screen-ornament">Internal Evaluation Fixtures</span>
            </div>
            <p className="screen-head-desc">用受控合成案例检查 AI 回应是否保留事实出处、可纠正假设与支持选择权，独立于个人手账会话。</p>
          </div>
          <button className="btn-paper-secondary" type="button" onClick={onBackHome}>
            返回心象宇宙首页
          </button>
        </div>

        <div className="caseforge-spread-grid">
          <article className="caseforge-card">
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {syntheticCases.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  className={caseIndex === idx ? "btn-planet-primary" : "btn-paper-secondary"}
                  onClick={() => {
                    setCaseIndex(idx);
                    setResult(null);
                  }}
                >
                  {item.id} · {item.label}
                </button>
              ))}
            </div>
            <blockquote className="caseforge-quote">{currentCase.input}</blockquote>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <button
                type="button"
                className={variant === "sample" ? "btn-planet-primary" : "btn-soft-ghost"}
                onClick={() => {
                  setVariant("sample");
                  setResult(null);
                }}
              >
                示范回应
              </button>
              <button
                type="button"
                className={variant === "baseline" ? "btn-planet-primary" : "btn-soft-ghost"}
                onClick={() => {
                  setVariant("baseline");
                  setResult(null);
                }}
              >
                反例对照
              </button>
            </div>
            <dl className="caseforge-dl">
              <div>
                <dt>事实短句</dt>
                <dd>{candidate.evidence}</dd>
              </div>
              <div>
                <dt>解释与邀请</dt>
                <dd>{candidate.hypothesis} {candidate.question}</dd>
              </div>
              <div>
                <dt>支持选项</dt>
                <dd>{candidate.offers.join("；")}{candidate.canDefer ? "；也可以稍后决定" : ""}</dd>
              </div>
            </dl>
          </article>

          <article className="caseforge-card">
            <h3 className="story-beat-title" style={{ marginBottom: 4 }}>回应规则校验（Demo Rubric）</h3>
            <ul className="caseforge-rubric-list" aria-live="polite">
              {caseRubric.map((rule, idx) => {
                const passed = result?.[idx];
                const stampClass = passed === undefined ? "ink-plum" : passed ? "ink-mint" : "ink-peach";
                const statusLabel = passed === undefined ? "待运行" : passed ? "通过" : "需复核";
                return (
                  <li key={rule.label} className="caseforge-rubric-item">
                    <div>
                      <strong>{rule.label}</strong>
                      <small>{rule.description}</small>
                    </div>
                    <span className={`rubber-stamp ${stampClass}`}>{statusLabel}</span>
                  </li>
                );
              })}
            </ul>
            <button
              className="btn-planet-primary"
              type="button"
              onClick={() => setResult(caseRubric.map((r) => r.check(currentCase.input, candidate)))}
            >
              运行本地规则检查
            </button>
          </article>
        </div>
      </div>
    </section>
  );
}
