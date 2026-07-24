const express = require('express');
const router = express.Router();
const { generateCertificate, getMyCertificates, verifyCertificate } = require('../controller/certificateController');
const { authenticate } = require('../middleware/auth');

router.post('/generate', authenticate, generateCertificate);
router.get('/my', authenticate, getMyCertificates);
router.get('/verify/:code', verifyCertificate);

module.exports = router;
