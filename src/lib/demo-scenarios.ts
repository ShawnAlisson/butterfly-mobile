import type { DemoScenario } from "@/types";

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: "coffee-shop",
    title: "Coffee Shop",
    prompt:
      "A local coffee shop chain with 12 locations, baristas, suppliers, loyal customers, seasonal demand, and thin margins.",
    decision: "Increase coffee prices by 15%",
    ecosystemId: "coffee-shop",
  },
  {
    id: "saas-company",
    title: "SaaS Company",
    prompt:
      "Create a SaaS company with enterprise customers, sales teams, marketing, engineering, customer success, investors and subscription revenue.",
    decision: "Launch AI features",
    ecosystemId: "saas-company",
  },
  {
    id: "airline",
    title: "Airline",
    prompt:
      "A regional airline with fleet operations, pilots, ground crew, fuel suppliers, passengers, routes across Europe, and competitive pricing.",
    decision: "Fuel costs increase by 40%",
    ecosystemId: "airline",
  },
  {
    id: "city",
    title: "City Government",
    prompt:
      "A mid-size city with residents, businesses, public services, infrastructure, tax revenue, housing market, and tourism.",
    decision: "Increase property taxes by 8%",
    ecosystemId: "city",
  },
];
