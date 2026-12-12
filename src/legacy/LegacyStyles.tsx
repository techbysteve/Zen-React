import { Outlet } from "react-router-dom";
import bootstrap from "bootstrap/dist/css/bootstrap.min.css?inline";
import "./legacy.css";

export default function LegacyStyles() {
  return (
    <div className="legacy" data-bs-theme="light">
      <style>{`@scope (.legacy) { ${bootstrap} }`}</style>
      <Outlet />
    </div>
  );
}
