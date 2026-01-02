const crypto = require("crypto");
const axios = require("axios");

function generateUniqueId(prefix = "UNI") {
  const randomPart = Math.floor(100000 + Math.random() * 900000); // 6 random digits
  const timestamp = Date.now(); // ms since 1970
  return `${prefix}${timestamp}${randomPart}`;
}

const baseUrl = "https://uat-online.sai.org.in";
const sampleJson = {
  whatsappChannelUserId: "101",
  uniqueId: generateUniqueId(),
  userId: 1,
  emailId: "example@gmail.com",
  cartId: 5555,
  mobileNumber: "919075750335",
  serviceDate: "03-Jan-2026",
  whatsappRequestBody: "",
  whatsappResponseBody: "",
  commutationNo: "",
  noOfPersons: 1,
  male: 1,
  noOfFemale: 0,
  noOfChildren: 0,
  slotId: "9",
  slotName: "16:00",
  txnAmount: 200,
  merchantCode: "",
  channelId: "77",
  sessionInfo: "SESSION-123456",
  remarks: "Special darshan booking",
  userIdProofType: "10003",
  userPanNumber: null,
  userRationcardNumber: null,
  userPassportNumber: null,
  userDrivinglicenseNumber: null,
  userAadharNumber: "536366373647",
  userVoterIdNumber: null,
  whatsAppInputModel: [
    {
      userId: "",
      devoteeName: "Lokesh ",
      age: "21",
      gender: "Male",
      cartId: "",
      isPrimaryDevotee: "Y",
      amount: "200",
      serviceDate: "02-Jan-2026",
      userIdProofType: 10003,
      userPanNumber: null,
      userRationcardNumber: null,
      userPassportNumber: null,
      userDrivinglicenseNumber: null,
      userAadharNumber: "536366373644",
      userVoterIdNumber: null,
    },
  ],
};

// Replace this with your actual key (Base64-decoded if needed)
const keyString = "8HF6K2eloDebD9ikXQmsig=="; // 16-byte AES key (Base64)

const key = Buffer.from(keyString, "base64"); // AES-128 key

const jsonText = JSON.stringify(sampleJson);

// --- 1️⃣ Encrypt ---
function encryptAES128(plaintext, key) {
  const cipher = crypto.createCipheriv("aes-128-ecb", key, null);
  cipher.setAutoPadding(true); // PKCS#7 padding
  const encrypted = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  return encrypted.toString("base64"); // same as Java EncryptTrans
}

// --- 2️⃣ Decrypt ---
function decryptAES128(ciphertextBase64, key) {
  const encryptedBuffer = Buffer.from(ciphertextBase64, "base64");
  const decipher = crypto.createDecipheriv("aes-128-ecb", key, null);
  decipher.setAutoPadding(true);
  const decrypted = Buffer.concat([
    decipher.update(encryptedBuffer),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}

(async () => {
  try {
    const encryptedText = encryptAES128(jsonText, key);
    console.log("Encrypted Request Body:", encryptedText);

    let config = {
      method: "post",
      url: `${baseUrl}/ssst-eservices/whatsappservices/v1/getEncrypt`,
      headers: {
        "Content-Type": "application/json",
      },
      data: { userData: encryptedText },
    };

    console.log("Sending request...");
    const response = await axios(config);
    console.log("Request sent. Response received.");

    if (
      typeof response.data === "string" &&
      response.data.startsWith("<!DOCTYPE html")
    ) {
      throw new Error("Internal server error 1");
    }

    console.log("Response Data (Raw):", response.data);

    // Assuming the response might be encrypted, try to decrypt it if it looks like one (usually base64)
    // Adjust logic if response.data structure is different (e.g. response.data.userData)
    // If response is just the encrypted string:
    if (typeof response.data === "string") {
      // You might want to try decrypting it
      try {
        console.log("Attempting decryption...");
        // If response is a JSON object with a specific field for encrypted data, use that field.
        // But looking at the request, it sends { userData: ... }, maybe response is similar?
        // Since I don't know the response format, I'll assume if it's a simple string it might be the encrypted text
        // Or if it's a JSON object, I'll log it.
        const decryptedResponse = decryptAES128(response.data, key);
        console.log("Decrypted Response:", decryptedResponse);
      } catch (e) {
        console.log(
          "Response is not encrypted or decryption failed:",
          e.message
        );
      }
    }
  } catch (error) {
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      console.error("Server Error Status:", error.response.status);
      console.error("Server Error Data:", error.response.data);
    } else if (error.request) {
      // The request was made but no response was received
      console.error("No response received:", error.request);
    } else {
      // Something happened in setting up the request that triggered an Error
      console.error("Error:", error.message);
    }
  } finally {
    console.log("Script finished.");
  }
})();
