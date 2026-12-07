import React from 'react';
import BottomNavigation from './navigation/BottomNavigation';

export default function OrganizacionBottomNav({ opcionActiva, onInicio, onMisOportunidades, onDonaciones, onEstadisticas, onMiOrganizacion }) {
  const items = [
    { id: 'INICIO', label: 'Inicio', icon: 'home-outline', activeIcon: 'home', onPress: onInicio },
    { id: 'OPORTUNIDADES', label: 'Oportunidades', icon: 'clipboard-outline', activeIcon: 'clipboard', onPress: onMisOportunidades },
    { id: 'DONACIONES', label: 'Donaciones', icon: 'gift-outline', activeIcon: 'gift', onPress: onDonaciones },
    { id: 'ESTADISTICAS', label: 'Estadísticas', icon: 'bar-chart-outline', activeIcon: 'bar-chart', onPress: onEstadisticas },
    { id: 'ORGANIZACION', label: 'Organización', icon: 'business-outline', activeIcon: 'business', onPress: onMiOrganizacion },
  ];
  return <BottomNavigation items={items} activeItem={opcionActiva} />;
}
