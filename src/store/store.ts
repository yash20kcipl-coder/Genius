import { LOG_OUT } from './reducers/auth';
import authReducer from './reducers/auth';
import expenseReducer from './reducers/expense';
import journeyReducer from './reducers/journey';
import scheduleReducer from './reducers/schedule';
import { thunk, ThunkDispatch } from 'redux-thunk';
import dashboardReducer from './reducers/dashboard';
import assignmentReducer from './reducers/assignment';
import mockSurveyorReducer from './reducers/mockSurveyor';
import { persistStore, persistReducer } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createStore, applyMiddleware, combineReducers, UnknownAction } from 'redux';

const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['auth', 'assignment', 'dashboard', 'schedule', 'expense', 'journey'],
};

const authPersistConfig = {
  key: 'auth',
  storage: AsyncStorage,
  blacklist: ['updateState'],
};

const dashboardPersistConfig = {
  key: 'dashboard',
  storage: AsyncStorage,
  blacklist: ['loading', 'isSyncing'],
};

const assignmentPersistConfig = {
  key: 'assignment',
  storage: AsyncStorage,
  blacklist: ['loading'],
};

const schedulePersistConfig = {
  key: 'schedule',
  storage: AsyncStorage,
  blacklist: ['loading'],
};

const journeyPersistConfig = {
  key: 'journey',
  storage: AsyncStorage,
  blacklist: ['loading'],
};

const appReducer = combineReducers({
  journey: persistReducer(journeyPersistConfig as any, journeyReducer as any) as typeof journeyReducer,
  expense: expenseReducer,
  mockSurveyor: mockSurveyorReducer,
  auth: persistReducer(authPersistConfig as any, authReducer as any) as typeof authReducer,
  schedule: persistReducer(schedulePersistConfig as any, scheduleReducer as any) as typeof scheduleReducer,
  dashboard: persistReducer(dashboardPersistConfig as any, dashboardReducer as any) as typeof dashboardReducer,
  assignment: persistReducer(assignmentPersistConfig as any, assignmentReducer as any) as typeof assignmentReducer,
});

const rootReducer = (state: ReturnType<typeof appReducer> | undefined, action: UnknownAction) => {
  if (action.type === LOG_OUT) {
    return appReducer(undefined, action);
  }
  return appReducer(state, action);
};

const persistedReducer = persistReducer<ReturnType<typeof rootReducer>>(
  persistConfig as any,
  rootReducer as any
);
const store = createStore(persistedReducer, applyMiddleware(thunk as any));
const persistor = persistStore(store);

export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = ThunkDispatch<RootState, unknown, UnknownAction>;

export { store, persistor };
