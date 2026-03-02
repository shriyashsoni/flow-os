const fs = require("fs")
const path = require("path")
const crypto = require("crypto")
const fcl = require("@onflow/fcl")
const t = require("@onflow/types")
const { ec: EC } = require("elliptic")
const env = require("../config/env")

fcl.config().put("accessNode.api", env.flowAccessNode).put("flow.network", env.flowNetwork)

const ec = new EC("secp256k1")

const leftPadHex = (value, length) => value.padStart(length, "0")

const signWithKey = (privateKey, messageHex) => {
  const key = ec.keyFromPrivate(Buffer.from(privateKey, "hex"))
  const message = Buffer.from(messageHex, "hex")
  const digest = crypto.createHash("sha256").update(message).digest()
  const sig = key.sign(digest)
  const n = 32
  const r = leftPadHex(sig.r.toString("hex"), n * 2)
  const s = leftPadHex(sig.s.toString("hex"), n * 2)

  return `${r}${s}`
}

const authorization = async (account = {}) => {
  const user = {
    addr: fcl.withPrefix(account.addr || env.flowAccountAddress),
    keyId: Number(account.keyId ?? env.flowAccountKeyId),
    signingFunction: async (signable) => ({
      addr: fcl.sansPrefix(account.addr || env.flowAccountAddress),
      keyId: Number(account.keyId ?? env.flowAccountKeyId),
      signature: signWithKey(env.flowAccountPrivateKey, signable.message),
    }),
  }

  return {
    ...user,
    tempId: `${user.addr}-${user.keyId}`,
  }
}

const loadCadence = (fileName) => {
  const filePath = path.resolve(__dirname, "../cadence/transactions", fileName)
  const template = fs.readFileSync(filePath, "utf8")
  return template.replaceAll("0xAUTOMATION_CONTROLLER", env.automationControllerAddress)
}

const sendTransaction = async ({ cadenceFile, args = [], limit = 9999 }) => {
  const cadence = loadCadence(cadenceFile)

  const txId = await fcl.mutate({
    cadence,
    args,
    limit,
    proposer: authorization,
    payer: authorization,
    authorizations: [authorization],
  })

  const result = await fcl.tx(txId).onceSealed()

  return {
    txId,
    status: result.status,
    statusCode: result.statusCode,
    errorMessage: result.errorMessage,
  }
}

module.exports = {
  t,
  sendTransaction,
}