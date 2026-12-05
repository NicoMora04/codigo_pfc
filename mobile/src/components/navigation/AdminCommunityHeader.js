import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import AppText from '../ui/AppText';

import AppIcon from '../ui/AppIcon';
import ScreenHeader from '../ui/ScreenHeader';

import adminHeaderStyles
  from '../../theme/adminHeaderStyles';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import {
  colors,
  spacing,
} from '../../theme';

// ======================================================
// ENCABEZADO DE COMUNIDAD ADMINISTRATIVA
// MEJORAS UI/UX - ACTIVIDAD 4.2
// ======================================================

export default function AdminCommunityHeader({

  activeTab = 'ORGANIZACIONES',

  onOrganizaciones,

  onVoluntarios,

  onConfiguracion,

}) {

  const tabs = [

    {

      id: 'ORGANIZACIONES',

      label: 'Organizaciones',

      icon: 'business-outline',

      onPress: onOrganizaciones,

    },

    {

      id: 'VOLUNTARIOS',

      label: 'Voluntarios',

      icon: 'people-outline',

      onPress: onVoluntarios,

    },

  ];


  return (

    <View style={styles.container}>

   {/* ENCABEZADO PRINCIPAL */}

<ScreenHeader

  title="Comunidad"

  subtitle="Administrá los integrantes de la plataforma."

  variant="light"

  layout="compact"

  showDivider={false}

  style={adminHeaderStyles.container}

  contentStyle={adminHeaderStyles.content}

  titleStyle={adminHeaderStyles.title}

  subtitleStyle={adminHeaderStyles.subtitle}

/>


      {/* ============================================== */}
      {/* PESTAÑAS PRINCIPALES */}
      {/* ============================================== */}

      <View

        accessibilityRole="tablist"

        style={styles.tabs}

      >

        {tabs.map(tab => {

          const active =
            activeTab === tab.id;

          return (

            <AnimatedPressable

              key={tab.id}

              onPress={tab.onPress}

              accessibilityRole="tab"

              accessibilityState={{
                selected: active,
              }}

              accessibilityLabel={tab.label}

              scaleTo={0.98}

              style={[

                styles.tab,

                active &&
                  styles.activeTab,

              ]}

            >

              <AppIcon

                name={tab.icon}

                size={19}

                color={

                  active
                    ? colors.primary
                    : colors.textSecondary

                }

              />


              <AppText

                variant="body"

                color={

                  active
                    ? colors.primary
                    : colors.textSecondary

                }

                style={[

                  styles.tabLabel,

                  active &&
                    styles.activeTabLabel,

                ]}

              >

                {tab.label}

              </AppText>

            </AnimatedPressable>

          );

        })}

      </View>

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    width: '100%',

    backgroundColor: colors.background,

  },


  tabs: {

    flexDirection: 'row',

    paddingHorizontal: 16,

    borderBottomWidth: 1,

    borderBottomColor: colors.divider,

  },


  tab: {

    flex: 1,

    minWidth: 0,

    minHeight: 48,

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    gap: spacing.xs,

    borderBottomWidth: 3,

    borderBottomColor: 'transparent',

  },


  activeTab: {

    borderBottomColor: colors.primary,

  },


  tabLabel: {

    fontSize: 13,

    flexShrink: 1,

  },


  activeTabLabel: {

    fontWeight: '600',

  },

});