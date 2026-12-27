import React, { useId } from "react";
import Modal from "../ui/Modal";
import ConsentForm from "./ConsentForm";
import type { ConsentPurpose } from "../../services/consents";

/** The consent form as a dialog, for actions started outside the chat. */
const ConsentDialog: React.FC<{
  purpose: ConsentPurpose;
  onDone: () => void;
  onClose: () => void;
}> = ({ purpose, onDone, onClose }) => {
  const titleId = useId();
  return (
    <Modal
      onClose={onClose}
      labelledBy={titleId}
      panelClassName="w-full max-w-md max-h-[90vh] overflow-y-auto p-6 bg-background border border-white/10 rounded-lg"
    >
      <ConsentForm
        purpose={purpose}
        titleId={titleId}
        onDone={onDone}
        onDecline={onClose}
      />
    </Modal>
  );
};

export default ConsentDialog;
