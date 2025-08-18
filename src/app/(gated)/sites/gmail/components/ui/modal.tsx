import {
  createContext,
  FC,
  MouseEvent,
  ReactNode,
  use,
  useCallback,
  useMemo,
  useState,
  memo,
  ComponentProps,
} from "react";
import { cn } from "@/lib/utils/classname";

export type ModalState = {
  modalChildren: ReactNode;
  openModal: (modalChildren: ReactNode) => void;
  closeModal: () => void;
};

export const ModalContext = createContext<ModalState>({
  modalChildren: null,
  openModal: () => {},
  closeModal: () => {},
});

type ModalProviderProps = {
  children: ReactNode;
};

export const ModalProvider: FC<ModalProviderProps> = memo(
  function ModalProvider({ children }) {
    const [modalChildren, setModalChildren] = useState<ReactNode>(null);

    const openModal = useCallback((modalChildren: ReactNode) => {
      setModalChildren(modalChildren);
    }, []);

    const closeModal = useCallback(() => {
      setModalChildren(null);
    }, []);

    const value = useMemo(
      () => ({
        modalChildren,
        openModal,
        closeModal,
      }),
      [modalChildren, openModal, closeModal],
    );

    return (
      <ModalContext.Provider value={value}>
        {children}
        <Modal />
      </ModalContext.Provider>
    );
  },
);

const Modal: FC = memo(function Modal() {
  const { modalChildren, closeModal } = use(ModalContext);

  const onOverlayClick = useCallback(
    (e: MouseEvent) => {
      if (e.target === e.currentTarget) {
        closeModal();
      }
    },
    [closeModal],
  );

  if (!modalChildren) {
    return null;
  }

  return (
    <div
      onClick={onOverlayClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
    >
      {modalChildren}
    </div>
  );
});

export const ModalContainer: FC<ComponentProps<`div`>> = memo(
  function ModalContainer({ className, ...rest }) {
    return (
      <div
        className={cn(
          "relative flex flex-col gap-4 rounded-3xl bg-white p-6",
          className,
        )}
        {...rest}
      />
    );
  },
);

export const ModalTitle: FC<ComponentProps<`div`>> = memo(function ModalTitle({
  className,
  ...rest
}) {
  return <div className={cn("text-2xl font-medium", className)} {...rest} />;
});

export const ModalDescription: FC<ComponentProps<`div`>> = memo(
  function ModalDescription({ className, ...rest }) {
    return (
      <div
        className={cn("text-sm font-medium text-[rgb(68,71,70)]", className)}
        {...rest}
      />
    );
  },
);

export const ModalActions: FC<ComponentProps<`div`>> = memo(
  function ModalActions({ className, ...rest }) {
    return (
      <div
        className={cn(
          "mt-2 flex items-center justify-end gap-2 font-medium",
          className,
        )}
        {...rest}
      />
    );
  },
);
