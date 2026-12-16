
import "./loading.css";

export default function Loading() {
  return (
    <div className="assetflow-page-loading" role="status">
      <div className="assetflow-loading-logo">
        <span className="assetflow-loading-cube">
          <svg
            width="30"
            height="30"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
          >
            <path d="M12 2 21 7v10l-9 5-9-5V7z" />
            <path d="m3 7 9 5 9-5M12 12v10" />
          </svg>
        </span>
      </div>

      <h2>AssetFlow</h2>
      <p>Preparing your workspace...</p>

      <div className="assetflow-loading-track">
        <div className="assetflow-loading-bar" />
      </div>

      <span className="sr-only">
        Loading page, please wait.
      </span>
    </div>
  );
}
