import jwt from 'jsonwebtoken';

const authDashboardUser = (req, res, next) => {
  const authHeader = req.header('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      req.user = { id: payload.id, email: payload.email };
      return next();
    } catch (error) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }
  }

  const userId = req.header('x-user-id');
  const email = req.header('x-user-email');

  if (!userId || !email) {
    return res.status(401).json({ message: 'Unauthorized dashboard user' });
  }

  req.user = { id: userId, email };
  return next();
};

export default authDashboardUser;
