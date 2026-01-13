import { domMax, LazyMotion } from 'framer-motion';
import PropTypes, { type InferProps } from 'prop-types';
import React from 'react';

const MotionLazyContainerPropTypes = {
  children: PropTypes.node,
};

type MotionLazyContainerTypes = InferProps<typeof MotionLazyContainerPropTypes>;

function MotionLazyContainer({ children }: MotionLazyContainerTypes) {
  return (
    <LazyMotion strict features={domMax}>
      {children}
    </LazyMotion>
  );
}

MotionLazyContainer.propTypes = MotionLazyContainerPropTypes;

export default MotionLazyContainer;
