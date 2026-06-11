

export interface MatchField {
  label: string;
  rv:    string;
  sv:    string;
}

export interface DeviceMatch {
  id:          string;
  recoveredId: string;
  reportId:    string;
  matchType:   'Exact IMEI' | 'Exact Serial' | 'Partial Match';
  confidence:  number;
  fields:      MatchField[];
  recovered:   any;
  report:      any;
}

export function computeMatches(stolen: any[], recovered: any[]): DeviceMatch[] {
  const out: DeviceMatch[] = [];

  for (const rec of recovered) {
    for (const rpt of stolen) {
      const id = `${rec.id}::${rpt.id}`;
      let matchType: DeviceMatch['matchType'] | null = null;
      let confidence = 0;
      let fields: MatchField[] = [];

      if (rec.imei && rpt.imei && rec.imei !== 'N/A' && rpt.imei !== 'N/A' && rec.imei === rpt.imei) {
        matchType  = 'Exact IMEI';
        confidence = 98;
        fields     = [{ label: 'IMEI', rv: rec.imei, sv: rpt.imei }];
        if (rec.serial === rpt.serial && rec.serial !== 'N/A')
          fields.push({ label: 'Serial', rv: rec.serial, sv: rpt.serial });
        if (rec.brand === rpt.brand)
          fields.push({ label: 'Brand', rv: rec.brand, sv: rpt.brand });
        if (rec.model === rpt.model)
          fields.push({ label: 'Model', rv: rec.model, sv: rpt.model });
        if (rec.color === rpt.color)
          fields.push({ label: 'Color', rv: rec.color, sv: rpt.color });
        if (rec.deviceType === rpt.deviceType)
          fields.push({ label: 'Device Type', rv: rec.deviceType, sv: rpt.deviceType });

      } else if (rec.serial && rpt.serial && rec.serial !== 'N/A' && rpt.serial !== 'N/A' && rec.serial === rpt.serial) {
        matchType  = 'Exact Serial';
        confidence = 95;
        fields     = [{ label: 'Serial', rv: rec.serial, sv: rpt.serial }];
        if (rec.brand === rpt.brand)
          fields.push({ label: 'Brand', rv: rec.brand, sv: rpt.brand });
        if (rec.model === rpt.model)
          fields.push({ label: 'Model', rv: rec.model, sv: rpt.model });
        if (rec.deviceType === rpt.deviceType)
          fields.push({ label: 'Device Type', rv: rec.deviceType, sv: rpt.deviceType });

      } else {
        let score = 0;
        const partialFields: MatchField[] = [];
        if (rec.deviceType === rpt.deviceType && rec.deviceType) { score += 15; partialFields.push({ label: 'Device Type', rv: rec.deviceType, sv: rpt.deviceType }); }
        if (rec.brand === rpt.brand && rec.brand)                 { score += 30; partialFields.push({ label: 'Brand', rv: rec.brand, sv: rpt.brand }); }
        if (rec.model === rpt.model && rec.model)                 { score += 40; partialFields.push({ label: 'Model', rv: rec.model, sv: rpt.model }); }
        if (rec.color === rpt.color && rec.color)                 { score += 15; partialFields.push({ label: 'Color', rv: rec.color, sv: rpt.color }); }
        if (score >= 55) {
          matchType  = 'Partial Match';
          confidence = Math.min(score, 89);
          fields     = partialFields;
        }
      }

      if (matchType) {
        out.push({ id, recoveredId: rec.id, reportId: rpt.id, matchType, confidence, fields, recovered: rec, report: rpt });
      }
    }
  }

  return out.sort((a, b) => b.confidence - a.confidence);
}
