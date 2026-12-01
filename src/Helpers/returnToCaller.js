// Finds the saved record in whatever key the API used
export const buildSavedItem = ({ responseData, keys, payload }) => {
  let returned = null;

  for (const key of keys) {
    const value = responseData?.[key] ?? responseData?.data?.[key];
    if (value && typeof value === 'object') {
      returned = value;
      break;
    }
  }

  returned = returned || responseData?.data || {};

  return {
    ...payload,
    ...returned,
    _id:
      returned?._id ||
      returned?.id ||
      responseData?._id ||
      responseData?.id ||
      '',
  };
};

// Sends the user back to the page that opened the form
export const returnToCaller = (navigate, location, defaultType, item) => {
  navigate(location.state.returnTo, {
    replace: true,
    state: {
      returnData: location.state.returnData,
      createdItem: {
        type: location.state.returnType || defaultType,
        item,
      },
    },
  });
};

export const goBackToCaller = (navigate, location, fallbackPath) => {
  if (location.state?.returnTo) {
    navigate(location.state.returnTo, {
      replace: true,
      state: { returnData: location.state.returnData },
    });
  } else {
    navigate(fallbackPath);
  }
};