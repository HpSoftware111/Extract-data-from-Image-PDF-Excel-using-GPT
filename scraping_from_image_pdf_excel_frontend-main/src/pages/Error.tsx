import React from 'react';
import { type Any } from '../types';

function Error({ code = '' }: Any) {
  return <h2>Error {code}</h2>;
}

export default Error;
