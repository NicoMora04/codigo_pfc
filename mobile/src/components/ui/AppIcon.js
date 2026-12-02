import React from 'react';

import Ionicons from '@expo/vector-icons/Ionicons';

import {
  colors,
} from '../../theme';

export default function AppIcon({

  name,

  size = 24,

  color = colors.text,

  style,

  ...rest

}) {

  return (

    <Ionicons

      accessible={false}

      {...rest}

      name={name}

      size={size}

      color={color}

      style={style}

    />

  );

}