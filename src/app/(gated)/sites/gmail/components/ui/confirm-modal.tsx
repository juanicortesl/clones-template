import { FC, use } from "react";
import {
  ModalActions,
  ModalContainer,
  ModalContext,
  ModalDescription,
  ModalTitle,
} from "./modal";
import { Button } from "./button";

type ConfirmModalProps = {
  title: string;
  description: string;
  onConfirm?: () => void;
  showCancel?: boolean;
};

export const ConfirmModal: FC<ConfirmModalProps> = ({
  title,
  description,
  onConfirm,
  showCancel = false,
}) => {
  const { closeModal } = use(ModalContext);
  return (
    <ModalContainer className="max-w-[560px]">
      <ModalTitle>{title}</ModalTitle>
      <ModalDescription>{description}</ModalDescription>

      <ModalActions>
        {showCancel && (
          <Button variant="ghost-primary" className="px-4" onClick={closeModal}>
            Cancel
          </Button>
        )}
        <Button
          variant="solid"
          onClick={() => {
            onConfirm?.();
            closeModal();
          }}
        >
          OK
        </Button>
      </ModalActions>
    </ModalContainer>
  );
};
