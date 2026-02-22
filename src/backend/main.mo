import Map "mo:core/Map";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Float "mo:core/Float";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Char "mo:core/Char";
import Migration "migration";

import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

// Include migration module in with clause
(with migration = Migration.run)
actor {
  type Auto = {
    code : Text;
    driverName : Text;
    autoNumber : Text;
    owner : Principal;
    isCollected : Bool;
  };

  type CollectionRecord = {
    autoCode : Text;
    amount : Float;
    timestamp : Time.Time;
    markedBy : Principal;
  };

  type Agency = {
    id : Principal;
    credits : Float;
  };

  public type UserRole = {
    #admin;
    #user;
    #guest;
    #manager;
  };

  // Authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type UserProfile = {
    name : Text;
    role : Text;
    agencyOwner : ?Principal;
    isManager : Bool;
    passwordHash : Text; // Store password hash
    failedAttempts : Nat;
    lockoutExpires : Time.Time;
  };

  let autos = Map.empty<Text, Auto>();
  let collectionRecords = Map.empty<Text, CollectionRecord>();
  let agencies = Map.empty<Principal, Agency>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  let fieldStaffToAgency = Map.empty<Principal, Principal>();
  var processedCollections = false;
  let managerUserId = "2vxsx-fae"; // well-known local test admin user

  public type _Auto = {
    code : Text;
    driverName : Text;
    autoNumber : Text;
    owner : Principal;
    isCollected : Bool;
  };

  public type _CollectionRecord = {
    autoCode : Text;
    amount : Float;
    timestamp : Time.Time;
    markedBy : Principal;
  };

  public type _Agency = {
    id : Principal;
    credits : Float;
  };

  public type _UserProfile = {
    name : Text;
    role : Text;
    agencyOwner : ?Principal;
    isManager : Bool;
  };

  func isManager(caller : Principal) : Bool {
    caller.toText() == managerUserId;
  };

  func isAgencyOwner(caller : Principal) : Bool {
    switch (userProfiles.get(caller)) {
      case (?profile) { profile.role == "AgencyOwner" };
      case (null) { false };
    };
  };

  func isFieldStaff(caller : Principal) : Bool {
    switch (userProfiles.get(caller)) {
      case (?profile) { profile.role == "FieldStaff" };
      case (null) { false };
    };
  };

  func getAgencyOwnerForFieldStaff(fieldStaff : Principal) : ?Principal {
    fieldStaffToAgency.get(fieldStaff);
  };

  func canManageAuto(caller : Principal, auto : Auto) : Bool {
    if (isManager(caller)) { return true };
    if (AccessControl.isAdmin(accessControlState, caller)) { return true };
    if (auto.owner == caller) { return true };
    false;
  };

  func canMarkCollection(caller : Principal, auto : Auto) : Bool {
    if (isFieldStaff(caller)) {
      switch (getAgencyOwnerForFieldStaff(caller)) {
        case (null) { false };
        case (?agencyOwner) { agencyOwner == auto.owner };
      };
    } else {
      false;
    };
  };

  func isUppercase(c : Char) : Bool {
    c >= 'A' and c <= 'Z';
  };

  func isLowercase(c : Char) : Bool {
    c >= 'a' and c <= 'z';
  };

  func isDigit(c : Char) : Bool {
    c >= '0' and c <= '9';
  };

  func isAlphanumeric(c : Char) : Bool {
    isUppercase(c) or isLowercase(c) or isDigit(c);
  };

  // Password strength validation
  func validatePasswordStrength(password : Text) : Bool {
    if (password.size() < 8) { return false };

    var hasUpper = false;
    var hasLower = false;
    var hasDigit = false;
    var hasSpecial = false;

    for (c in password.chars()) {
      if (isUppercase(c)) { hasUpper := true };
      if (isLowercase(c)) { hasLower := true };
      if (isDigit(c)) { hasDigit := true };
      if (not isAlphanumeric(c)) { hasSpecial := true };
    };

    hasUpper and hasLower and hasDigit and hasSpecial;
  };

  // Simple hash function (in production, use proper cryptographic hashing)
  func hashPassword(password : Text) : Text {
    // This is a placeholder - in production use proper crypto library
    // For now, we'll use a simple transformation
    var hash : Nat = 0;
    for (c in password.chars()) {
      hash := (hash * 31 + c.toNat32().toNat()) % 1_000_000_007;
    };
    hash.toText();
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (isManager(caller)) {
      return ?{
        name = "Manager";
        role = "Manager";
        agencyOwner = null;
        isManager = true;
        passwordHash = ""; // Not relevant for manager
        failedAttempts = 0;
        lockoutExpires = 0;
      };
    };
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (isManager(caller)) {
      if (user.toText() == managerUserId) {
        return ?{
          name = "Manager";
          role = "Manager";
          agencyOwner = null;
          isManager = true;
          passwordHash = "";
          failedAttempts = 0;
          lockoutExpires = 0;
        };
      };
      // Manager can view any profile
      return userProfiles.get(user);
    };
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (isManager(caller)) {
      Runtime.trap("Unauthorized: Manager profile cannot be modified");
    };
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    // Prevent users from modifying password hash directly through profile save
    switch (userProfiles.get(caller)) {
      case (null) {
        Runtime.trap("User profile does not exist");
      };
      case (?existingProfile) {
        let updatedProfile = {
          profile with
          passwordHash = existingProfile.passwordHash;
          failedAttempts = existingProfile.failedAttempts;
          lockoutExpires = existingProfile.lockoutExpires;
        };
        userProfiles.add(caller, updatedProfile);
      };
    };
  };

  // Set initial password - only callable by the user themselves or admin
  public shared ({ caller }) func setPassword(user : Principal, password : Text) : async () {
    // Only the user themselves or an admin can set password
    if (caller != user and not (isManager(caller) or AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Can only set your own password or admin can set any password");
    };

    if (not validatePasswordStrength(password)) {
      Runtime.trap("Password must be at least 8 characters with uppercase, lowercase, number, and special character");
    };

    switch (userProfiles.get(user)) {
      case (null) { Runtime.trap("User does not exist") };
      case (?profile) {
        let updatedProfile = {
          profile with
          passwordHash = hashPassword(password);
          failedAttempts = 0;
          lockoutExpires = 0;
        };
        userProfiles.add(user, updatedProfile);
      };
    };
  };

  // Change password - user must provide old password
  public shared ({ caller }) func changePassword(oldPassword : Text, newPassword : Text) : async () {
    // User can only change their own password
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can change passwords");
    };

    let now = Time.now();

    switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("User does not exist") };
      case (?profile) {
        // Check if account is locked
        if (now < profile.lockoutExpires) {
          Runtime.trap("Account is locked. Try again later.");
        };

        // Verify old password
        if (profile.passwordHash != hashPassword(oldPassword)) {
          Runtime.trap("Invalid old password");
        };

        // Validate new password strength
        if (not validatePasswordStrength(newPassword)) {
          Runtime.trap("Password must be at least 8 characters with uppercase, lowercase, number, and special character");
        };

        // Update password
        let updatedProfile = {
          profile with
          passwordHash = hashPassword(newPassword);
          failedAttempts = 0;
        };
        userProfiles.add(caller, updatedProfile);
      };
    };
  };

  // Reset password - admin only, bypasses old password check
  public shared ({ caller }) func resetPassword(user : Principal, newPassword : Text) : async () {
    // Only admins or manager can reset passwords
    if (not (isManager(caller) or AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can reset passwords");
    };

    if (not validatePasswordStrength(newPassword)) {
      Runtime.trap("Password must be at least 8 characters with uppercase, lowercase, number, and special character");
    };

    switch (userProfiles.get(user)) {
      case (null) { Runtime.trap("User does not exist") };
      case (?profile) {
        let updatedProfile = {
          profile with
          passwordHash = hashPassword(newPassword);
          failedAttempts = 0;
          lockoutExpires = 0;
        };
        userProfiles.add(user, updatedProfile);
      };
    };
  };

  // Login function with password validation and lockout
  public shared ({ caller }) func login(password : Text) : async Bool {
    // User can only login as themselves
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can login");
    };

    let now = Time.now();

    switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("User does not exist") };
      case (?profile) {
        // Check if account is locked
        if (now < profile.lockoutExpires) {
          Runtime.trap("Account is locked. Try again later.");
        };

        // Validate password hash
        if (profile.passwordHash == hashPassword(password)) {
          // Reset failed attempts on successful login
          let updatedProfile = { profile with failedAttempts = 0 };
          userProfiles.add(caller, updatedProfile);
          return true;
        } else {
          // Increment failed attempts
          let newFailedAttempts = profile.failedAttempts + 1;
          if (newFailedAttempts >= 5) {
            let updatedProfile = {
              profile with
              failedAttempts = newFailedAttempts;
              // Lock account for 15 minutes (15 * 60 seconds * 1_000_000_000 nanoseconds)
              lockoutExpires = now + (15 * 60 * 1_000_000_000);
            };
            userProfiles.add(caller, updatedProfile);
            Runtime.trap("Too many failed attempts. Account locked for 15 minutes.");
          } else {
            let updatedProfile = {
              profile with
              failedAttempts = newFailedAttempts
            };
            userProfiles.add(caller, updatedProfile);
            Runtime.trap("Invalid password. Attempts remaining: " # (5 - newFailedAttempts).toText());
          };
        };
      };
    };
  };

  public shared ({ caller }) func createAgencyOwner(agencyOwnerPrincipal : Principal, name : Text, initialPassword : Text) : async () {
    // Only manager or admins can create agency owners
    if (not (isManager(caller) or AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only manager or admins can create agency owners");
    };

    switch (userProfiles.get(agencyOwnerPrincipal)) {
      case (?_) { Runtime.trap("User already has a profile") };
      case (null) {};
    };

    // Validate password strength
    if (not validatePasswordStrength(initialPassword)) {
      Runtime.trap("Password must be at least 8 characters with uppercase, lowercase, number, and special character");
    };

    if (not isManager(caller)) {
      AccessControl.assignRole(accessControlState, caller, agencyOwnerPrincipal, #user);
    };
    let profile : UserProfile = {
      name = name;
      role = "AgencyOwner";
      agencyOwner = null;
      isManager = false;
      passwordHash = hashPassword(initialPassword);
      failedAttempts = 0;
      lockoutExpires = 0;
    };
    userProfiles.add(agencyOwnerPrincipal, profile);
    let agency : Agency = {
      id = agencyOwnerPrincipal;
      credits = 0.0;
    };
    agencies.add(agencyOwnerPrincipal, agency);
  };

  // Field Staff Management (Agency Owner only)
  public shared ({ caller }) func createFieldStaff(fieldStaffPrincipal : Principal, name : Text, initialPassword : Text) : async () {
    // Only authenticated users can create field staff
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can create field staff");
    };
    // Only agency owners can create field staff
    if (not isAgencyOwner(caller)) {
      Runtime.trap("Unauthorized: Only Agency Owners can create field staff");
    };

    switch (userProfiles.get(fieldStaffPrincipal)) {
      case (?_) { Runtime.trap("User already has a profile") };
      case (null) {};
    };

    // Validate password strength
    if (not validatePasswordStrength(initialPassword)) {
      Runtime.trap("Password must be at least 8 characters with uppercase, lowercase, number, and special character");
    };

    AccessControl.assignRole(accessControlState, caller, fieldStaffPrincipal, #user);
    let profile : UserProfile = {
      name = name;
      role = "FieldStaff";
      agencyOwner = ?caller;
      isManager = false;
      passwordHash = hashPassword(initialPassword);
      failedAttempts = 0;
      lockoutExpires = 0;
    };
    userProfiles.add(fieldStaffPrincipal, profile);
    fieldStaffToAgency.add(fieldStaffPrincipal, caller);
  };

  public query ({ caller }) func getAutos() : async [Auto] {
    if (isManager(caller)) {
      return autos.values().toArray();
    };
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view autos");
    };
    if (AccessControl.isAdmin(accessControlState, caller)) {
      return autos.values().toArray();
    };
    if (isAgencyOwner(caller)) {
      return autos.values().toArray().filter(func(auto : Auto) : Bool { auto.owner == caller });
    };
    if (isFieldStaff(caller)) {
      switch (getAgencyOwnerForFieldStaff(caller)) {
        case (null) { return [] };
        case (?agencyOwner) {
          return autos.values().toArray().filter(func(auto : Auto) : Bool { auto.owner == agencyOwner });
        };
      };
    };
    [];
  };

  public shared ({ caller }) func addAuto(code : Text, driverName : Text, autoNumber : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can add autos");
    };
    if (not isAgencyOwner(caller)) {
      Runtime.trap("Unauthorized: Only Agency Owners can add autos");
    };
    if (autos.containsKey(code)) {
      Runtime.trap("Auto already exists");
    };
    let auto : Auto = {
      code;
      driverName;
      autoNumber;
      owner = caller;
      isCollected = false;
    };
    autos.add(code, auto);
  };

  public shared ({ caller }) func editAuto(code : Text, driverName : Text, autoNumber : Text) : async () {
    if (not (isManager(caller) or AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can edit autos");
    };
    switch (autos.get(code)) {
      case (null) { Runtime.trap("Auto not found") };
      case (?auto) {
        if (not canManageAuto(caller, auto)) {
          Runtime.trap("Unauthorized: You can only edit your own autos");
        };
        let updatedAuto : Auto = {
          code;
          driverName;
          autoNumber;
          owner = auto.owner;
          isCollected = auto.isCollected;
        };
        autos.add(code, updatedAuto);
      };
    };
  };

  // Collection Management
  public shared ({ caller }) func markCollection(autoCode : Text, amount : Float) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can mark collections");
    };
    switch (autos.get(autoCode)) {
      case (null) { Runtime.trap("Auto not found") };
      case (?auto) {
        if (not canMarkCollection(caller, auto)) {
          Runtime.trap("Unauthorized: You can only mark collections for your agency's autos");
        };
        if (auto.isCollected) {
          Runtime.trap("Collection already marked as complete and cannot be reversed");
        };
        let updatedAuto : Auto = {
          code = auto.code;
          driverName = auto.driverName;
          autoNumber = auto.autoNumber;
          owner = auto.owner;
          isCollected = true;
        };
        autos.add(autoCode, updatedAuto);
        let record : CollectionRecord = {
          autoCode;
          amount;
          timestamp = Time.now();
          markedBy = caller;
        };
        collectionRecords.add(autoCode, record);
      };
    };
  };

  public query ({ caller }) func getCollectionReports() : async [CollectionRecord] {
    if (isManager(caller)) {
      return collectionRecords.values().toArray();
    };
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view collection reports");
    };
    if (AccessControl.isAdmin(accessControlState, caller)) {
      return collectionRecords.values().toArray();
    };
    if (isAgencyOwner(caller)) {
      return collectionRecords.values().toArray().filter(
        func(record : CollectionRecord) : Bool {
          switch (autos.get(record.autoCode)) {
            case (null) { false };
            case (?auto) { auto.owner == caller };
          };
        }
      );
    };
    if (isFieldStaff(caller)) {
      switch (getAgencyOwnerForFieldStaff(caller)) {
        case (null) { return [] };
        case (?agencyOwner) {
          return collectionRecords.values().toArray().filter(
            func(record : CollectionRecord) : Bool {
              switch (autos.get(record.autoCode)) {
                case (null) { false };
                case (?auto) { auto.owner == agencyOwner };
              };
            }
          );
        };
      };
    };
    [];
  };

  // Credit Management
  public shared ({ caller }) func purchaseCredits(amount : Float) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can purchase credits");
    };
    if (not isAgencyOwner(caller)) {
      Runtime.trap("Unauthorized: Only Agency Owners can purchase credits");
    };
    if (amount <= 0.0) {
      Runtime.trap("Amount must be positive");
    };
    switch (agencies.get(caller)) {
      case (null) { Runtime.trap("Agency not found") };
      case (?agency) {
        let updatedAgency : Agency = {
          id = agency.id;
          credits = agency.credits + amount;
        };
        agencies.add(caller, updatedAgency);
      };
    };
  };

  public query ({ caller }) func getAgencyCredits() : async Float {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view credits");
    };
    if (not isAgencyOwner(caller)) {
      Runtime.trap("Unauthorized: Only Agency Owners can view credits");
    };
    switch (agencies.get(caller)) {
      case (null) { 0.0 };
      case (?agency) { agency.credits };
    };
  };

  // Admin Functions
  public shared ({ caller }) func deductDailyCredits() : async () {
    if (not (isManager(caller) or AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only manager or admins can deduct daily credits");
    };
    if (processedCollections) { return () };
    let deductionAmount = 0.50;
    let today = Time.now();
    let oneDayInNanos : Int = 24 * 60 * 60 * 1_000_000_000;
    let agencyCollections = Map.empty<Principal, Nat>();
    for ((autoCode, record) in collectionRecords.entries()) {
      if (today - record.timestamp < oneDayInNanos) {
        switch (autos.get(autoCode)) {
          case (null) {};
          case (?auto) {
            let currentCount = switch (agencyCollections.get(auto.owner)) {
              case (null) { 0 };
              case (?count) { count };
            };
            agencyCollections.add(auto.owner, currentCount + 1);
          };
        };
      };
    };
    for ((agencyId, collectionCount) in agencyCollections.entries()) {
      switch (agencies.get(agencyId)) {
        case (null) {};
        case (?agency) {
          let totalDeduction = collectionCount.toFloat() * deductionAmount;
          let updatedAgency : Agency = {
            id = agency.id;
            credits = agency.credits - totalDeduction;
          };
          agencies.add(agencyId, updatedAgency);
        };
      };
    };
    processedCollections := true;
  };
};

