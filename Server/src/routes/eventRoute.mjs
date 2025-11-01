import express from 'express';
import { createEvent, listEvents, getEvent } from '../controllers/eventController.mjs';
const router = express.Router();
router.post('/', createEvent);
router.get('/', listEvents);
router.get('/:id', getEvent);
export default router;