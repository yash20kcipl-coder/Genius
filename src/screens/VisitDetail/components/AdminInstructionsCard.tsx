import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { ChevronDown, ChevronUp, FileText } from 'lucide-react-native';
import { Colors, Fonts, FontSizes } from '../../../theme';
import { styles } from '../styles';
import { AppText, SectionCard } from '../../../components/common';

interface Props {
  instructions?: string;
}

export const AdminInstructionsCard: React.FC<Props> = ({ instructions }) => {
  const [expanded, setExpanded] = useState(false);

  if (!instructions) {
    return null;
  }

  return (
    <SectionCard style={localStyles.card}>
      <TouchableOpacity
        style={localStyles.headerRow}
        onPress={() => setExpanded((prev) => !prev)}
        activeOpacity={0.75}
      >
        <View style={localStyles.leftGroup}>
          <View style={styles.sectionTitleIconBox}>
            <FileText size={15} color={Colors.primary} strokeWidth={2.2} />
          </View>
          <AppText style={localStyles.title}>Branch Admin Instructions</AppText>
        </View>
        {expanded ? (
          <ChevronUp size={18} color="#64748B" strokeWidth={2.2} />
        ) : (
          <ChevronDown size={18} color="#64748B" strokeWidth={2.2} />
        )}
      </TouchableOpacity>

      {expanded && (
        <View style={localStyles.body}>
          <AppText style={localStyles.instructionsText}>{instructions}</AppText>
        </View>
      )}
    </SectionCard>
  );
};

const localStyles = StyleSheet.create({
  card: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 0,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  leftGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#0F172A',
  },
  body: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  instructionsText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.regular,
    color: '#475569',
    lineHeight: 19,
  },
});
