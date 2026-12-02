import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import {
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import BottomNavItem
  from './BottomNavItem';

import {

  colors,

  spacing,

  shadows,

  dimensions,

} from '../../theme';


export default function BottomNavigation({

  items = [],

  activeItem,

  style,

}) {

  const insets = useSafeAreaInsets();


  return (

    <View

      style={[

        styles.container,

        {

          paddingBottom: Math.max(
            insets.bottom,
            spacing.xs
          ),

        },

        style,

      ]}

    >

      <View

        accessibilityRole="tablist"

        style={styles.itemsContainer}

      >

        {items.map((item) => (

          <BottomNavItem

            key={item.id}

            label={item.label}

            icon={item.icon}

            activeIcon={item.activeIcon}

            active={activeItem === item.id}

            onPress={item.onPress}

            disabled={
              item.disabled ||
              typeof item.onPress !== 'function'
            }

          />

        ))}

      </View>

    </View>

  );

}


const styles = StyleSheet.create({

  container: {

    width: '100%',

    backgroundColor: colors.surface,

    borderTopWidth: 1,

    borderTopColor: colors.divider,

    paddingTop: spacing.xxs,

    ...shadows.bottomNavigation,

  },

  itemsContainer: {

    width: '100%',

    maxWidth: dimensions.contentMaxWidth,

    minHeight: dimensions.bottomNavHeight,

    alignSelf: 'center',

    flexDirection: 'row',

    alignItems: 'stretch',

    paddingHorizontal: spacing.xxs,

  },

});