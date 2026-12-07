// A Buffer stores the raw binary data (bytes) of a file temporarily in RAM.

// Avoids unnecessary local file creation.
// Provides fast access to file data.
// Allows direct uploading through Cloudinary's upload_stream().
// Avoids manual temporary file deletion.

import DataUriParser from "datauri/parser.js";
import path from "path";

const getBuffer = (file: any) => {
  const parser = new DataUriParser();

  const extName = path.extname(file.originalname).toString();

  return parser.format(extName, file.buffer);
};

export default getBuffer;
