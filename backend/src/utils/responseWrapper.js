const responseWrapper = {
  success: (message, data = {}) => {
    return {
      success: true,
      message,
      timestamp: new Date().toISOString(),
      data
    };
  },
  error: (message, statusCode = 500, details = null) => {
    return {
      success: false,
      message,
      timestamp: new Date().toISOString(),
      error: {
        code: statusCode,
        details
      }
    };
  }
};

module.exports = responseWrapper;
