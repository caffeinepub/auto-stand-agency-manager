import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { useInternetIdentity } from './useInternetIdentity';
import { Principal } from '@dfinity/principal';
import type { UserProfile, Auto, CollectionRecord } from '../backend';

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useCreateAgencyOwner() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      agencyOwnerPrincipal,
      name,
      initialPassword,
    }: {
      agencyOwnerPrincipal: Principal;
      name: string;
      initialPassword: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createAgencyOwner(agencyOwnerPrincipal, name, initialPassword);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
}

export function useCreateFieldStaff() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      fieldStaffPrincipal,
      name,
      initialPassword,
    }: {
      fieldStaffPrincipal: Principal;
      name: string;
      initialPassword: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createFieldStaff(fieldStaffPrincipal, name, initialPassword);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
}

export function useChangePassword() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async ({
      oldPassword,
      newPassword,
    }: {
      oldPassword: string;
      newPassword: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.changePassword(oldPassword, newPassword);
    },
  });
}

export function useResetPassword() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async ({
      user,
      newPassword,
    }: {
      user: Principal;
      newPassword: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.resetPassword(user, newPassword);
    },
  });
}

export function useGetAutos() {
  const { actor, isFetching } = useActor();

  return useQuery<Auto[]>({
    queryKey: ['autos'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAutos();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddAuto() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      code,
      driverName,
      autoNumber,
    }: {
      code: string;
      driverName: string;
      autoNumber: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addAuto(code, driverName, autoNumber);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['autos'] });
    },
  });
}

export function useEditAuto() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      code,
      driverName,
      autoNumber,
    }: {
      code: string;
      driverName: string;
      autoNumber: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.editAuto(code, driverName, autoNumber);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['autos'] });
    },
  });
}

export function useMarkCollection() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ autoCode, amount }: { autoCode: string; amount: number }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.markCollection(autoCode, amount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['autos'] });
      queryClient.invalidateQueries({ queryKey: ['collectionReports'] });
    },
  });
}

export function useGetCollectionReports() {
  const { actor, isFetching } = useActor();

  return useQuery<CollectionRecord[]>({
    queryKey: ['collectionReports'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCollectionReports();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAgencyCredits() {
  const { actor, isFetching } = useActor();

  return useQuery<number>({
    queryKey: ['agencyCredits'],
    queryFn: async () => {
      if (!actor) return 0;
      return actor.getAgencyCredits();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 10000,
  });
}

export function usePurchaseCredits() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (amount: number) => {
      if (!actor) throw new Error('Actor not available');
      return actor.purchaseCredits(amount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agencyCredits'] });
    },
  });
}
