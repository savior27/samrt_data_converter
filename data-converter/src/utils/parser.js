/**
 * Smart Data Parser Engine
 * Dynamically extracts fields without predefined columns
 * Handles OCR typos and unstructured text
 */

/**
 * Normalizes common OCR mistakes to clean keys.
 */
const normalizeKey = (rawKey) => {
  let key = rawKey.trim();
  
  // Handle common OCR typos
  const typoMap = {
    'narne': 'Name',
    'nane': 'Name',
    'sa1ary': 'Salary',
    'salry': 'Salary',
    'ag3': 'Age',
    'emai1': 'Email',
    'emall': 'Email',
    '0ffice': 'Office',
    'deparment': 'Department'
  };

  const lowerKey = key.toLowerCase();
  if (typoMap[lowerKey]) {
    return typoMap[lowerKey];
  }

  // Convert to Title Case for nice column headers
  return key.split(' ')
    .filter(word => word.length > 0)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};

/**
 * Extracts a key-value pair from a single unstructured line.
 */
const extractField = (line) => {
  // 1. Explicit Separators: :, =, -, .....
  // e.g. "Name = Leykun", "Age: 23", "NAME.....Leykun", "Name - Leykun"
  const explicitRegex = /^([A-Za-z\s]+?)\s*[:=\-]+\s*(.+)$|^([A-Za-z\s]+?)\.{2,}\s*(.+)$/i;
  let match = line.match(explicitRegex);
  
  if (match) {
    const key = match[1] || match[3];
    const value = match[2] || match[4];
    return { key: normalizeKey(key), value: value.trim() };
  }

  // 2. Space Separator (e.g., "Salary 5000", "Age 23")
  // Restrict key to a few words to avoid matching regular sentences
  const spaceRegex = /^([A-Za-z]{2,15}(?:\s[A-Za-z]{2,15}){0,2})\s+([A-Za-z0-9@$,.\s]+)$/i;
  match = line.match(spaceRegex);
  
  if (match) {
    const key = match[1].trim();
    // Extra validation to avoid extracting full sentences
    const ignoreList = ['the', 'and', 'this', 'that', 'for', 'with', 'from'];
    if (!ignoreList.includes(key.toLowerCase().split(' ')[0])) {
      return { key: normalizeKey(key), value: match[2].trim() };
    }
  }

  return null;
};

