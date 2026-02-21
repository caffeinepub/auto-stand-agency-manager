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
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (name: string) => {
      if (!actor) throw new Error('Actor not available');
      if (!identity) throw new Error('Not authenticated');
      
      // Use the caller's principal (the person being created as agency owner)
      const principal = identity.getPrincipal();
      const result = await actor.createAgencyOwner(principal, name);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agencies'] });
    },
  });
}

export function useCreateFieldStaff() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (name: string) => {
      if (!actor) throw new Error('Actor not available');
      if (!identity) throw new Error('Not authenticated');
      
      // Use the caller's principal (the person being created as field staff)
      const principal = identity.getPrincipal();
      const result = await actor.createFieldStaff(principal, name);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fieldStaff'] });
    },
  });
}

export function useGetAutos() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Auto[]>({
    queryKey: ['autos'],
    queryFn: async () => {
      if (!actor) return [];
      const result = await actor.getAutos();
      return result;
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 2000, // Real-time sync every 2 seconds
  });
}

export function useAddAuto() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ code, driverName, autoNumber }: { code: string; driverName: string; autoNumber: string }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.addAuto(code, driverName, autoNumber);
    },
    onSuccess: async () => {
      // Invalidate and refetch immediately
      await queryClient.invalidateQueries({ queryKey: ['autos'] });
      await queryClient.refetchQueries({ queryKey: ['autos'] });
    },
  });
}

export function useEditAuto() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ code, driverName, autoNumber }: { code: string; driverName: string; autoNumber: string }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.editAuto(code, driverName, autoNumber);
    },
    onSuccess: async () => {
      // Invalidate and refetch immediately
      await queryClient.invalidateQueries({ queryKey: ['autos'] });
      await queryClient.refetchQueries({ queryKey: ['autos'] });
    },
  });
}

export function useMarkCollection() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ autoCode, amount }: { autoCode: string; amount: number }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.markCollection(autoCode, amount);
    },
    onSuccess: async () => {
      // Invalidate and refetch immediately
      await queryClient.invalidateQueries({ queryKey: ['autos'] });
      await queryClient.invalidateQueries({ queryKey: ['collectionReports'] });
      await queryClient.refetchQueries({ queryKey: ['autos'] });
      await queryClient.refetchQueries({ queryKey: ['collectionReports'] });
    },
  });
}

export function useGetCollectionReports() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<CollectionRecord[]>({
    queryKey: ['collectionReports'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCollectionReports();
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 5000, // Real-time updates every 5 seconds
  });
}

export function useGetAgencyCredits() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<number>({
    queryKey: ['agencyCredits'],
    queryFn: async () => {
      if (!actor) return 0;
      return actor.getAgencyCredits();
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 10000, // Auto-refresh every 10 seconds
  });
}

export function usePurchaseCredits() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (amount: number) => {
      if (!actor) throw new Error('Actor not available');
      await actor.purchaseCredits(amount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agencyCredits'] });
    },
  });
}
