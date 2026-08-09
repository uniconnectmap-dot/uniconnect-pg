import React from "react";
import ModalShell from "./ModalShell";

const UniversityModal = ({ show, onHide, content }) => {
  if (!content) return null;
  const facts = [
    { label: "Fee / year", value: content.fee },
    { label: "Application fee", value: content.applicationfee },
    { label: "Courses offered", value: content.courses, span: true },
  ].filter((f) => f.value);

  return (
    <ModalShell
      show={show}
      onHide={onHide}
      eyebrow="University"
      title={content.name}
      footer={
        content.link ? (
          <a className="btn btn-primary btn-sm" href={content.link} target="_blank" rel="noreferrer">
            Visit program page ↗
          </a>
        ) : null
      }
    >
      {content.about && <p className="uni-about">{content.about}</p>}
      {facts.length > 0 && (
        <dl className="uni-facts">
          {facts.map((f) => (
            <div key={f.label} className={`fact${f.span ? " span-all" : ""}`}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </ModalShell>
  );
};

export default UniversityModal;
