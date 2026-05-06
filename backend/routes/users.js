const express = require('express');
const { getUsers, getTeam, updateRole, deactivateUser } = require('../controllers/userController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/team', getTeam);
router.get('/', adminOnly, getUsers);
router.put('/:id/role', adminOnly, updateRole);
router.delete('/:id', adminOnly, deactivateUser);

module.exports = router;
