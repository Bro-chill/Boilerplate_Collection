import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("payment-result", "routes/payment-result.tsx"),
] satisfies RouteConfig;
