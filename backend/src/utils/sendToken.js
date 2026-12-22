const sendToken = (user, statusCode, res, message = 'Success') => {
  const token = user.getSignedJwtToken();

  const cookieExpireDays = parseInt(process.env.COOKIE_EXPIRE, 10) || 30;
  const options = {
    expires: new Date(Date.now() + cookieExpireDays * 24 * 60 * 60 * 1000),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  };

  // Remove password from output
  const userObj = user.toObject ? user.toObject() : { ...user };
  delete userObj.password;
  delete userObj.resetPasswordToken;
  delete userObj.resetPasswordExpire;

  res.status(statusCode).cookie('token', token, options).json({
    success: true,
    message,
    token,
    user: userObj,
  });
};

module.exports = sendToken;
