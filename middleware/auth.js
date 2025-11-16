const profiles = {
  OWNER: "OWNER",
  MEMBER: "MEMBER",
  USER: "USER"        // any authenticated user
};

// Determine profile for a given list
function getUserProfile(userId, list) {
  if (list.ownerUuIdentity === userId) return profiles.OWNER;
  if (list.members.includes(userId)) return profiles.MEMBER;
  return profiles.USER;
}

// Middleware
function authorize(requiredProfiles) {
  return (req, res, next) => {
    const userId = req.headers["x-user-id"];
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    req.userId = userId;
    req.requiredProfiles = requiredProfiles;

    next();
  };
}

module.exports = { authorize, profiles, getUserProfile };
