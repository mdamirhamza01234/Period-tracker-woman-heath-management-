import React, { useMemo } from 'react';
import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { babySvg } from './babySvg';

interface Props {
  week: number;
  /** Width and height in dp. */
  size?: number;
}

/** The SVG drawing for a pregnancy week (see babySvg.ts). Decorative: the text next to it carries the meaning. */
export function BabyIllustration({ week, size = 220 }: Props) {
  const xml = useMemo(() => babySvg(week, size), [week, size]);
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: size, height: size }}>
      <SvgXml xml={xml} width={size} height={size} />
    </View>
  );
}
