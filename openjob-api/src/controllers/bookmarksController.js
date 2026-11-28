import * as bookmarksService from '../services/bookmarksService.js';
import * as cache from '../services/cacheService.js';

const { cacheKeys } = cache;

export const postBookmark = async (req, res) => {
  const id = await bookmarksService.addBookmark(req.user.id, req.params.jobId);
  await cache.del(cacheKeys.bookmarksByUser(req.user.id));

  res.status(201).json({
    status: 'success',
    message: 'Bookmark berhasil ditambahkan',
    data: { id },
  });
};

export const getBookmarkById = async (req, res) => {
  const bookmark = await bookmarksService.getBookmarkById(req.params.id, req.params.jobId);
  res.json({ status: 'success', data: bookmark });
};

export const deleteBookmark = async (req, res) => {
  await bookmarksService.deleteBookmark(req.user.id, req.params.jobId);
  await cache.del(cacheKeys.bookmarksByUser(req.user.id));

  res.json({ status: 'success', message: 'Bookmark berhasil dihapus' });
};

export const getBookmarks = async (req, res) => {
  const userId = req.user.id;
  const bookmarks = await cache.remember(
    res,
    cacheKeys.bookmarksByUser(userId),
    () => bookmarksService.getBookmarksByUserId(userId),
  );
  res.json({ status: 'success', data: { bookmarks } });
};
