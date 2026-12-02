import React from 'react';

import {
  Text,
} from 'react-native';

import {
  colors,
  typography,
} from '../../theme';

export default function AppText({

  children,

  variant = 'body',

  color = colors.text,

  align,

  style,

  ...rest

}) {

  const selectedTypography =

    typography[variant] ||

    typography.body;

  return (

    <Text

      {...rest}

      style={[

        selectedTypography,

        {
          color,
        },

        align
          ? {
              textAlign: align,
            }
          : null,

        style,

      ]}

    >

      {children}

    </Text>

  );

}