import { Navigate, useParams } from "react-router-dom";

export default function SubCategoryDetails() {
  const { slug } = useParams();
  const search = new URLSearchParams({ subcategory: slug ?? "" });
  return <Navigate to={`/browse-product?${search}`} replace />;
}
