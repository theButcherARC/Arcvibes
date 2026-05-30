// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title ArcVibes GM/GN Tracker
/// @notice On-chain daily greeting system with activity tracking
/// @dev Deploy on Arc Testnet (Chain ID: 5042002)
contract ArcVibesGM {

    // ─────────────────────────────────────────────
    //  Structs
    // ─────────────────────────────────────────────

    struct UserStats {
        uint256 totalGMs;
        uint256 totalGNs;
        uint256 streak;
        uint256 longestStreak;
        uint256 lastGreetingDay;  // Unix timestamp / 86400
        uint256 score;
        string  displayName;
        bool    registered;
    }

    struct GreetingEvent {
        address user;
        uint8   greetingType; // 0 = GM, 1 = GN
        uint256 timestamp;
        uint256 day;
    }

    // ─────────────────────────────────────────────
    //  Storage
    // ─────────────────────────────────────────────

    mapping(address => UserStats)     public users;
    mapping(uint256 => mapping(address => bool)) public dailyGM;  // day => addr => done
    mapping(uint256 => mapping(address => bool)) public dailyGN;

    address[] public registeredUsers;
    GreetingEvent[] public recentGreetings;

    uint256 public constant MAX_RECENT = 50;
    uint256 public constant SCORE_GM   = 10;
    uint256 public constant SCORE_GN   = 8;
    uint256 public constant SCORE_STREAK_BONUS = 5;

    // ─────────────────────────────────────────────
    //  Events
    // ─────────────────────────────────────────────

    event GM(address indexed user, uint256 day, uint256 streak, uint256 score);
    event GN(address indexed user, uint256 day, uint256 streak, uint256 score);
    event Registered(address indexed user, string displayName);
    event StreakBroken(address indexed user, uint256 oldStreak);

    // ─────────────────────────────────────────────
    //  Modifiers
    // ─────────────────────────────────────────────

    modifier registered() {
        require(users[msg.sender].registered, "Register first");
        _;
    }

    // ─────────────────────────────────────────────
    //  Functions
    // ─────────────────────────────────────────────

    /// @notice Register with a display name
    function register(string calldata displayName) external {
        require(!users[msg.sender].registered, "Already registered");
        require(bytes(displayName).length > 0 && bytes(displayName).length <= 32, "Name 1-32 chars");

        users[msg.sender].registered   = true;
        users[msg.sender].displayName  = displayName;
        registeredUsers.push(msg.sender);

        emit Registered(msg.sender, displayName);
    }

    /// @notice Send your daily GM
    function sayGM() external registered {
        uint256 today = _today();
        require(!dailyGM[today][msg.sender], "Already GMd today");

        UserStats storage u = users[msg.sender];

        // Streak logic
        if (u.lastGreetingDay == today - 1) {
            u.streak++;
        } else if (u.lastGreetingDay < today - 1 && u.lastGreetingDay != 0) {
            emit StreakBroken(msg.sender, u.streak);
            u.streak = 1;
        } else {
            u.streak = 1;
        }

        if (u.streak > u.longestStreak) u.longestStreak = u.streak;

        uint256 bonus = u.streak > 1 ? SCORE_STREAK_BONUS * (u.streak - 1) : 0;
        uint256 earned = SCORE_GM + bonus;

        u.totalGMs++;
        u.score += earned;
        u.lastGreetingDay = today;
        dailyGM[today][msg.sender] = true;

        _pushGreeting(msg.sender, 0, today);

        emit GM(msg.sender, today, u.streak, u.score);
    }

    /// @notice Send your daily GN
    function sayGN() external registered {
        uint256 today = _today();
        require(!dailyGN[today][msg.sender], "Already GNd today");

        UserStats storage u = users[msg.sender];

        uint256 bonus = u.streak > 1 ? SCORE_STREAK_BONUS * (u.streak - 1) : 0;
        uint256 earned = SCORE_GN + bonus;

        u.totalGNs++;
        u.score += earned;
        dailyGN[today][msg.sender] = true;

        _pushGreeting(msg.sender, 1, today);

        emit GN(msg.sender, today, u.streak, u.score);
    }

    /// @notice Update display name
    function setDisplayName(string calldata displayName) external registered {
        require(bytes(displayName).length > 0 && bytes(displayName).length <= 32, "Name 1-32 chars");
        users[msg.sender].displayName = displayName;
    }

    // ─────────────────────────────────────────────
    //  Views
    // ─────────────────────────────────────────────

    function getLeaderboard(uint256 limit)
        external
        view
        returns (address[] memory addrs, UserStats[] memory stats)
    {
        uint256 total = registeredUsers.length;
        uint256 count = limit < total ? limit : total;

        addrs = new address[](count);
        stats = new UserStats[](count);

        // Simple bubble sort (fine for small sets; use off-chain sort for large)
        address[] memory sorted = _sortByScore();

        for (uint256 i = 0; i < count; i++) {
            addrs[i] = sorted[i];
            stats[i] = users[sorted[i]];
        }
    }

    function getRecentGreetings(uint256 limit)
        external
        view
        returns (GreetingEvent[] memory)
    {
        uint256 total = recentGreetings.length;
        uint256 count = limit < total ? limit : total;
        GreetingEvent[] memory result = new GreetingEvent[](count);
        for (uint256 i = 0; i < count; i++) {
            result[i] = recentGreetings[total - 1 - i];
        }
        return result;
    }

    function hasGMedToday(address user) external view returns (bool) {
        return dailyGM[_today()][user];
    }

    function hasGNedToday(address user) external view returns (bool) {
        return dailyGN[_today()][user];
    }

    function getUserCount() external view returns (uint256) {
        return registeredUsers.length;
    }

    function today() external view returns (uint256) {
        return _today();
    }

    // ─────────────────────────────────────────────
    //  Internals
    // ─────────────────────────────────────────────

    function _today() internal view returns (uint256) {
        return block.timestamp / 86400;
    }

    function _pushGreeting(address user, uint8 gType, uint256 day) internal {
        if (recentGreetings.length >= MAX_RECENT) {
            // Shift array left
            for (uint256 i = 0; i < MAX_RECENT - 1; i++) {
                recentGreetings[i] = recentGreetings[i + 1];
            }
            recentGreetings[MAX_RECENT - 1] = GreetingEvent(user, gType, block.timestamp, day);
        } else {
            recentGreetings.push(GreetingEvent(user, gType, block.timestamp, day));
        }
    }

    function _sortByScore() internal view returns (address[] memory) {
        uint256 n = registeredUsers.length;
        address[] memory arr = new address[](n);
        for (uint256 i = 0; i < n; i++) arr[i] = registeredUsers[i];

        for (uint256 i = 0; i < n; i++) {
            for (uint256 j = i + 1; j < n; j++) {
                if (users[arr[j]].score > users[arr[i]].score) {
                    address tmp = arr[i];
                    arr[i] = arr[j];
                    arr[j] = tmp;
                }
            }
        }
        return arr;
    }
}
