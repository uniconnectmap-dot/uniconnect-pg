import React from "react";
import ModalShell from "./ModalShell";

const StateModal = ({ show, onHide, content }) => {
  const stateName = content?.name;
  if (!stateName) return null;

  // Virginia's source file carries a typo in its name
  const pdfFileName =
    stateName === "Virginia" ? "Virginia app contert.pdf" : `${stateName} app content.pdf`;
  const pdfPath = `/USA_States_app content/${pdfFileName}`;

  return (
    <ModalShell
      show={show}
      onHide={onHide}
      eyebrow="State guide"
      title={stateName}
      wide
      bodyClassName="state-modal-body"
      footer={
        <a className="btn btn-ghost btn-sm" href={pdfPath} target="_blank" rel="noreferrer">
          Open the PDF in a new tab ↗
        </a>
      }
    >
      <iframe
        src={`${pdfPath}#toolbar=0&navpanes=0&scrollbar=1&view=FitH`}
        title={`${stateName} information`}
        className="embedded-pdf"
      />
    </ModalShell>
  );
};

export default StateModal;
