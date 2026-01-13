import { ADMIN_GROUP_CREATED, AUTH_TOKEN, AUTH_USER, EMAIL_VERIFIED, REFRESH_TOKEN } from "./constant";

export const getToken = () => {
  return localStorage.getItem(AUTH_TOKEN);
};

export const setToken = (token: any) => {
  localStorage.setItem(AUTH_TOKEN, token);
};

export const getEmailVerified = () => {
  return localStorage.getItem(EMAIL_VERIFIED);
};

export const setEmailVerified = () => {
  localStorage.setItem(EMAIL_VERIFIED, 'true');
};

export const getAdminGroupCreated = () => {
  return localStorage.getItem(ADMIN_GROUP_CREATED);
};

export const setAdminGroupCreated = () => {
  localStorage.setItem(ADMIN_GROUP_CREATED, 'true');
};

export const removeEmailVerified = () => {
  localStorage.removeItem(EMAIL_VERIFIED);
};

export const setRefreshToken = (refreshToken: any) => {
  localStorage.setItem(REFRESH_TOKEN, refreshToken);
};

export const setUser = (user: any) => {
  localStorage.setItem(AUTH_USER, JSON.stringify(user));
};

export const getUser = () => {
  const userStr = localStorage.getItem(AUTH_USER);
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch (error) {
    console.error('Error parsing user data from localStorage:', error);
    return null;
  }
};

export const enableSplashScreen = () => {
  const splashScreen = document.getElementById('splash-screen')
  if (splashScreen) {
    splashScreen.style.setProperty('display', 'flex')
  }
}

export const disableSplashScreen = () => {
  const splashScreen = document.getElementById('splash-screen')
  if (splashScreen) {
    splashScreen.style.setProperty('display', 'none')
  }
}

export const formatItemsForSelect = (items: any[]) => {
  const formatedItems = items.map((val: any) => {
    return { value: val.id, label: val.name }
  });
  return formatedItems;
}

export const transformHotelsToGroupedFormat = (hotels: any[]) => {
  const groupedData: { group: string; items: { label: string; value: any }[] }[] = [];

  hotels.forEach((hotel) => {
    const groupName = hotel.group?.name || "Ungrouped";
    const existingGroup = groupedData.find((group) => group.group === groupName);

    const hotelItem = {
      label: hotel.name,
      value: hotel.id,
    };

    if (existingGroup) {
      existingGroup.items.push(hotelItem);
    } else {
      groupedData.push({
        group: groupName,
        items: [hotelItem],
      });
    }
  });

  return groupedData;
};


export const dispatchNotification = (type: string, data: any) => {
  window.dispatchEvent(new CustomEvent(type, {
    detail: data,
    bubbles: true,  // This ensures the event bubbles up through the DOM
    composed: true  // This ensures the event crosses the shadow DOM boundary
  }));
};

// Notification types
export const NOTIFICATION_TYPES = {
  TICKET: 'ticketNotifications',
  GUEST_CHAT: 'guestChatNotifications',
  STAFF_CHAT: 'staffChatNotifications'
} as const;

export const EVENT_TYPES = {
  LOGIN: 'userLogin',
  LOGOUT: 'userLogout'
}
