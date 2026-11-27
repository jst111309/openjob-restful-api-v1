import * as usersService from '../services/usersService.js';
import * as applicationsService from '../services/applicationsService.js';
import * as bookmarksService from '../services/bookmarksService.js';

export const getProfile = async (req, res) => {
  const user = await usersService.getUserById(req.user.id);
  res.json({ status: 'success', data: user });
};

export const getProfileApplications = async (req, res) => {
  const applications = await applicationsService.getApplicationsByUserId(req.user.id);
  res.json({ status: 'success', data: { applications } });
};

export const getProfileBookmarks = async (req, res) => {
  const bookmarks = await bookmarksService.getBookmarksByUserId(req.user.id);
  res.json({ status: 'success', data: { bookmarks } });
};
