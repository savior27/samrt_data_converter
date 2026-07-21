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

/**
 * Main parsing function.
 * Splits text into multiple dynamic records.
 */
export const parseUnstructuredText = (text) => {
  const records = [];
  const lines = text.split('\n').map(line => line.trim());
  
  let currentRecord = {};
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // Blank lines might indicate a new record if we already have data
    if (line === '') {
      if (Object.keys(currentRecord).length > 0) {
        records.push({ ...currentRecord });
        currentRecord = {};
      }
      continue;
    }

    const field = extractField(line);
    if (field) {
      // Create a unique internal ID for the column mapping
      const columnId = field.key.toLowerCase().replace(/[^a-z0-9]/g, '');
      
      // If the current record already has this field, assume it's a new record block
      if (currentRecord[columnId]) {
        records.push({ ...currentRecord });
        currentRecord = {};
      }
      
      currentRecord[columnId] = field.value;
      // We also store the original display name of the key as a hidden property
      // to help Context know what the column should be named.
      if (!currentRecord._columnNames) currentRecord._columnNames = {};
      currentRecord._columnNames[columnId] = field.key;
    }
  }

  // Push the final record if it contains data
  if (Object.keys(currentRecord).length > 0) {
    // Delete the temporary _columnNames if it's empty (just a safety check)
    if (Object.keys(currentRecord).length === 1 && currentRecord._columnNames) {
       // do nothing
    } else {
       records.push(currentRecord);
    }
  }

  return records;
};
