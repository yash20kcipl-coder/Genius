import React from 'react';
import { View } from 'react-native';
import { scheduleStyles, getStatusDotColor } from '../styles';
import { AppText } from '../../../components/common';

export const VisitStatusLegend: React.FC = () => {
  return (
    <View style={scheduleStyles.legendBar}>
      <View style={scheduleStyles.legendItem}>
        <View style={[scheduleStyles.legendDot, { backgroundColor: getStatusDotColor('completed') }]} />
        <AppText style={scheduleStyles.legendText}>Completed</AppText>
      </View>

      <View style={scheduleStyles.legendItem}>
        <View style={[scheduleStyles.legendDot, { backgroundColor: getStatusDotColor('on_time') }]} />
        <AppText style={scheduleStyles.legendText}>On Time</AppText>
      </View>

      <View style={scheduleStyles.legendItem}>
        <View style={[scheduleStyles.legendDot, { backgroundColor: getStatusDotColor('at_risk') }]} />
        <AppText style={scheduleStyles.legendText}>At Risk</AppText>
      </View>

      <View style={scheduleStyles.legendItem}>
        <View style={[scheduleStyles.legendDot, { backgroundColor: getStatusDotColor('overdue') }]} />
        <AppText style={scheduleStyles.legendText}>Overdue</AppText>
      </View>

      <View style={scheduleStyles.legendItem}>
        <View style={[scheduleStyles.legendDot, { backgroundColor: getStatusDotColor('upcoming') }]} />
        <AppText style={scheduleStyles.legendText}>Upcoming</AppText>
      </View>
    </View>
  );
};
