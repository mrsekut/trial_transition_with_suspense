import { useState, useTransition, Suspense, use } from "react";
import "./index.css";

// 重い処理をシミュレート（指定時間待機）
function delay(ms: number) {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

// データ取得をシミュレート（キャッシュ付き）
const cache = new Map<string, Promise<string[]>>();

function fetchSearchResults(query: string): Promise<string[]> {
	if (!cache.has(query)) {
		cache.set(
			query,
			delay(2000).then(() => {
				if (query === "") return [];
				return Array.from(
					{ length: 5 },
					(_, i) => `Result ${i + 1} for "${query}"`
				);
			})
		);
	}
	return cache.get(query)!;
}

// 検索結果コンポーネント（Suspenseで動作）
function SearchResults({ query }: { query: string }) {
	const results = use(fetchSearchResults(query));

	return (
		<div className="mt-5">
			<h3 className="text-lg font-semibold">検索結果: "{query}"</h3>
			{results.length === 0 ? (
				<p className="text-gray-400">結果がありません</p>
			) : (
				<ul className="list-none p-0">
					{results.map((result, i) => (
						<li
							key={i}
							className="p-2.5 my-1.5 bg-gray-100 rounded"
						>
							{result}
						</li>
					))}
				</ul>
			)}
		</div>
	);
}

function App() {
	const [query, setQuery] = useState("");
	const [isPending, startTransition] = useTransition();

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const newQuery = e.target.value;

		// useTransitionで状態更新をラップ
		startTransition(() => {
			setQuery(newQuery);
		});
	};

	return (
		<div className="p-10 max-w-3xl mx-auto">
			<div className="flex items-center mb-5">
				<Input onChange={handleChange} />
				{isPending && (
					<>
						<Spinner />
						<span className="ml-2.5 text-blue-500">
							更新中...
						</span>
					</>
				)}
			</div>

			<div
				className={`border border-gray-300 rounded-lg p-5 min-h-[200px] transition-opacity duration-300 ${
					isPending ? "opacity-60" : "opacity-100"
				}`}
			>
				<Suspense fallback={<LoadingResults />}>
					<SearchResults query={query} />
				</Suspense>
			</div>
		</div>
	);
}

function Input({
	onChange,
}: {
	onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
	return (
		<input
			type="text"
			placeholder="検索キーワードを入力..."
			onChange={onChange}
			className="flex-1 p-3 text-base border-2 border-gray-300 rounded-lg outline-none transition-colors duration-300 focus:border-blue-500"
		/>
	);
}

function Spinner() {
	return (
		<span className="inline-block w-5 h-5 border-[3px] border-gray-100 border-t-blue-500 rounded-full animate-spin ml-2.5" />
	);
}

function LoadingResults() {
	return (
		<div className="mt-5 p-5 bg-gray-50 rounded-lg text-center">
			<div>🔍 検索中...</div>
			<div className="mt-2.5">
				<Spinner />
			</div>
		</div>
	);
}

export default App;
