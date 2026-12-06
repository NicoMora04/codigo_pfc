import React, { forwardRef } from 'react';
import { Modal } from 'react-native';
import useTabActive from './TabActivityContext';
// Los Modal de React Native son superficies nativas: pointerEvents del
// panel no basta para ocultarlos. Sólo la pestaña activa puede mostrarlos.
export default forwardRef(function TabScopedModal({ visible = true, ...props }, ref) {
  const active = useTabActive();
  return <Modal {...props} ref={ref} visible={active && visible} />;
});
