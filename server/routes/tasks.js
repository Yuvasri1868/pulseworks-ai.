const router = require('express').Router();
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const c = require('../controllers/taskController');

router.use(protect);
router.route('/').get(c.list).post(c.create);
router.route('/:id').get(c.getOne).patch(c.update).delete(c.remove);
router.post('/:id/attachments', upload.single('file'), c.addAttachment);
router.delete('/:id/attachments/:attachmentId', c.removeAttachment);
router.post('/:id/summarise', c.summarise);
router.post('/:id/ask', c.ask);

module.exports = router;
