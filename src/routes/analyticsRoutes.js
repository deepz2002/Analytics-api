import express from 'express';
import mongoose from 'mongoose';
import Event from '../models/Event.js';
import ApiKey from '../models/ApiKey.js';
import authApiKey from '../middleware/authApiKey.js';
import authDashboardUser from '../middleware/authDashboardUser.js';
import { eventLimiter, analyticsLimiter } from '../middleware/rateLimiter.js';
import redisClient from '../config/redis.js';

const router = express.Router();

router.post('/collect', eventLimiter, authApiKey, async (req, res) => {
  try {
    const {
      event,
      url,
      referrer,
      device,
      ipAddress,
      timestamp,
      userId,
      metadata,
    } = req.body || {};

    if (!event || !timestamp) {
      return res.status(400).json({ message: 'event and timestamp are required' });
    }

    const eventTimestamp = new Date(timestamp);

    if (Number.isNaN(eventTimestamp.getTime())) {
      return res.status(400).json({ message: 'timestamp must be a valid date' });
    }

    await Event.create({
      appId: req.appId,
      apiKeyId: req.apiKey._id,
      event,
      url,
      referrer,
      device,
      ipAddress,
      timestamp: eventTimestamp,
      userId,
      metadata,
      createdAt: new Date(),
    });

    return res.json({ status: 'ok' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to collect event' });
  }
});

const resolveAppObjectId = async (value) => {
  if (!value) return null;

  if (mongoose.Types.ObjectId.isValid(value)) {
    return new mongoose.Types.ObjectId(value);
  }

  const apiKeyDoc = await ApiKey.findOne({ key: value }).lean();
  if (apiKeyDoc?.appId) {
    return apiKeyDoc.appId instanceof mongoose.Types.ObjectId
      ? apiKeyDoc.appId
      : new mongoose.Types.ObjectId(apiKeyDoc.appId);
  }

  return null;
};

router.get('/event-summary', analyticsLimiter, authDashboardUser, async (req, res) => {
  try {
    const { event, startDate, endDate, appId } = req.query;

    const cacheKey = `event-summary:${req.user.id}:${event || 'all'}:${appId || 'all'}:${startDate || 'none'}:${endDate || 'none'}`;
    const cached = await redisClient.get(cacheKey);
    if (cached) {
      return res.json(JSON.parse(cached));
    }

    const match = {};

    if (event) {
      match.event = event;
    }

    if (appId) {
      const resolvedAppId = await resolveAppObjectId(appId);
      if (!resolvedAppId) {
        return res.status(400).json({ message: 'Invalid appId or API key' });
      }
      match.appId = resolvedAppId;
    }

    if (startDate || endDate) {
      match.timestamp = {};
      if (startDate) {
        const parsedStart = new Date(startDate);
        if (Number.isNaN(parsedStart.getTime())) {
          return res.status(400).json({ message: 'Invalid startDate' });
        }
        match.timestamp.$gte = parsedStart;
      }
      if (endDate) {
        const parsedEnd = new Date(endDate);
        if (Number.isNaN(parsedEnd.getTime())) {
          return res.status(400).json({ message: 'Invalid endDate' });
        }
        match.timestamp.$lte = parsedEnd;
      }
    }

    const pipeline = [
      { $match: match },
      {
        $facet: {
          summary: [
            {
              $group: {
                _id: null,
                count: { $sum: 1 },
                users: { $addToSet: '$userId' },
              },
            },
          ],
          devices: [
            {
              $group: {
                _id: '$device',
                count: { $sum: 1 },
              },
            },
          ],
        },
      },
      {
        $project: {
          _id: 0,
          summary: { $arrayElemAt: ['$summary', 0] },
          devices: 1,
        },
      },
    ];

    const [result] = await Event.aggregate(pipeline);

    const summary = result?.summary || { count: 0, users: [] };
    const deviceData = {};

    (result?.devices || []).forEach((device) => {
      if (!device?._id) {
        return;
      }
      deviceData[device._id] = device.count;
    });

    const responsePayload = {
      event: event || 'all',
      count: summary.count || 0,
      uniqueUsers: (summary.users || []).filter((user) => Boolean(user)).length,
      deviceData,
    };

    await redisClient.set(cacheKey, JSON.stringify(responsePayload));
    await redisClient.expire(cacheKey, 60);

    return res.json(responsePayload);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to generate event summary' });
  }
});

router.get('/user-stats', analyticsLimiter, authDashboardUser, async (req, res) => {
  try {
    const { userId, appId } = req.query;

    if (!userId) {
      return res.status(400).json({ message: 'userId is required' });
    }

    const cacheKey = `user-stats:${req.user.id}:${userId}:${appId || 'all'}`;
    const cached = await redisClient.get(cacheKey);
    if (cached) {
      return res.json(JSON.parse(cached));
    }

    const match = { userId };

    if (appId) {
      const resolvedAppId = await resolveAppObjectId(appId);
      if (!resolvedAppId) {
        return res.status(400).json({ message: 'Invalid appId or API key' });
      }
      match.appId = resolvedAppId;
    }

    const [totalEvents, lastEvent] = await Promise.all([
      Event.countDocuments(match),
      Event.findOne(match).sort({ timestamp: -1 }).lean(),
    ]);

    const payload = {
      userId,
      totalEvents,
      deviceDetails: {
        browser: lastEvent?.metadata?.browser || null,
        os: lastEvent?.metadata?.os || null,
      },
      ipAddress: lastEvent?.ipAddress || null,
    };

    await redisClient.set(cacheKey, JSON.stringify(payload));
    await redisClient.expire(cacheKey, 60);

    return res.json(payload);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch user stats' });
  }
});

export default router;
