interface SearchTodosType {
  searchText: string;
  setSearchText: React.Dispatch<React.SetStateAction<string>>;
}

// タスク名・メモを対象にしたキーワード検索欄。入力のたびに一覧が絞り込まれる。
const SearchTodos = ({ searchText, setSearchText }: SearchTodosType) => {
  return (
    <div className="relative w-full mb-2">
      <input
        type="text"
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
        placeholder="タスクを検索する。"
        aria-label="タスクを検索する"
        className="w-full py-2 px-2 pr-8 rounded shadow border-gray-400 border dark:bg-gray-700 dark:text-gray-100 dark:border-gray-600"
      />
      {searchText !== "" && (
        <button
          type="button"
          aria-label="検索をクリア"
          onClick={() => setSearchText("")}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
        >
          ×
        </button>
      )}
    </div>
  );
};

export default SearchTodos;
