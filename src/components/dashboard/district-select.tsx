import { Select } from "@/components/form";
import { PROVINCES } from "@/schools/districts";

// All 77 districts, grouped by province.
export function DistrictSelect({ defaultValue }: { defaultValue: string }) {
  return (
    <Select label="District" name="district" required defaultValue={defaultValue}>
      <option value="">Choose a district</option>
      {Object.entries(PROVINCES).map(([province, districts]) => (
        <optgroup key={province} label={province}>
          {districts.map((district) => (
            <option key={district}>{district}</option>
          ))}
        </optgroup>
      ))}
    </Select>
  );
}