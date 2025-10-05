import { useState, useTransition, Suspense, use } from "react";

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
		<div style={{ marginTop: "20px" }}>
			<h3>検索結果: "{query}"</h3>
			{results.length === 0 ? (
				<p style={{ color: "#999" }}>結果がありません</p>
			) : (
				<ul style={{ listStyle: "none", padding: 0 }}>
					{results.map((result, i) => (
						<li
							key={i}
							style={{
								padding: "10px",
								margin: "5px 0",
								background: "#f0f0f0",
								borderRadius: "4px",
							}}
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
		<div style={{ padding: "40px", maxWidth: "600px", margin: "0 auto" }}>
			<div
				style={{
					display: "flex",
					alignItems: "center",
					marginBottom: "20px",
				}}
			>
				<Input onChange={handleChange} />
				{isPending && (
					<>
						<Spinner />
						<span style={{ marginLeft: "10px", color: "#3498db" }}>
							更新中...
						</span>
					</>
				)}
			</div>

			<div
				style={{
					border: "1px solid #e0e0e0",
					borderRadius: "8px",
					padding: "20px",
					minHeight: "200px",
					opacity: isPending ? 0.6 : 1,
					transition: "opacity 0.3s",
				}}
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
			style={{
				flex: 1,
				padding: "12px",
				fontSize: "16px",
				border: "2px solid #ddd",
				borderRadius: "8px",
				outline: "none",
				transition: "border-color 0.3s",
			}}
			onFocus={(e) => (e.currentTarget.style.borderColor = "#3498db")}
			onBlur={(e) => (e.currentTarget.style.borderColor = "#ddd")}
		/>
	);
}

function Spinner() {
	return (
		<span
			style={{
				display: "inline-block",
				width: "20px",
				height: "20px",
				border: "3px solid #f3f3f3",
				borderTop: "3px solid #3498db",
				borderRadius: "50%",
				animation: "spin 1s linear infinite",
				marginLeft: "10px",
			}}
		>
			<style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
		</span>
	);
}

function LoadingResults() {
	return (
		<div
			style={{
				marginTop: "20px",
				padding: "20px",
				background: "#f9f9f9",
				borderRadius: "8px",
				textAlign: "center",
			}}
		>
			<div>🔍 検索中...</div>
			<div style={{ marginTop: "10px" }}>
				<Spinner />
			</div>
		</div>
	);
}

export default App;
