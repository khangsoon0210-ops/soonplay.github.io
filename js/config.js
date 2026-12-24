// Fill these two in to switch on phone linking (see docs/linking.md). They are public addresses, not secrets:
// the rules in firebase/database.rules.json and the encryption in js/system/seal.js protect the data.
export const SYNC = { apiKey: '', db: '', auth: 'https://identitytoolkit.googleapis.com/v1', token: 'https://securetoken.googleapis.com/v1', ...self.TEATIME_SYNC };
