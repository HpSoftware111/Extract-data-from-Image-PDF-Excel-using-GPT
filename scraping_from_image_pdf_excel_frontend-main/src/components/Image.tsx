import React from 'react';

type Props = {
  source: any;
  classes?: string;
  alt?: string
};

function Image({ source, classes = ' h-6 w-6 object-contain', alt = "img" }: Props) {
  return <img src={source} alt={alt} className={`${classes}`} />;
}

export default Image;
