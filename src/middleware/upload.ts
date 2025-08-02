import multer from 'multer';
import path from 'path';
import { config } from '../utils/config';
import { FileService } from '../services/fileService';

const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    try {
      await FileService.ensureUploadDirectory();
      cb(null, config.files.uploadDir);
    } catch (error) {
      cb(error, '');
    }
  },
  filename: (req, file, cb) => {
    const fileName = FileService.generateFileName(file.originalname);
    cb(null, fileName);
  }
});

const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  if (FileService.isAudioFile(file.originalname)) {
    cb(null, true);
  } else {
    cb(new Error('Only audio files are allowed'));
  }
};

export const uploadMiddleware = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: config.files.maxFileSize
  }
});

export const uploadSingle = uploadMiddleware.single('audio');
export const uploadMultiple = uploadMiddleware.array('audio', 10);