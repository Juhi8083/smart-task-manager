const Task = require('../models/Task');
const User = require('../models/User');

exports.getStats = async (req, res) => {
  try {
    const [
      totalTasks,
      todoCount,
      inProgressCount,
      doneCount,
      totalUsers,
      overdueCount
    ] = await Promise.all([
      Task.countDocuments(),
      Task.countDocuments({ status: 'todo' }),
      Task.countDocuments({ status: 'inprogress' }),
      Task.countDocuments({ status: 'done' }),
      User.countDocuments({ isActive: true }),
      Task.countDocuments({ dueDate: { $lt: new Date() }, status: { $ne: 'done' } })
    ]);

    // Task completion by day (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const dailyActivity = await Task.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          created: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Priority breakdown
    const priorityBreakdown = await Task.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);

    // Task by member
    const tasksByMember = await Task.aggregate([
      { $match: { assignedTo: { $exists: true } } },
      { $group: { _id: '$assignedTo', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    // Populate member names
    const memberIds = tasksByMember.map((t) => t._id);
    const members = await User.find({ _id: { $in: memberIds } }).select('name avatar');
    const memberMap = Object.fromEntries(members.map((m) => [m._id.toString(), m]));

    const tasksByMemberEnriched = tasksByMember.map((t) => ({
      name: memberMap[t._id?.toString()]?.name || 'Unassigned',
      avatar: memberMap[t._id?.toString()]?.avatar,
      count: t.count
    }));

    res.json({
      summary: { totalTasks, todoCount, inProgressCount, doneCount, totalUsers, overdueCount },
      dailyActivity,
      priorityBreakdown,
      tasksByMember: tasksByMemberEnriched
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
