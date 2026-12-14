import { StyleSheet } from 'react-native';
import { Colors, Fonts, FontSizes } from '../../../theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  content: {
    flex: 1,
    paddingTop: 80,
    paddingHorizontal: 24,
  },
  heading: {
    fontSize: FontSizes.display,
    fontFamily: Fonts.bold,
    color: Colors.text,
    textAlign: 'center',
    lineHeight: 30,
    marginTop: 24,
    marginBottom: 8,
  },
  subheading: {
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 36,
  },
  formContainer: {
    gap: 8,
  },
  label: {
    fontSize: FontSizes.md,
    marginBottom: 5,
    color: Colors.text,
    fontFamily: Fonts.semiBold,
  },
  required: {
    color: Colors.danger,
  },
  input: {
    flex: 1,
    paddingHorizontal: 16,
    fontSize: FontSizes.md,
    color: Colors.text,
  },
  bottomContainer: {
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border || '#E5E7EB',
  },
  dividerText: {
    paddingHorizontal: 12,
    fontSize: FontSizes.md,
    color: Colors.textSecondary || '#6B7280',
    fontFamily: Fonts.medium,
  },
  microsoftButton: {
    gap: 12,
    minHeight: 56,
    borderWidth: 1,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: Colors.border,
    backgroundColor: Colors.white,
  },
  microsoftButtonText: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.semiBold,
    color: '#1F2937',
  },
});

export default styles;
