const { getDefaultConfig } = require("expo/metro-config")
const { withUniwindConfig } = require("uniwind/metro")

const config = getDefaultConfig(__dirname)
// The originals in .opensal are text for updates. They are not part of the app.
config.resolver.blockList = [config.resolver.blockList ?? [], /[\\/]\.opensal[\\/].*/].flat()
module.exports = withUniwindConfig(config, { cssEntryFile: "./global.css", dtsFile: "./uniwind-types.d.ts" })
