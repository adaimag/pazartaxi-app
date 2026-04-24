import { v4 as uuidv4 } from 'uuid';

const state = {
  activeRequest: null,
  courierLocations: {}
};

export function createRequest({ userId, pickupLocation, destinationLocation, groceriesCount }) {
  const request = {
    id: uuidv4(),
    userId,
    status: 'REQUESTED',
    pickupLocation,
    destinationLocation,
    groceriesCount,
    assignedCourierId: null,
    createdAt: new Date().toISOString()
  };

  state.activeRequest = request;
  return request;
}

export function getActiveRequest() {
  return state.activeRequest;
}

export function assignCourier({ requestId, courierId }) {
  if (!state.activeRequest || state.activeRequest.id !== requestId) {
    return null;
  }

  state.activeRequest = {
    ...state.activeRequest,
    assignedCourierId: courierId,
    status: 'COURIER_ASSIGNED'
  };

  return state.activeRequest;
}

export function updateRequestStatus(status) {
  if (!state.activeRequest) {
    return null;
  }

  state.activeRequest = {
    ...state.activeRequest,
    status
  };

  return state.activeRequest;
}

export function completeRequest() {
  const completed = state.activeRequest;
  state.activeRequest = null;
  return completed;
}

export function setCourierLocation(courierId, location) {
  state.courierLocations[courierId] = {
    ...location,
    updatedAt: new Date().toISOString()
  };

  return state.courierLocations[courierId];
}

export function getCourierLocation(courierId) {
  return state.courierLocations[courierId] ?? null;
}
