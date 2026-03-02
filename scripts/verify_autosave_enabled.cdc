import AutoSave from 0x5b0ab25edd18b4a1

access(all) fun main(user: Address): Bool {
  return AutoSave.isAutoSaveEnabled(user: user)
}
