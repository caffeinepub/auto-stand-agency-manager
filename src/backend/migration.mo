import Map "mo:core/Map";
import Text "mo:core/Text";
import Principal "mo:core/Principal";

module {
  type OldUserProfile = {
    name : Text;
    role : Text;
    agencyOwner : ?Principal;
    isManager : Bool;
  };

  type OldActor = {
    userProfiles : Map.Map<Principal, OldUserProfile>;
  };

  type NewUserProfile = {
    name : Text;
    role : Text;
    agencyOwner : ?Principal;
    isManager : Bool;
    passwordHash : Text;
    failedAttempts : Nat;
    lockoutExpires : Int;
  };

  type NewActor = {
    userProfiles : Map.Map<Principal, NewUserProfile>;
  };

  public func run(old : OldActor) : NewActor {
    let newUserProfiles = old.userProfiles.map<Principal, OldUserProfile, NewUserProfile>(
      func(_p, oldProfile) {
        { oldProfile with
          passwordHash = "";
          failedAttempts = 0;
          lockoutExpires = 0;
        };
      }
    );
    { userProfiles = newUserProfiles };
  };
};

