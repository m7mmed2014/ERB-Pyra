import { Client } from '@notionhq/client';

const notion = new Client({ auth: process.env.NOTION_API_KEY });

/* ------------------------------------------------------------------ */
/* In-memory cache with TTL                                              */
/* ------------------------------------------------------------------ */
const CACHE_TTL_MS = 60_000; // 60 seconds
const _cache = new Map();

function getCached(key) {
  const entry = _cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL_MS) {
    _cache.delete(key);
    return null;
  }
  return entry.data;
}

function setCache(key, data) {
  _cache.set(key, { data, timestamp: Date.now() });
}

/** Bust the assets cache immediately after any mutation */
function invalidateAssetsCache() {
  _cache.delete(`assets:${ASSETS_DB_ID}`);
}

const ASSETS_DB_ID = process.env.NOTION_DATABASE_ID;

const getSafe = (prop) => {
  if (!prop) return '';
  if (prop.rich_text) return prop.rich_text[0]?.plain_text || '';
  if (prop.title) return prop.title[0]?.plain_text || '';
  if (prop.select) return prop.select.name || '';
  if (prop.date) return prop.date.start || '';
  return '';
};

export const getAssets = async () => {
  const CACHE_KEY = `assets:${ASSETS_DB_ID}`;

  // Return cached data immediately if fresh
  const cached = getCached(CACHE_KEY);
  if (cached) {
    // Only log in development
    if (process.env.NODE_ENV === 'development') {
      console.log('⚡ getAssets() served from cache');
    }
    return cached;
  }

  try {
    const response = await notion.databases.query({
      database_id: ASSETS_DB_ID,
      sorts: [{ timestamp: 'created_time', direction: 'descending' }],
    });
    const assets = response.results.map(mapPageToAsset);
    setCache(CACHE_KEY, assets);
    return assets;
  } catch (error) {
    console.error('❌ Notion Fetch Error:', error.message || error);
    // Return stale data if available rather than empty array
    const stale = _cache.get(CACHE_KEY);
    if (stale) return stale.data;
    return [];
  }
};

export const getAssetById = async (id) => {
  try {
    const page = await notion.pages.retrieve({ page_id: id });
    return mapPageToAsset(page);
  } catch (error) {
    return null;
  }
};

const mapPageToAsset = (page) => {
  const p = page.properties;
  return {
    id: page.id,
    code: getSafe(p['Code']),
    model: getSafe(p['Model'] || p['model'] || p['Name']),
    monitor: getSafe(p['Monitor']),
    employee: getSafe(p['Employee']),
    place: getSafe(p['Place']),
    notes: getSafe(p['Notes']),
    // password intentionally excluded from public map — use admin-only API if needed
    cpu: getSafe(p['CPU']),
    ram: getSafe(p['RAM']),
    hdd: getSafe(p['Storage (HDD)']),
    ssd: getSafe(p['Storage (SSD)']),
    mac: getSafe(p['MAC']),
    os: getSafe(p['OS'] || p['Operating System']),
    vega: getSafe(p['VEGA']),
    location: getSafe(p['Location']),
    status: getSafe(p['Status']),
    date: getSafe(p['Date']),
    
    // Employee Portal Fields:
    internetUser: getSafe(p['Internet Username']),
    internetPass: getSafe(p['Internet Password']),
    email: p['Employee Email']?.email || '',
    custodyDoc: p['Custody Document']?.files?.[0]?.file?.url || p['Custody Document']?.files?.[0]?.external?.url || null,
  };
};

export const updateAssetStatusAndLog = async (id, newStatus, logEntry) => {
  const asset = await getAssetById(id);
  const timestamp = new Date().toLocaleString('en-GB');
  const updatedNotes =
    (asset.notes || '') +
    `\n[LOG ${timestamp}] 🔁 Status changed to: ${newStatus}\n${logEntry}\n------------------------`;

  const properties = {
    Notes: { rich_text: [{ text: { content: updatedNotes } }] },
  };
  if (newStatus) {
    properties.Status = { select: { name: newStatus } };
  }

  const result = await notion.pages.update({ page_id: id, properties });
  invalidateAssetsCache(); // bust cache so next load is fresh
  return result;
};

export const createAsset = async (data) => {
  const result = await notion.pages.create({
    parent: { database_id: ASSETS_DB_ID },
    properties: prepareProperties(data),
  });
  invalidateAssetsCache(); // new asset → clear cache
  return result;
};

