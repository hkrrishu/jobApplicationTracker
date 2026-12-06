const {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const { randomUUID } = require("crypto");

let s3;

const getS3Client = () => {
  if (!process.env.AWS_REGION || !process.env.AWS_BUCKET_NAME) {
    throw new Error("AWS_REGION and AWS_BUCKET_NAME must be configured to use attachments");
  }

  if (!s3) {
    s3 = new S3Client({
      region: process.env.AWS_REGION,
    });
  }

  return s3;
};

const uploadFile = async (file, userId) => {
  const fileKey = `${userId}/${randomUUID()}.pdf`;
  const s3Client = getS3Client();

  await s3Client.send(new PutObjectCommand({
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: fileKey,
    Body: file.buffer,
    ContentType: "application/pdf",
    ContentDisposition: "attachment; filename=application.pdf",
    ServerSideEncryption: "AES256",
  }));

  return fileKey;
};

const getDownloadUrl = async (fileKey, applicationId) => {
  const command = new GetObjectCommand({
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: fileKey,
    ResponseContentDisposition: `attachment; filename=application-${applicationId}.pdf`,
  });

  return getSignedUrl(getS3Client(), command, { expiresIn: 300 });
};

const deleteFile = async (fileKey) => {
  if (!fileKey) {
    return;
  }

  await getS3Client().send(new DeleteObjectCommand({
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: fileKey,
  }));
};

module.exports = {
  uploadFile,
  getDownloadUrl,
  deleteFile,
};
