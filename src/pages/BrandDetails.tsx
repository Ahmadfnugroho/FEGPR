import { Navigate, useParams } from "react-router-dom";

export default function BrandDetails() {
  const { slug } = useParams();
  const search = new URLSearchParams({ brand: slug ?? "" });
  return <Navigate to={`/browse-product?${search}`} replace />;
}