export const updateAsset = async (id, data) => {
  const result = await notion.pages.update({
    page_id: id,
    properties: prepareProperties(data),
  });
  invalidateAssetsCache(); // edited asset → clear cache
  return result;
};

export const deleteAsset = async (id) => {
  const result = await notion.pages.update({ page_id: id, archived: true });
  invalidateAssetsCache(); // deleted asset → clear cache
  return result;
};

const prepareProperties = (data) => {
  const props = {};
  if (data.code) props['Code'] = { title: [{ text: { content: data.code } }] };
  if (data.model) props['Model'] = { rich_text: [{ text: { content: data.model } }] };
  if (data.monitor) props['Monitor'] = { rich_text: [{ text: { content: data.monitor } }] };
  if (data.employee) props['Employee'] = { rich_text: [{ text: { content: data.employee } }] };
  if (data.notes) props['Notes'] = { rich_text: [{ text: { content: data.notes } }] };
  if (data.password) props['Password'] = { rich_text: [{ text: { content: data.password } }] };
  if (data.cpu) props['CPU'] = { rich_text: [{ text: { content: data.cpu } }] };
  if (data.ram) props['RAM'] = { rich_text: [{ text: { content: data.ram } }] };
  if (data.hdd) props['Storage (HDD)'] = { rich_text: [{ text: { content: data.hdd } }] };
  if (data.ssd) props['Storage (SSD)'] = { rich_text: [{ text: { content: data.ssd } }] };
  if (data.mac) props['MAC'] = { rich_text: [{ text: { content: data.mac } }] };
  if (data.os) props['OS'] = { rich_text: [{ text: { content: data.os } }] };
  if (data.vega) props['VEGA'] = { rich_text: [{ text: { content: data.vega } }] };
  if (data.location) props['Location'] = { select: { name: data.location } };
  if (data.status) props['Status'] = { select: { name: data.status } };
  return props;
};


export const authenticateEmployee = async (username, password) => {
  try {
    const response = await notion.databases.query({
      database_id: ASSETS_DB_ID,
      filter: {
        and: [
          { property: 'Internet Username', rich_text: { equals: username } },
          { property: 'Internet Password', rich_text: { equals: password } }
        ]
      }
    });

    if (response.results.length > 0) {
      const p = response.results[0].properties;
      return {
        id: response.results[0].id,
        name: getSafe(p['Employee']),
        email: p['Employee Email']?.email || '',
        role: 'employee'
      };
    }
  } catch (error) {
    console.error('Auth User Error:', error);
  }
  return null;
};

export const authenticateAppUser = async (username, password) => {
  const usersDbId = process.env.NOTION_USERS_DB_ID;
  if (!usersDbId || usersDbId === 'your_users_db_id_here') {
    console.error('NOTION_USERS_DB_ID is not set in environment variables');
    return null;
  }

  try {
    const response = await notion.databases.query({
      database_id: usersDbId,
      filter: {
        and: [
          { property: 'Username', rich_text: { equals: username } },
          { property: 'Password', rich_text: { equals: password } }
        ]
      }
    });

    if (response.results.length > 0) {
      const page = response.results[0];
      const p = page.properties;
      
      // Handle Multi-select for Branch
      let branches = [];
      if (p['Branch']?.multi_select) {
        branches = p['Branch'].multi_select.map(b => b.name);
      } else if (p['Branch']?.select) {
        branches = [p['Branch'].select.name];
      }

      return {
        id: page.id,
        name: p['Name']?.title?.[0]?.plain_text || 'User',
        username: p['Username']?.rich_text?.[0]?.plain_text || '',
        role: p['Role']?.select?.name || 'User',
        branches: branches, // Array of branches (e.g., ['Cairo', 'Alexandria'])
      };
    }
  } catch (error) {
    console.error('Authenticate App User Error:', error);
  }
  return null;
};

export const getMyAssetsByEmail = async (email) => {
  if (!email) return [];
  try {
    const response = await notion.databases.query({
      database_id: ASSETS_DB_ID,
      filter: {
        property: 'Employee Email',
        email: { equals: email }
      }
    });
    return response.results.map(mapPageToAsset);
  } catch (error) {
    return [];
  }
};

