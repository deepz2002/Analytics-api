import express from 'express';
import { randomUUID } from 'crypto';
import App from '../models/App.js';
import ApiKey from '../models/ApiKey.js';

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { name, origin } = req.body || {};

    if (!name) {
      return res.status(400).json({ message: 'App name is required' });
    }

    const app = await App.create({
      ownerId: req.user.id,
      name,
      origin,
    });

    const apiKeyValue = randomUUID();
    const apiKey = await ApiKey.create({ appId: app._id, key: apiKeyValue });

    return res.status(201).json({ appId: app._id, apiKey: apiKey.key });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to register app' });
  }
});

router.get('/api-key', async (req, res) => {
  try {
    const { appId } = req.query;

    if (!appId) {
      return res.status(400).json({ message: 'appId is required' });
    }

    const app = await App.findOne({ _id: appId, ownerId: req.user.id });

    if (!app) {
      return res.status(404).json({ message: 'App not found' });
    }

    const apiKey = await ApiKey.findOne({ appId: app._id, isActive: true });

    if (!apiKey) {
      return res.status(404).json({ message: 'No active API key found' });
    }

    return res.json({ appId: app._id, apiKey: apiKey.key });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch API key' });
  }
});

router.post('/revoke', async (req, res) => {
  try {
    const { apiKeyId } = req.body || {};

    if (!apiKeyId) {
      return res.status(400).json({ message: 'apiKeyId is required' });
    }

    const apiKey = await ApiKey.findById(apiKeyId);

    if (!apiKey) {
      return res.status(404).json({ message: 'API key not found' });
    }

    const app = await App.findOne({ _id: apiKey.appId, ownerId: req.user.id });

    if (!app) {
      return res.status(403).json({ message: 'Not authorized to revoke this key' });
    }

    apiKey.isActive = false;
    apiKey.revokedAt = new Date();
    await apiKey.save();

    return res.json({ success: true });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to revoke API key' });
  }
});

export default router;