export const parseUnstructuredText = (text) => {
  const records = [];
  const lines = text.split('\n').map(line => line.trim());
  
  if (lines.length === 0) return records;

  // 1. Detect Tabular Data (CSV, TSV, Pipe-separated)
  const delimiters = [',', '\t', '|'];
  for (const delimiter of delimiters) {
    const nonEmptyLines = lines.filter(l => l.length > 0);
    if (nonEmptyLines.length > 1) {
      const headerParts = nonEmptyLines[0].split(delimiter);
      if (headerParts.length > 1) {
        const secondLineParts = nonEmptyLines[1].split(delimiter);
        // If columns match, assume it's tabular
        if (headerParts.length === secondLineParts.length) {
          const headers = headerParts.map(h => normalizeKey(h.trim()));
          
          for (let i = 1; i < nonEmptyLines.length; i++) {
            const parts = nonEmptyLines[i].split(delimiter);
            // Allow lines that have at least some columns (handle missing trailing commas)
            if (parts.length > 0 && parts.length <= headers.length) {
              const record = {};
              record._columnNames = {};
              headers.forEach((header, index) => {
                const columnId = header.toLowerCase().replace(/[^a-z0-9]/g, '');
                let val = parts[index] !== undefined ? parts[index].trim() : '';
                // Handle numbers correctly but keep strings intact
                record[columnId] = isNaN(Number(val)) || val === '' ? val : Number(val);
                record._columnNames[columnId] = header;
              });
              records.push(record);
            }
          }
          return records;
        }
      }
    }
  }

  // 1.5 Detect Flattened Table
  const nonEmptyLines = lines.filter(l => l.length > 0);
  if (nonEmptyLines.length > 10) {
    let extractMatchCount = 0;
    for (const line of nonEmptyLines) {
      if (extractField(line)) extractMatchCount++;
    }

    if (extractMatchCount / nonEmptyLines.length < 0.5) {
      let bestC = 0;
      let maxConsistency = 0;
      
      for (let c = 2; c <= Math.min(30, nonEmptyLines.length / 2); c++) {
        let consistency = 0;
        const fullRows = Math.floor(nonEmptyLines.length / c) - 1; // excluding header
        if (fullRows < 1) continue;
        
        for (let col = 0; col < c; col++) {
          let numberCount = 0;
          let stringCount = 0;
          for (let row = 1; row <= fullRows; row++) {
            const val = nonEmptyLines[row * c + col];
            const cleanVal = val.replace(/[%$,]/g, '').trim();
            if (!isNaN(Number(cleanVal)) && cleanVal !== '') {
              numberCount++;
            } else {
              stringCount++;
            }
          }
          consistency += Math.max(numberCount, stringCount);
        }
        if (consistency > maxConsistency) {
          maxConsistency = consistency;
          bestC = c;
        }
      }
      
      const totalDataCells = bestC * (Math.floor(nonEmptyLines.length / bestC) - 1);
      if (bestC > 1 && (maxConsistency / totalDataCells > 0.8)) {
        const headers = nonEmptyLines.slice(0, bestC).map(h => normalizeKey(h.trim()));
        const numRows = Math.floor(nonEmptyLines.length / bestC);
        for (let i = 1; i < numRows; i++) {
          const record = {};
          record._columnNames = {};
          for (let j = 0; j < bestC; j++) {
            const val = nonEmptyLines[i * bestC + j] ? nonEmptyLines[i * bestC + j].trim() : '';
            const columnId = headers[j].toLowerCase().replace(/[^a-z0-9]/g, '');
            const cleanVal = val.replace(/,/g, '');
            const isNum = !isNaN(Number(cleanVal)) && cleanVal !== '' && !val.includes('%');
            record[columnId] = isNum ? Number(cleanVal) : val;
            record._columnNames[columnId] = headers[j];
          }
          records.push(record);
        }
        
        // Add trailing cells as the last record if there's any
        if (nonEmptyLines.length % bestC !== 0) {
          const record = {};
          record._columnNames = {};
          for (let j = 0; j < bestC; j++) {
            const val = nonEmptyLines[numRows * bestC + j] ? nonEmptyLines[numRows * bestC + j].trim() : '';
            const columnId = headers[j].toLowerCase().replace(/[^a-z0-9]/g, '');
            const cleanVal = val.replace(/,/g, '');
            const isNum = !isNaN(Number(cleanVal)) && cleanVal !== '' && !val.includes('%');
            record[columnId] = isNum ? Number(cleanVal) : val;
            record._columnNames[columnId] = headers[j];
          }
          records.push(record);
        }
        
        return records;
      }
    }
  }

  // 2. Existing key-value pair parsing
  let currentRecord = {};
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    if (line === '') {
      if (Object.keys(currentRecord).length > 0) {
        records.push({ ...currentRecord });
        currentRecord = {};
      }
      continue;
    }

    const field = extractField(line);
    if (field) {
      const columnId = field.key.toLowerCase().replace(/[^a-z0-9]/g, '');
      
      if (currentRecord[columnId]) {
        records.push({ ...currentRecord });
        currentRecord = {};
      }
      
      let val = field.value;
      currentRecord[columnId] = isNaN(Number(val)) || val === '' ? val : Number(val);
      
      if (!currentRecord._columnNames) currentRecord._columnNames = {};
      currentRecord._columnNames[columnId] = field.key;
    }
  }

  if (Object.keys(currentRecord).length > 0) {
    if (Object.keys(currentRecord).length === 1 && currentRecord._columnNames) {
       // do nothing
    } else {
       records.push(currentRecord);
    }
  }

  return records;
};
