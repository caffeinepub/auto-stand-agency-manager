import Map "mo:core/Map";
import Float "mo:core/Float";
import Principal "mo:core/Principal";
import Time "mo:core/Time";

module {
  // Actor types for migration
  type OldActor = {
    autos : Map.Map<Text, Auto>;
    collectionRecords : Map.Map<Text, CollectionRecord>;
    agencies : Map.Map<Principal, Agency>;
    userProfiles : Map.Map<Principal, OldUserProfile>;
    fieldStaffToAgency : Map.Map<Principal, Principal>;
    processedCollections : Bool;
  };

  type NewActor = {
    autos : Map.Map<Text, Auto>;
    collectionRecords : Map.Map<Text, CollectionRecord>;
    agencies : Map.Map<Principal, Agency>;
    userProfiles : Map.Map<Principal, NewUserProfile>;
    fieldStaffToAgency : Map.Map<Principal, Principal>;
    processedCollections : Bool;
    managerUserId : Text;
  };

  // Types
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

  type OldUserProfile = {
    name : Text;
    role : Text;
    agencyOwner : ?Principal;
  };

  type NewUserProfile = {
    name : Text;
    role : Text;
    agencyOwner : ?Principal;
    isManager : Bool;
  };

  public func run(old : OldActor) : NewActor {
    let newUserProfiles = old.userProfiles.map<Principal, OldUserProfile, NewUserProfile>(
      func(_principal, oldProfile) {
        { oldProfile with isManager = false };
      }
    );

    {
      old with
      userProfiles = newUserProfiles;
      managerUserId = "2vxsx-fae";
    };
  };
};
