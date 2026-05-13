import useSWR from 'swr';

const fetcher = (url) =>
  fetch(url).then((res) => {
    if (!res.ok) throw new Error(`API error: ${res.status}`);
    return res.json();
  });

/**
 * Custom SWR hook to fetch and cache all assets.
 * Falls back to `initialAssets` from SSR as seed data.
 *
 * @param {Array} initialAssets - SSR seed data from getServerSideProps
 */
export function useAssets(initialAssets = []) {
  const { data, error, isLoading, mutate } = useSWR('/api/assets', fetcher, {
    fallbackData: initialAssets,
    dedupingInterval: 30_000,      // 30s — won't re-fetch within this window
    revalidateOnFocus: false,       // prevents refetch when user switches tabs
    revalidateOnReconnect: true,    // refetch when network reconnects
    keepPreviousData: true,         // show stale data while revalidating
    onError: (err) => {
      console.error('❌ useAssets SWR error:', err);
    },
  });

  return {
    assets: data ?? initialAssets,
    isLoading,
    isError: !!error,
    mutate,
  };
}
