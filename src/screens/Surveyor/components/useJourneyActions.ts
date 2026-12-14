import {
  initJourneysAction,
  startJourneyAction,
  stopJourneyAction,
  fetchAllJourneysAction,
  saveJourneyAction,
} from '../../../store/actions/journey';
import {
  formatDistance,
  getLiveJourneyLocation,
  getPathDistanceKm,
  getVehicleModeLabel,
  requestLocationPermission,
  TravelVehicleMode,
} from '../../../utils/locationHelper';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { showToast } from '../../../store/actions/toast';
import { AppDispatch, RootState } from '../../../store/store';
import { JourneyItem } from '../../../store/reducers/journey';

/**
 * Shared state and handlers for starting, stopping, and listing journeys for a GR number.
 */
export const useJourneyActions = (grNo: string, surveyId?: number) => {
  const dispatch = useDispatch<AppDispatch>();
  const [locating, setLocating] = useState(false);
  const [vehicleModalVisible, setVehicleModalVisible] = useState(false);
  const [permissionModalVisible, setPermissionModalVisible] = useState(false);
  const [vehicleMode, setVehicleMode] = useState<TravelVehicleMode>('driving');
  const journeysByGr = useSelector((state: RootState) => state.journey.journeysByGr);

  const journeys: JourneyItem[] = useMemo(() => journeysByGr[grNo] ?? [], [journeysByGr, grNo]);
  const activeJourney = useMemo(() => journeys.find((j) => j.status === 'in_progress'), [journeys]);
  const completedCount = journeys.filter((j) => j.status === 'completed').length;
  const totalDistanceKm = journeys.reduce((sum, j) => sum + (j.distanceKm ?? 0), 0);

  useEffect(() => {
    dispatch(initJourneysAction(grNo));
    if (surveyId) {
      dispatch(fetchAllJourneysAction(grNo, surveyId, (globalThis as any).userId));
    }
  }, [grNo, surveyId, dispatch]);

  const handleOpenVehicleModal = async () => {
    if (locating || activeJourney) {
      return;
    }
    const allowed = await requestLocationPermission();
    if (!allowed) {
      setPermissionModalVisible(true);
      return;
    }
    setVehicleModalVisible(true);
  };

  const handleStartJourney = async () => {
    if (locating || activeJourney) {
      return;
    }
    setLocating(true);
    try {
      const { point, errorCode, errorMessage } = await getLiveJourneyLocation();
      if (errorCode === 'UNAUTHORIZED') {
        setVehicleModalVisible(false);
        setPermissionModalVisible(true);
        return;
      }
      if (!point) {
        setVehicleModalVisible(false);
        showToast(
          'Location Unavailable',
          errorMessage || 'Please turn on GPS / Location and try again.',
          'error'
        );
        return;
      }
      dispatch(startJourneyAction(grNo, point, '', vehicleMode));
      setVehicleModalVisible(false);
      showToast('Journey Started', 'Live location recorded.', 'success');
    } finally {
      setLocating(false);
    }
  };

  const handleStopJourney = async () => {
    if (locating || !activeJourney) {
      return;
    }
    setLocating(true);
    try {
      const { point, errorCode, errorMessage } = await getLiveJourneyLocation();
      if (errorCode === 'UNAUTHORIZED') {
        setPermissionModalVisible(true);
        return;
      }
      if (!point) {
        showToast(
          'Location Unavailable',
          errorMessage || 'Please turn on GPS / Location to stop the journey.',
          'error'
        );
        return;
      }
      const { distanceKm, isRoadDistance, routeSummary } = await getPathDistanceKm(
        activeJourney.startLocation,
        point,
        activeJourney.vehicleMode
      );
      dispatch(stopJourneyAction(grNo, activeJourney.id, point, distanceKm, routeSummary));
      if (surveyId) {
        await dispatch(
          saveJourneyAction(
            grNo,
            {
              ...activeJourney,
              status: 'completed',
              endTime: new Date().toISOString(),
              endLocation: point,
              distanceKm,
              routeSummary,
            },
            surveyId,
            (globalThis as any).userId
          )
        );
      }
      const formattedDist = formatDistance(distanceKm);
      showToast(
        'Journey Stopped',
        `Shortest ${getVehicleModeLabel(activeJourney.vehicleMode).toLowerCase()} ${isRoadDistance ? 'road ' : ''}distance: ${formattedDist}.`,
        'success'
      );
    } finally {
      setLocating(false);
    }
  };

  return {
    journeys,
    activeJourney,
    completedCount,
    totalDistanceKm,
    locating,
    vehicleMode,
    setVehicleMode,
    vehicleModalVisible,
    setVehicleModalVisible,
    permissionModalVisible,
    setPermissionModalVisible,
    handleOpenVehicleModal,
    handleStartJourney,
    handleStopJourney,
  };
};
