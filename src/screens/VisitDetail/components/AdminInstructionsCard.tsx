import React from 'react';
import { View } from 'react-native';
import { FileText } from 'lucide-react-native';
import { Colors } from '../../../theme';
import { styles } from '../styles';
import { AppText } from '../../../components/common';

interface Props {
  instructions?: string;
}

export const AdminInstructionsCard: React.FC<Props> = ({ instructions }) => {
  if (!instructions) {
    return null;
  }

  return (
    <View style={styles.sectionCard}>
      <View style={styles.sectionTitleRow}>
        <View style={styles.sectionTitleIconBox}>
          <FileText size={15} color={Colors.primary} strokeWidth={2.3} />
        </View>
        <AppText style={styles.sectionTitle}>Branch Admin Instructions</AppText>
      </View>

      <View style={styles.instructionsContainer}>
        <AppText style={styles.instructionsText}>{instructions}</AppText>
      </View>
    </View>
  );
};
