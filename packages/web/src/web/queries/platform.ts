import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { orpc } from "../lib/api";
import type { AppRouterClient } from "../../api";
type Dashboard = Awaited<ReturnType<AppRouterClient["student"]["dashboard"]>>;
type LibraryDocument = Awaited<
  ReturnType<AppRouterClient["library"]["list"]>
>[number];
export function useCategories() {
  return useQuery(orpc.library.categories.queryOptions());
}
export function useDocuments(
  input: {
    q?: string;
    categoryId?: number;
    format?: string;
    sort?: "popular" | "recent" | "title";
  } = {},
) {
  return useQuery(
    orpc.library.list.queryOptions({
      input: { q: input.q ?? "", sort: input.sort ?? "recent", ...input },
    }),
  );
}
export function useDocument(id: number) {
  return useQuery(
    orpc.library.get.queryOptions({ input: { id }, retry: false }),
  );
}
export function useMe() {
  return useQuery(orpc.student.me.queryOptions());
}
export function useDashboard(enabled = true) {
  return useQuery(orpc.student.dashboard.queryOptions({ enabled }));
}
export function useAdmin(enabled = true) {
  return useQuery(
    orpc.administration.overview.queryOptions({ enabled, retry: false }),
  );
}
export function useFavorite() {
  const qc = useQueryClient();
  const queryKey = orpc.student.dashboard.queryOptions().queryKey;
  return useMutation(
    orpc.student.favorite.mutationOptions({
      onMutate: async ({ id, saved, folder }) => {
        await qc.cancelQueries({ queryKey });
        const previous = qc.getQueryData<Dashboard>(queryKey);
        const listed = qc
          .getQueriesData<LibraryDocument[]>({
            queryKey: orpc.library.list.key(),
          })
          .flatMap(([, data]) => data ?? [])
          .find((doc) => doc.id === id);
        const detailed = qc.getQueryData(
          orpc.library.get.queryOptions({ input: { id } }).queryKey,
        );
        const document =
          listed ?? (detailed ? { ...detailed, downloadCount: 0 } : undefined);
        qc.setQueryData<Dashboard>(queryKey, (current) => {
          const dashboard = current ?? {
            favorites: [],
            recent: [],
            downloads: [],
          };
          const favorites = dashboard.favorites.filter((doc) => doc.id !== id);
          const existing = dashboard.favorites.find((doc) => doc.id === id);
          if (saved && (document || existing))
            favorites.push({ ...(document ?? existing!), folder });
          return { ...dashboard, favorites };
        });
        return { previous };
      },
      onError: (_error, _input, context) => {
        if (context?.previous) qc.setQueryData(queryKey, context.previous);
        else qc.removeQueries({ queryKey });
      },
      onSettled: () =>
        qc.invalidateQueries({ queryKey: orpc.student.dashboard.key() }),
    }),
  );
}
export function useDownload() {
  const qc = useQueryClient();
  return useMutation(
    orpc.library.download.mutationOptions({
      onSuccess: async ({ url, filename }) => {
        const response = await fetch(url);
        if (!response.ok)
          throw new Error("تعذّر جلب الملف. حاول التحميل مجدداً.");
        const blobUrl = URL.createObjectURL(await response.blob());
        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(blobUrl), 30000);
        qc.invalidateQueries({ queryKey: orpc.student.dashboard.key() });
        qc.invalidateQueries({ queryKey: orpc.library.key() });
      },
    }),
  );
}
