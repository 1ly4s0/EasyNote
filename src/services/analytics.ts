import firebase from '@react-native-firebase/app';
import firebaseAnalytics from '@react-native-firebase/analytics';

const analyticsInstance = firebaseAnalytics();

const analytics = {
  async init(): Promise<void> {
    await analyticsInstance.setAnalyticsCollectionEnabled(true);
  },

  async logAppOpen(): Promise<void> {
    await analyticsInstance.logAppOpen();
  },

  async logNoteCreate(): Promise<void> {
    await analyticsInstance.logEvent('note_create');
  },

  async logNoteEdit(noteId: string): Promise<void> {
    await analyticsInstance.logEvent('note_edit', {note_id: noteId});
  },

  async logNoteDelete(noteId: string): Promise<void> {
    await analyticsInstance.logEvent('note_delete', {note_id: noteId});
  },

  async logNotePin(noteId: string, pinned: boolean): Promise<void> {
    await analyticsInstance.logEvent('note_pin', {
      note_id: noteId,
      is_pinned: pinned,
    });
  },

  async logNoteLock(noteId: string, locked: boolean): Promise<void> {
    await analyticsInstance.logEvent('note_lock', {
      note_id: noteId,
      is_locked: locked,
    });
  },

  async logOnboardingComplete(): Promise<void> {
    await analyticsInstance.logEvent('onboarding_complete');
  },

  async logTermsAccepted(): Promise<void> {
    await analyticsInstance.logEvent('terms_accepted');
  },

  async logSearch(query: string): Promise<void> {
    await analyticsInstance.logSearch({search_term: query});
  },

  async logScreenView(screenName: string): Promise<void> {
    await analyticsInstance.logScreenView({
      screen_name: screenName,
      screen_class: screenName,
    });
  },
};

export default analytics;
