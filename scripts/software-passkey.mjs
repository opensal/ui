// A passkey made of plain code, for the checks. It answers the way a phone does, and it can lie, so the checks can see that the server notices.
import { createHash, generateKeyPairSync, randomBytes, sign } from "node:crypto"

const b64 = (b) => Buffer.from(b).toString("base64url"), sha = (b) => createHash("sha256").update(b).digest()
/** `origin` is what the system says about who asked: an address for a browser or an iPhone, "android:apk-key-hash:..." for an Android app. `looked` is false when the phone never checked the person. */
export function softwarePasskey() {
  const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "P-256" }), { x, y } = publicKey.export({ format: "jwk" }), id = randomBytes(32); let user, count = 0
  const said = (type, question, origin) => Buffer.from(JSON.stringify({ type, challenge: question.challenge, origin, crossOrigin: false }))
  const head = (site, looked, more = 0) => { const n = Buffer.alloc(4); n.writeUInt32BE(++count); return Buffer.concat([sha(site), Buffer.from([1 | (looked ? 4 : 0) | more]), n]) }
  const back = (response) => ({ id: b64(id), rawId: b64(id), type: "public-key", clientExtensionResults: {}, response })
  return {
    id: b64(id),
    make(question, { origin, looked = true }) {
      user = question.user.id
      const key = Buffer.concat([Buffer.from("a5010203262001215820", "hex"), Buffer.from(x, "base64url"), Buffer.from("225820", "hex"), Buffer.from(y, "base64url")]), data = Buffer.concat([head(question.rp.id, looked, 0x40), Buffer.alloc(16), Buffer.from([0, id.length]), id, key])
      return back({ clientDataJSON: b64(said("webauthn.create", question, origin)), attestationObject: b64(Buffer.concat([Buffer.from("a363666d74646e6f6e656761747453746d74a068617574684461746158", "hex"), Buffer.from([data.length]), data])), transports: ["internal"] })
    },
    answer(question, { origin, looked = true }) {
      const clientData = said("webauthn.get", question, origin), data = head(question.rpId, looked)
      return back({ clientDataJSON: b64(clientData), authenticatorData: b64(data), signature: b64(sign("sha256", Buffer.concat([data, sha(clientData)]), privateKey)), userHandle: user })
    },
  }
}
