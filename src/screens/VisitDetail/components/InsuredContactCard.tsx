import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { User, Phone, MessageSquare } from 'lucide-react-native';
import { VisitItem } from '../../../types/schedule';
import { Colors } from '../../../theme';
import { styles } from '../styles';
import { AppText } from '../../../components/common';

interface Props {
  visit: VisitItem;
  onCall: (phone?: string) => void;
  onSendSMS: (phone?: string) => void;
}

export const InsuredContactCard: React.FC<Props> = ({ visit, onCall, onSendSMS }) => {
  return (
    <View style={styles.sectionCard}>
      <View style={styles.sectionTitleRow}>
        <View style={styles.sectionTitleIconBox}>
          <User size={15} color={Colors.primary} strokeWidth={2.3} />
        </View>
        <AppText style={styles.sectionTitle}>Insured Customer</AppText>
      </View>

      <View style={styles.insuredBody}>
        <View style={styles.insuredDetails}>
          <AppText style={styles.insuredName}>{visit.insuredName}</AppText>
          <AppText style={styles.insuredPhone}>{visit.insuredPhone}</AppText>
        </View>

        {/* 1-Tap Quick Action Buttons */}
        <View style={styles.insuredActionsRow}>
          <TouchableOpacity
            style={styles.callActionButton}
            onPress={() => onCall(visit.insuredPhone)}
            activeOpacity={0.8}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Phone size={13} color="#FFFFFF" strokeWidth={2.3} />
            <AppText style={styles.callActionButtonText}>Call</AppText>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.smsActionButton}
            onPress={() => onSendSMS(visit.insuredPhone)}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <MessageSquare size={13} color="#0284C7" strokeWidth={2.3} />
            <AppText style={styles.smsActionButtonText}>SMS</AppText>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};
