import React, { forwardRef } from 'react';
import { SwipeExcludedScrollView } from '../navigation/SwipeGestureExclusion';
import { horizontalEdgeStyles } from '../../utils/horizontalEdgeScrollUtils';

// Sin una View adicional: conserva el responder nativo, la ref y los eventos.
// inset representa el margen lateral que ya existe en el contenedor padre.
const HorizontalEdgeScroll = forwardRef(function HorizontalEdgeScroll({
  inset = 0,
  style,
  contentContainerStyle,
  ...props
}, ref) {
  const { viewport, content } = horizontalEdgeStyles(inset);

  return (
    <SwipeExcludedScrollView
      {...props}
      ref={ref}
      horizontal
      style={[style, viewport]}
      contentContainerStyle={[contentContainerStyle, content]}
    />
  );
});

export default HorizontalEdgeScroll;
