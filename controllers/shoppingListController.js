const fs = require("fs");
const path = require("path");
const { v4: uuidv4 } = require("uuid");
const { getUserProfile, profiles } = require("../middleware/auth");

const dataPath = path.join(__dirname, "../data/lists.json");

function loadLists() {
  if (!fs.existsSync(dataPath)) fs.writeFileSync(dataPath, JSON.stringify([]));
  return JSON.parse(fs.readFileSync(dataPath));
}

function saveLists(lists) {
  fs.writeFileSync(dataPath, JSON.stringify(lists, null, 2));
}

function createShoppingList(req, res) {
  if (!req.body.name || typeof req.body.name !== "string") {
    return res.status(400).json({ error: "Name is mandatory string" });
  }

  const lists = loadLists();
  const id = uuidv4();
  const newList = {
    awid: "app001",
    id,
    name: req.body.name,
    state: "active",
    ownerUuIdentity: req.userId,
    members: [],
    items: []
  };
  lists.push(newList);
  saveLists(lists);
  res.json(newList);
}

function deleteShoppingList(req, res) {
  const lists = loadLists();
  const index = lists.findIndex(l => l.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "List not found" });

  const list = lists[index];
  const profile = getUserProfile(req.userId, list);
  if (profile !== profiles.OWNER) return res.status(403).json({ error: "Forbidden" });

  lists.splice(index, 1);
  saveLists(lists);
  res.json({ ...list, state: "deleted" });
}

function renameShoppingList(req, res) {
  if (!req.body.name || typeof req.body.name !== "string") {
    return res.status(400).json({ error: "Name is mandatory string" });
  }

  const lists = loadLists();
  const list = lists.find(l => l.id === req.params.id);
  if (!list) return res.status(404).json({ error: "List not found" });

  const profile = getUserProfile(req.userId, list);
  if (profile !== profiles.OWNER) return res.status(403).json({ error: "Forbidden" });

  list.name = req.body.name;
  saveLists(lists);
  res.json(list);
}

function archiveShoppingList(req, res) {
  const lists = loadLists();
  const list = lists.find(l => l.id === req.params.id);
  if (!list) return res.status(404).json({ error: "List not found" });

  const profile = getUserProfile(req.userId, list);
  if (profile !== profiles.OWNER) return res.status(403).json({ error: "Forbidden" });

  list.state = "archived";
  saveLists(lists);
  res.json(list);
}

function addMemberToList(req, res) {
  const lists = loadLists();
  const list = lists.find(l => l.id === req.params.id);
  if (!list) return res.status(404).json({ error: "List not found" });

  const profile = getUserProfile(req.userId, list);
  if (profile !== profiles.OWNER) return res.status(403).json({ error: "Forbidden" });

  const userId = req.body.userId;
  if (!userId) return res.status(400).json({ error: "UserId is required" });

  if (!list.members.includes(userId)) list.members.push(userId);
  saveLists(lists);
  res.json(list);
}

function removeMember(req, res) {
  const lists = loadLists();
  const list = lists.find(l => l.id === req.params.id);
  if (!list) return res.status(404).json({ error: "List not found" });

  const profile = getUserProfile(req.userId, list);
  if (profile !== profiles.OWNER) return res.status(403).json({ error: "Forbidden" });

  const userId = req.params.userID;
  list.members = list.members.filter(m => m !== userId);
  saveLists(lists);
  res.json(list);
}

function leaveShoppingList(req, res) {
  const lists = loadLists();
  const list = lists.find(l => l.id === req.params.id);
  if (!list) return res.status(404).json({ error: "List not found" });

  if (!list.members.includes(req.userId)) {
    return res.status(403).json({ error: "User is not a member of this list" });
  }

  list.members = list.members.filter(m => m !== req.userId);
  saveLists(lists);
  res.json(list);
}

function addItem(req, res) {
  if (!req.body.name || typeof req.body.name !== "string") {
    return res.status(400).json({ error: "Item name is mandatory string" });
  }

  const lists = loadLists();
  const list = lists.find(l => l.id === req.params.id);
  if (!list) return res.status(404).json({ error: "List not found" });

  const profile = getUserProfile(req.userId, list);
  if (![profiles.OWNER, profiles.MEMBER].includes(profile)) {
    return res.status(403).json({ error: "Forbidden" });
  }

  const item = { id: uuidv4(), name: req.body.name, bought: false };
  list.items.push(item);
  saveLists(lists);
  res.json(list);
}

function removeItem(req, res) {
  const itemId = req.body.itemId;
  if (!itemId) return res.status(400).json({ error: "ItemId is required" });

  const lists = loadLists();
  const list = lists.find(l => l.id === req.params.id);
  if (!list) return res.status(404).json({ error: "List not found" });

  const profile = getUserProfile(req.userId, list);
  if (![profiles.OWNER, profiles.MEMBER].includes(profile)) {
    return res.status(403).json({ error: "Forbidden" });
  }

  const itemExists = list.items.find(i => i.id === itemId);
  if (!itemExists) return res.status(404).json({ error: "Item not found" });

  list.items = list.items.filter(i => i.id !== itemId);
  saveLists(lists);
  res.json(list);
}

function markItemAsBought(req, res) {
  if (typeof req.body.bought !== "boolean") {
    return res.status(400).json({ error: "Bought must be boolean" });
  }

  const lists = loadLists();
  const list = lists.find(l => l.id === req.params.id);
  if (!list) return res.status(404).json({ error: "List not found" });

  const profile = getUserProfile(req.userId, list);
  if (![profiles.OWNER, profiles.MEMBER].includes(profile)) {
    return res.status(403).json({ error: "Forbidden" });
  }

  const item = list.items.find(i => i.id === req.params.itemID);
  if (!item) return res.status(404).json({ error: "Item not found" });

  item.bought = req.body.bought;
  saveLists(lists);
  res.json(list);
}

function getShoppingLists(req, res) {
  const lists = loadLists();
  res.json(lists.filter(l => l.state === "active"));
}

function getShoppingListDetails(req, res) {
  const lists = loadLists();
  const list = lists.find(l => l.id === req.params.id);
  if (!list) return res.status(404).json({ error: "List not found" });
  res.json(list);
}

function getArchivedShoppingLists(req, res) {
  const lists = loadLists();
  const archived = lists.filter(l => l.state === "archived");
  res.json(archived);
}

module.exports = {
  createShoppingList,
  deleteShoppingList,
  renameShoppingList,
  archiveShoppingList,
  addMemberToList,
  removeMember,
  leaveShoppingList,
  addItem,
  removeItem,
  markItemAsBought,
  getShoppingLists,
  getShoppingListDetails,
  getArchivedShoppingLists
};
