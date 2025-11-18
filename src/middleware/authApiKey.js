import ApiKey from '../models/ApiKey.js';

const authApiKey = async (req, res, next) => {
  try {
    const apiKeyValue = req.header('x-api-key');

    if (!apiKeyValue) {
      return res.status(401).json({ message: 'Invalid or inactive API key' });
    }

    const apiKeyDoc = await ApiKey.findOne({ key: apiKeyValue, isActive: true }).populate('appId');

    if (!apiKeyDoc) {
      return res.status(401).json({ message: 'Invalid or inactive API key' });
    }

    if (apiKeyDoc.expiresAt && apiKeyDoc.expiresAt < new Date()) {
      return res.status(401).json({ message: 'Invalid or inactive API key' });
    }

    req.apiKey = apiKeyDoc;
    req.appId = apiKeyDoc.appId?._id || apiKeyDoc.appId;

    return next();
  } catch (error) {
    return res.status(500).json({ message: 'API key validation failed' });
  }
};

export default authApiKey;
