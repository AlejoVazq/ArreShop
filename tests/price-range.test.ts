import { expect, it } from "vitest";
import { priceRange } from "@/lib/domain/price-range";

it("lee precios escritos con y sin puntos", () => expect(priceRange("10.000", "25000")).toEqual({ min: 1000000, max: 2500000 }));
it("da vuelta los que vienen al revés", () => expect(priceRange("500", "100")).toEqual({ min: 10000, max: 50000 }));
it("ignora lo que no es un precio", () => expect(priceRange("barato", "-5")).toEqual({ min: undefined, max: undefined }));
it("ignora números que no entran en la base", () => expect(priceRange("1", "99999999999")).toEqual({ min: 100, max: undefined }));
