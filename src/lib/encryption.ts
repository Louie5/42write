import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 16;
const TAG_LENGTH = 16;
const SALT_LENGTH = 64;
const KEY_LENGTH = 32;

// 获取加密密钥
function getKey(): Buffer {
  const key = process.env.ENCRYPTION_KEY;
  if (!key) {
    throw new Error("ENCRYPTION_KEY environment variable is not set");
  }
  return Buffer.from(key.slice(0, 32).padEnd(32, "0"));
}

// 加密文本
export function encrypt(text: string): { encrypted: string; iv: string } {
  const key = getKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");

  const tag = cipher.getAuthTag();

  return {
    encrypted: encrypted + tag.toString("hex"),
    iv: iv.toString("hex"),
  };
}

// 解密文本
export function decrypt(encryptedData: string, iv: string): string {
  const key = getKey();
  const ivBuffer = Buffer.from(iv, "hex");

  const encrypted = encryptedData.slice(0, -TAG_LENGTH * 2);
  const tag = Buffer.from(encryptedData.slice(-TAG_LENGTH * 2), "hex");

  const decipher = crypto.createDecipheriv(ALGORITHM, key, ivBuffer);
  decipher.setAuthTag(tag);

  let decrypted = decipher.update(encrypted, "hex", "utf8");
  decrypted += decipher.final("utf8");

  return decrypted;
}