export const getMaintenanceTickets = async (emailFilter = null) => {
  const dbId = process.env.NOTION_MAINTENANCE_DB_ID;
  if (!dbId) return [];

  const params = {
    database_id: dbId,
    sorts: [{ timestamp: 'created_time', direction: 'descending' }],
  };
  
  if (emailFilter) {
    params.filter = {
      property: 'Email',
      email: { equals: emailFilter }
    };
  }

  try {
    const response = await notion.databases.query(params);
    return response.results.map(page => {
      const p = page.properties;
      return {
        id: page.id,
        issueId: p['Issue Id']?.unique_id?.prefix ? `${p['Issue Id'].unique_id.prefix}-${p['Issue Id'].unique_id.number}` : (p['Issue Id']?.number || ''),
        employeeName: getSafe(p['Employee Name']),
        email: p['Email']?.email || '',
        status: p['Status']?.status?.name || 'Not started',
        requestType: getSafe(p['Request Type']),
        city: getSafe(p['City']),
        department: p['Department']?.multi_select?.map(x => x.name).join(', ') || '',
        createdTime: p['Created time']?.created_time || page.created_time,
      };
    });
  } catch (error) {
    console.error('Fetch Tickets Error:', error);
    return [];
  }
};

const buildTicketProps = (data) => {
  let employeeText = data.employeeName || 'Unknown Employee';
  if (data.assetCode) {
    employeeText += ` [Asset: ${data.assetCode}]`;
  }

  const props = {
    "Employee Name": { title: [{ text: { content: employeeText } }] },
  };

  if (data.status) props["Status"] = { status: { name: data.status } };
  if (data.email) props["Email"] = { email: data.email };
  if (data.requestType) props["Request Type"] = { select: { name: data.requestType } };
  if (data.city) props["City"] = { multi_select: [{ name: data.city }] };
  
  if (data.department) {
    const parts = data.department.split(',').map(s => s.trim()).filter(Boolean);
    if (parts.length > 0) {
      props["Department"] = { multi_select: parts.map(p => ({ name: p })) };
    }
  }

  return props;
};

export const createMaintenanceTicket = async (data) => {
  const dbId = process.env.NOTION_MAINTENANCE_DB_ID;
  if (!dbId) throw new Error("NOTION_MAINTENANCE_DB_ID is not configured");

  return await notion.pages.create({
    parent: { database_id: dbId },
    properties: buildTicketProps(data),
  });
};

export const updateMaintenanceTicket = async (pageId, data) => {
  return await notion.pages.update({
    page_id: pageId,
    properties: buildTicketProps(data),
  });
};

/* =========================================================
   REPORTS DATABASE logic
   ========================================================= */

const REPORTS_DB_ID = process.env.NOTION_REPORTS_DB_ID;

export const getReports = async () => {
  if (!REPORTS_DB_ID) return [];

  try {
    const response = await notion.databases.query({
      database_id: REPORTS_DB_ID,
      sorts: [{ timestamp: 'created_time', direction: 'descending' }],
    });
    return response.results.map(page => {
      const p = page.properties;
      return {
        id: page.id,
        name: getSafe(p['Name']),
        reportDate: p['Report Date']?.date?.start || '',
        month: p['Month']?.select?.name || getSafe(p['Month']) || '',
        description: getSafe(p['Report Description']),
        dateFrom: p['Date from']?.date?.start || '',
        dateTo: p['Date To']?.date?.start || '',
        url: p['Report URL']?.url || '',
        tickets: p['Tickets']?.number || 0,
        createdTime: page.created_time,
      };
    });
  } catch (error) {
    console.error('Fetch Reports Error:', error);
    return [];
  }
};

export const createReport = async (data) => {
  if (!REPORTS_DB_ID) throw new Error("NOTION_REPORTS_DB_ID is not configured");

  const props = {
    "Name": { title: [{ text: { content: data.name || 'Untitled Report' } }] },
  };

  if (data.reportDate) props["Report Date"] = { date: { start: data.reportDate } };
  if (data.month) props["Month"] = { select: { name: data.month } };
  if (data.description) props["Report Description"] = { rich_text: [{ text: { content: data.description } }] };
  if (data.dateFrom) props["Date from"] = { date: { start: data.dateFrom } };
  if (data.dateTo) props["Date To"] = { date: { start: data.dateTo } };
  if (data.url) props["Report URL"] = { url: data.url };
  if (data.tickets !== undefined) props["Tickets"] = { number: Number(data.tickets) };

  return await notion.pages.create({
    parent: { database_id: REPORTS_DB_ID },
    properties: props,
  });
};
