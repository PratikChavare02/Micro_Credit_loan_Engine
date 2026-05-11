const express = require('express');
const { getLoanRequests, getLoanById, updateLoanStatus } = require('../controllers/loanController');
const { authMiddleware, roleMiddleware } = require('../middlewares/authMiddleware');

const router = express.Router();

// ADMIN routes (Only accessible by ADMIN role)
router.use(authMiddleware);
router.use(roleMiddleware(['ADMIN']));

router.get('/loan-requests', getLoanRequests);
router.get('/loan/:id', getLoanById);
router.put('/loan/:id/status', updateLoanStatus); // Generalized status update

module.exports = router;
