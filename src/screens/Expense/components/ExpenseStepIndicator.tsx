import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Check } from 'lucide-react-native';
import { Colors, Spacing, Fonts, FontSizes } from '../../../theme';
import { AppText } from '../../../components/common';

interface ExpenseStepIndicatorProps {
  currentStep: number;
  totalSteps: number;
  stepTitles: string[];
}

export const ExpenseStepIndicator: React.FC<ExpenseStepIndicatorProps> = ({
  currentStep,
  totalSteps,
  stepTitles,
}) => {
  const currentTitle = stepTitles[currentStep - 1] || '';

  return (
    <View style={styles.container}>
      <View style={styles.stepsRow}>
        {Array.from({ length: totalSteps }).map((_, idx) => {
          const stepNumber = idx + 1;
          const isCompleted = stepNumber < currentStep;
          const isActive = stepNumber === currentStep;

          return (
            <React.Fragment key={stepNumber}>
              {idx > 0 && (
                <View
                  style={[
                    styles.connectorLine,
                    stepNumber <= currentStep && styles.connectorLineActive,
                  ]}
                />
              )}
              <View
                style={[
                  styles.stepBadge,
                  isActive && styles.stepBadgeActive,
                  isCompleted && styles.stepBadgeCompleted,
                ]}
              >
                {isCompleted ? (
                  <Check size={12} color="#FFFFFF" strokeWidth={3} />
                ) : (
                  <AppText
                    style={[
                      styles.stepNumberText,
                      isActive && styles.stepNumberTextActive,
                    ]}
                  >
                    {stepNumber}
                  </AppText>
                )}
              </View>
            </React.Fragment>
          );
        })}
      </View>

      <View style={styles.titleContainer}>
        <AppText style={styles.stepCounterText}>
          STEP {currentStep} OF {totalSteps}
        </AppText>
        <AppText style={styles.stepTitleText}>{currentTitle}</AppText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.lg,
    paddingTop: 12,
    paddingBottom: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E2E8F0',
  },
  stepsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  connectorLine: {
    width: 36,
    height: 2,
    backgroundColor: '#E2E8F0',
    marginHorizontal: 4,
    borderRadius: 1,
  },
  connectorLineActive: {
    backgroundColor: Colors.primary,
  },
  stepBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBadgeActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  stepBadgeCompleted: {
    backgroundColor: '#16A34A',
    borderColor: '#16A34A',
  },
  stepNumberText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#64748B',
  },
  stepNumberTextActive: {
    color: '#FFFFFF',
  },
  titleContainer: {
    alignItems: 'center',
    marginTop: 8,
  },
  stepCounterText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.extraBold,
    color: '#94A3B8',
    letterSpacing: 0.8,
  },
  stepTitleText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#1E293B',
    marginTop: 2,
  },
});
