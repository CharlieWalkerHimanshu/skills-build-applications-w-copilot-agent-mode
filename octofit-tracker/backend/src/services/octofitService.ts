import mongoose from 'mongoose';
import { Activity, Team, User, Workout } from '../models/index.js';

function badRequest(message: string) {
  return Object.assign(new Error(message), { status: 400 });
}

function notFound(message: string) {
  return Object.assign(new Error(message), { status: 404 });
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  const { userId, teamId, type, minutes } = (input ?? {}) as Record<string, unknown>;
  if (typeof userId !== 'string' || typeof teamId !== 'string' || typeof type !== 'string' || typeof minutes !== 'number') {
    throw badRequest('userId, teamId, type, and minutes are required');
  }
  if (!mongoose.Types.ObjectId.isValid(userId) || !mongoose.Types.ObjectId.isValid(teamId)) {
    throw badRequest('userId and teamId must be well-formed IDs');
  }
  if (!Number.isFinite(minutes) || minutes < 0) {
    throw badRequest('minutes must be a finite, non-negative number');
  }
  const [user, team] = await Promise.all([User.findById(userId), Team.findById(teamId)]);
  if (!user || !team) {
    throw badRequest('userId and teamId must reference an existing user and team');
  }
  return Activity.create({
    user: user._id,
    team: team._id,
    type,
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  const { name, mascot, members } = (input ?? {}) as Record<string, unknown>;
  if (typeof name !== 'string' || !name) {
    throw badRequest('name is required');
  }
  if (typeof mascot !== 'string' || !mascot) {
    throw badRequest('mascot is required');
  }
  if (members !== undefined && !Array.isArray(members)) {
    throw badRequest('members must be an array');
  }
  return Team.create({ name, mascot, members: members ?? [] });
}

export async function getLeaderboard() {
  const totals = await Activity.aggregate([
    { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
  ]);
  const pointsByTeam = new Map<string, number>(totals.map((entry) => [entry._id.toString(), entry.totalPoints]));
  const teams = await Team.find().lean();
  return teams
    .map((team) => ({ teamName: team.name, totalPoints: pointsByTeam.get(team._id.toString()) ?? 0 }))
    .sort((a, b) => b.totalPoints - a.totalPoints)
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail });
  if (!user) {
    throw notFound('No user matches that email address');
  }
  const [recentActivity] = await Activity.find({ user: user._id }).sort({ occurredAt: -1 }).limit(1).lean();
  const workouts = await Workout.find().lean();
  const goalMatch = workouts.find((workout) => workout.focus === user.fitnessGoal);
  const activityMatch = workouts.find((workout) => workout.focus === recentActivity?.type);
  const primary = goalMatch ?? activityMatch ?? workouts[0];
  if (!primary) {
    return [];
  }
  const reasonParts = [
    primary.focus === user.fitnessGoal ? `your ${user.fitnessGoal} goal` : undefined,
    recentActivity && primary.focus === recentActivity.type ? `your recent ${recentActivity.type} activity` : undefined,
  ].filter(Boolean);
  const reason = reasonParts.length > 0 ? `Matches ${reasonParts.join(' and ')}.` : 'A balanced workout suggestion.';
  const rest = workouts.filter((workout) => workout._id.toString() !== primary._id.toString());
  return [{ ...primary, reason }, ...rest];
}

export { User };

