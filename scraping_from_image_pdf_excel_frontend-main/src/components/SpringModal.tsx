import * as React from 'react';
import Modal from '@mui/material/Modal';
import { useSpring, animated } from '@react-spring/web';

interface FadeProps {
  children: React.ReactElement;
  in?: boolean;
  onClick?: any;
  onEnter?: (node: HTMLElement, isAppearing: boolean) => void;
  onExited?: (node: HTMLElement, isAppearing: boolean) => void;
  ownerState?: any;
}

const Fade = React.forwardRef<HTMLDivElement, FadeProps>(function Fade(props, ref) {
  const {
    children,
    in: open,
    onClick,
    onEnter,
    onExited,
    ...other
  } = props;

  const style = useSpring({
    from: { opacity: 0 },
    to: { opacity: open ? 1 : 0 },
    onStart: () => {
      if (open && onEnter) {
        onEnter(null as any, true);
      }
    },
    onRest: () => {
      if (!open && onExited) {
        onExited(null as any, true);
      }
    },
  });

  return (
    <animated.div ref={ref} style={style} {...other}>
      {React.cloneElement(children, { onClick })}
    </animated.div>
  );
});

interface modalProps {
  open: boolean;
  handleClose: () => void;
  modalContent: any;
}

const SpringModal: React.FC<modalProps> = (props) => {
  const { open, handleClose, modalContent } = props;


  const modalRef = React.useRef<HTMLDivElement>(null);
  return (
    <div>
      <Modal
        open={open}
        onClose={handleClose}
        closeAfterTransition
        disableEnforceFocus
        disableEscapeKeyDown
        disableAutoFocus
        hideBackdrop
        slotProps={{
          backdrop: {
            sx: {
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              backdropFilter: 'none',
            },
          },
        }}
        sx={{
          backdropFilter: 'none !important',
          '& .MuiModal-root': {
            backdropFilter: 'none',
          },
          '&.MuiBackdrop-invisible': {
            backgroundColor: 'transparent',
            backdropFilter: 'none',
          },
          zIndex: 1300,
          '& .MuiBox-root': { zIndex: 1301 },
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
          <Fade in={open}>
            <div ref={modalRef} onClick={(e) => e.stopPropagation()}>
              {modalContent}
            </div>
          </Fade>
        </div>
      </Modal>
    </div>
  );
};

export default SpringModal;
