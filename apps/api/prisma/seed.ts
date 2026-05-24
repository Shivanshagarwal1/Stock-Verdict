import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding TradeIQ Pro database...');

  // ===== EXCHANGES =====
  const nse = await prisma.exchange.upsert({
    where: { code: 'NSE' },
    update: {},
    create: { code: 'NSE', name: 'National Stock Exchange of India', country: 'India', timezone: 'Asia/Kolkata' },
  });
  const bse = await prisma.exchange.upsert({
    where: { code: 'BSE' },
    update: {},
    create: { code: 'BSE', name: 'Bombay Stock Exchange', country: 'India', timezone: 'Asia/Kolkata' },
  });

  // ===== SECTORS & INDUSTRIES =====
  const sectorsData = [
    { name: 'Information Technology', slug: 'it', industries: [
      { name: 'IT Services', slug: 'it-services' },
      { name: 'IT Consulting', slug: 'it-consulting' },
      { name: 'Software Products', slug: 'software-products' },
    ]},
    { name: 'Financial Services', slug: 'financial-services', industries: [
      { name: 'Banks - Private', slug: 'banks-private' },
      { name: 'Banks - Public', slug: 'banks-public' },
      { name: 'NBFC', slug: 'nbfc' },
      { name: 'Insurance', slug: 'insurance' },
      { name: 'Asset Management', slug: 'asset-management' },
      { name: 'Stock Broking', slug: 'stock-broking' },
    ]},
    { name: 'Pharmaceuticals', slug: 'pharma', industries: [
      { name: 'Pharma - Large Cap', slug: 'pharma-large' },
      { name: 'Pharma - Mid Cap', slug: 'pharma-mid' },
      { name: 'API Manufacturing', slug: 'api-manufacturing' },
      { name: 'Hospitals & Diagnostics', slug: 'hospitals-diagnostics' },
    ]},
    { name: 'Automobile', slug: 'automobile', industries: [
      { name: 'Auto - Passenger Cars', slug: 'auto-cars' },
      { name: 'Auto - Two Wheelers', slug: 'auto-two-wheelers' },
      { name: 'Auto - Commercial Vehicles', slug: 'auto-cv' },
      { name: 'Auto Ancillaries', slug: 'auto-ancillaries' },
      { name: 'Electric Vehicles', slug: 'electric-vehicles' },
    ]},
    { name: 'Consumer Goods', slug: 'consumer-goods', industries: [
      { name: 'FMCG', slug: 'fmcg' },
      { name: 'Consumer Durables', slug: 'consumer-durables' },
      { name: 'Consumer Electronics', slug: 'consumer-electronics' },
    ]},
    { name: 'Energy', slug: 'energy', industries: [
      { name: 'Oil & Gas - Exploration', slug: 'oil-gas-exploration' },
      { name: 'Oil & Gas - Refining', slug: 'oil-gas-refining' },
      { name: 'Renewable Energy', slug: 'renewable-energy' },
      { name: 'Power Generation', slug: 'power-generation' },
      { name: 'Power Distribution', slug: 'power-distribution' },
    ]},
    { name: 'Metals & Mining', slug: 'metals-mining', industries: [
      { name: 'Steel', slug: 'steel' },
      { name: 'Aluminium', slug: 'aluminium' },
      { name: 'Mining', slug: 'mining' },
      { name: 'Non-Ferrous Metals', slug: 'non-ferrous' },
    ]},
    { name: 'Infrastructure', slug: 'infrastructure', industries: [
      { name: 'Construction', slug: 'construction' },
      { name: 'Cement', slug: 'cement' },
      { name: 'Engineering', slug: 'engineering' },
      { name: 'Real Estate', slug: 'real-estate' },
    ]},
    { name: 'Telecommunications', slug: 'telecom', industries: [
      { name: 'Telecom Services', slug: 'telecom-services' },
      { name: 'Telecom Equipment', slug: 'telecom-equipment' },
    ]},
    { name: 'Chemicals', slug: 'chemicals', industries: [
      { name: 'Specialty Chemicals', slug: 'specialty-chemicals' },
      { name: 'Agrochemicals', slug: 'agrochemicals' },
      { name: 'Petrochemicals', slug: 'petrochemicals' },
    ]},
    { name: 'Capital Goods', slug: 'capital-goods', industries: [
      { name: 'Industrial Manufacturing', slug: 'industrial-manufacturing' },
      { name: 'Defence', slug: 'defence' },
      { name: 'Electrical Equipment', slug: 'electrical-equipment' },
    ]},
    { name: 'Textiles', slug: 'textiles', industries: [
      { name: 'Textile Manufacturing', slug: 'textile-manufacturing' },
      { name: 'Apparel & Fashion', slug: 'apparel-fashion' },
    ]},
    { name: 'Media & Entertainment', slug: 'media', industries: [
      { name: 'Media & Broadcasting', slug: 'media-broadcasting' },
      { name: 'Digital Media', slug: 'digital-media' },
    ]},
    { name: 'Aviation & Logistics', slug: 'aviation-logistics', industries: [
      { name: 'Airlines', slug: 'airlines' },
      { name: 'Logistics & Shipping', slug: 'logistics-shipping' },
    ]},
  ];

  const sectorMap: Record<string, number> = {};
  const industryMap: Record<string, number> = {};

  for (let i = 0; i < sectorsData.length; i++) {
    const s = sectorsData[i];
    const sector = await prisma.sector.upsert({
      where: { slug: s.slug },
      update: {},
      create: { name: s.name, slug: s.slug, displayOrder: i },
    });
    sectorMap[s.slug] = sector.id;

    for (const ind of s.industries) {
      const industry = await prisma.industry.upsert({
        where: { slug: ind.slug },
        update: {},
        create: { name: ind.name, slug: ind.slug, sectorId: sector.id },
      });
      industryMap[ind.slug] = industry.id;
    }
  }

  // ===== STOCKS (200+ real NSE/BSE stocks) =====
  const stocksData: Array<{
    name: string; nse: string; bse?: string; isin: string;
    sector: string; industry: string; cap: 'large' | 'mid' | 'small' | 'micro';
    fno: boolean; index?: string[]; price: number;
    pe?: number; pb?: number; roe?: number; roce?: number; de?: number;
    divYield?: number; promoter?: number; mcap?: number;
  }> = [
    // ===== NIFTY 50 COMPONENTS =====
    { name: 'Reliance Industries Ltd', nse: 'RELIANCE', isin: 'INE002A01018', sector: 'energy', industry: 'oil-gas-refining', cap: 'large', fno: true, index: ['NIFTY50', 'SENSEX'], price: 2920, pe: 28.5, pb: 2.8, roe: 9.5, roce: 10.2, de: 0.4, divYield: 0.3, promoter: 50.3, mcap: 1975000 },
    { name: 'Tata Consultancy Services Ltd', nse: 'TCS', isin: 'INE467B01029', sector: 'it', industry: 'it-services', cap: 'large', fno: true, index: ['NIFTY50', 'SENSEX'], price: 3850, pe: 32.1, pb: 13.5, roe: 48.2, roce: 62.5, de: 0.05, divYield: 1.2, promoter: 72.3, mcap: 1405000 },
    { name: 'HDFC Bank Ltd', nse: 'HDFCBANK', isin: 'INE040A01034', sector: 'financial-services', industry: 'banks-private', cap: 'large', fno: true, index: ['NIFTY50', 'SENSEX'], price: 1780, pe: 20.1, pb: 2.9, roe: 16.8, roce: 0, de: 0, divYield: 1.1, promoter: 26.0, mcap: 1355000 },
    { name: 'Infosys Ltd', nse: 'INFY', isin: 'INE009A01021', sector: 'it', industry: 'it-services', cap: 'large', fno: true, index: ['NIFTY50', 'SENSEX'], price: 1580, pe: 26.8, pb: 8.2, roe: 32.5, roce: 42.1, de: 0.08, divYield: 2.1, promoter: 14.8, mcap: 655000 },
    { name: 'ICICI Bank Ltd', nse: 'ICICIBANK', isin: 'INE090A01021', sector: 'financial-services', industry: 'banks-private', cap: 'large', fno: true, index: ['NIFTY50', 'SENSEX'], price: 1285, pe: 18.5, pb: 3.2, roe: 18.2, roce: 0, de: 0, divYield: 0.8, promoter: 0, mcap: 905000 },
    { name: 'Hindustan Unilever Ltd', nse: 'HINDUNILVR', isin: 'INE030A01027', sector: 'consumer-goods', industry: 'fmcg', cap: 'large', fno: true, index: ['NIFTY50', 'SENSEX'], price: 2380, pe: 55.2, pb: 10.8, roe: 20.5, roce: 27.3, de: 0.02, divYield: 1.6, promoter: 61.9, mcap: 559000 },
    { name: 'ITC Ltd', nse: 'ITC', isin: 'INE154A01025', sector: 'consumer-goods', industry: 'fmcg', cap: 'large', fno: true, index: ['NIFTY50', 'SENSEX'], price: 435, pe: 27.8, pb: 7.5, roe: 28.9, roce: 36.2, de: 0.01, divYield: 2.8, promoter: 0, mcap: 543000 },
    { name: 'Bharti Airtel Ltd', nse: 'BHARTIARTL', isin: 'INE397D01024', sector: 'telecom', industry: 'telecom-services', cap: 'large', fno: true, index: ['NIFTY50', 'SENSEX'], price: 1680, pe: 75.2, pb: 10.5, roe: 15.8, roce: 12.4, de: 1.2, divYield: 0.5, promoter: 55.1, mcap: 1005000 },
    { name: 'State Bank of India', nse: 'SBIN', isin: 'INE062A01020', sector: 'financial-services', industry: 'banks-public', cap: 'large', fno: true, index: ['NIFTY50', 'SENSEX'], price: 820, pe: 10.2, pb: 1.9, roe: 20.5, roce: 0, de: 0, divYield: 1.5, promoter: 57.5, mcap: 732000 },
    { name: "Bajaj Finance Ltd", nse: 'BAJFINANCE', isin: 'INE296A01024', sector: 'financial-services', industry: 'nbfc', cap: 'large', fno: true, index: ['NIFTY50', 'SENSEX'], price: 7250, pe: 32.5, pb: 6.8, roe: 22.1, roce: 0, de: 3.2, divYield: 0.4, promoter: 54.7, mcap: 449000 },
    { name: 'Kotak Mahindra Bank Ltd', nse: 'KOTAKBANK', isin: 'INE237A01028', sector: 'financial-services', industry: 'banks-private', cap: 'large', fno: true, index: ['NIFTY50', 'SENSEX'], price: 1850, pe: 22.5, pb: 3.1, roe: 14.2, roce: 0, de: 0, divYield: 0.1, promoter: 26.0, mcap: 367000 },
    { name: 'Larsen & Toubro Ltd', nse: 'LT', isin: 'INE018A01030', sector: 'infrastructure', industry: 'engineering', cap: 'large', fno: true, index: ['NIFTY50', 'SENSEX'], price: 3450, pe: 35.2, pb: 5.8, roe: 16.8, roce: 14.5, de: 1.1, divYield: 0.8, promoter: 0, mcap: 474000 },
    { name: 'Wipro Ltd', nse: 'WIPRO', isin: 'INE075A01022', sector: 'it', industry: 'it-services', cap: 'large', fno: true, index: ['NIFTY50'], price: 485, pe: 22.8, pb: 3.5, roe: 15.2, roce: 18.5, de: 0.15, divYield: 0.2, promoter: 72.9, mcap: 253000 },
    { name: 'HCL Technologies Ltd', nse: 'HCLTECH', isin: 'INE860A01027', sector: 'it', industry: 'it-services', cap: 'large', fno: true, index: ['NIFTY50'], price: 1620, pe: 25.5, pb: 7.2, roe: 25.8, roce: 32.1, de: 0.05, divYield: 3.2, promoter: 60.8, mcap: 440000 },
    { name: 'Asian Paints Ltd', nse: 'ASIANPAINT', isin: 'INE021A01026', sector: 'chemicals', industry: 'specialty-chemicals', cap: 'large', fno: true, index: ['NIFTY50'], price: 2750, pe: 52.8, pb: 15.2, roe: 28.5, roce: 35.8, de: 0.08, divYield: 0.7, promoter: 52.6, mcap: 264000 },
    { name: 'Axis Bank Ltd', nse: 'AXISBANK', isin: 'INE238A01034', sector: 'financial-services', industry: 'banks-private', cap: 'large', fno: true, index: ['NIFTY50', 'SENSEX'], price: 1185, pe: 14.8, pb: 2.2, roe: 16.5, roce: 0, de: 0, divYield: 0.1, promoter: 0, mcap: 366000 },
    { name: 'Maruti Suzuki India Ltd', nse: 'MARUTI', isin: 'INE585B01010', sector: 'automobile', industry: 'auto-cars', cap: 'large', fno: true, index: ['NIFTY50', 'SENSEX'], price: 12500, pe: 30.5, pb: 5.8, roe: 18.2, roce: 22.5, de: 0.01, divYield: 0.7, promoter: 56.3, mcap: 392000 },
    { name: 'Sun Pharmaceutical Industries Ltd', nse: 'SUNPHARMA', isin: 'INE044A01036', sector: 'pharma', industry: 'pharma-large', cap: 'large', fno: true, index: ['NIFTY50', 'SENSEX'], price: 1780, pe: 38.2, pb: 6.5, roe: 16.8, roce: 18.2, de: 0.1, divYield: 0.5, promoter: 54.5, mcap: 427000 },
    { name: 'Titan Company Ltd', nse: 'TITAN', isin: 'INE280A01028', sector: 'consumer-goods', industry: 'consumer-durables', cap: 'large', fno: true, index: ['NIFTY50', 'SENSEX'], price: 3280, pe: 82.5, pb: 19.2, roe: 25.8, roce: 30.2, de: 0.1, divYield: 0.3, promoter: 52.9, mcap: 291000 },
    { name: 'Tata Motors Ltd', nse: 'TATAMOTORS', isin: 'INE155A01022', sector: 'automobile', industry: 'auto-cars', cap: 'large', fno: true, index: ['NIFTY50', 'SENSEX'], price: 780, pe: 8.5, pb: 3.2, roe: 32.5, roce: 18.2, de: 0.9, divYield: 0.5, promoter: 46.4, mcap: 288000 },
    { name: 'UltraTech Cement Ltd', nse: 'ULTRACEMCO', isin: 'INE481G01011', sector: 'infrastructure', industry: 'cement', cap: 'large', fno: true, index: ['NIFTY50'], price: 11200, pe: 42.5, pb: 7.8, roe: 14.2, roce: 15.5, de: 0.3, divYield: 0.4, promoter: 60.2, mcap: 324000 },
    { name: 'NTPC Ltd', nse: 'NTPC', isin: 'INE733E01010', sector: 'energy', industry: 'power-generation', cap: 'large', fno: true, index: ['NIFTY50', 'SENSEX'], price: 385, pe: 18.2, pb: 2.5, roe: 13.8, roce: 10.5, de: 1.2, divYield: 2.2, promoter: 51.1, mcap: 373000 },
    { name: 'Power Grid Corporation of India Ltd', nse: 'POWERGRID', isin: 'INE752E01010', sector: 'energy', industry: 'power-distribution', cap: 'large', fno: true, index: ['NIFTY50'], price: 320, pe: 18.5, pb: 3.2, roe: 18.5, roce: 12.8, de: 1.5, divYield: 3.5, promoter: 51.3, mcap: 298000 },
    { name: 'Nestle India Ltd', nse: 'NESTLEIND', isin: 'INE239A01016', sector: 'consumer-goods', industry: 'fmcg', cap: 'large', fno: true, index: ['NIFTY50'], price: 2450, pe: 72.5, pb: 68.2, roe: 108.5, roce: 142.5, de: 0.02, divYield: 1.2, promoter: 62.8, mcap: 236000 },
    { name: "Mahindra & Mahindra Ltd", nse: 'M&M', isin: 'INE101A01026', sector: 'automobile', industry: 'auto-cars', cap: 'large', fno: true, index: ['NIFTY50', 'SENSEX'], price: 2850, pe: 28.5, pb: 5.2, roe: 18.5, roce: 15.8, de: 0.3, divYield: 0.6, promoter: 19.3, mcap: 354000 },
    { name: 'IndusInd Bank Ltd', nse: 'INDUSINDBK', isin: 'INE095A01012', sector: 'financial-services', industry: 'banks-private', cap: 'large', fno: true, index: ['NIFTY50'], price: 1520, pe: 12.8, pb: 1.8, roe: 14.5, roce: 0, de: 0, divYield: 1.0, promoter: 16.5, mcap: 118000 },
    { name: 'Tata Steel Ltd', nse: 'TATASTEEL', isin: 'INE081A01020', sector: 'metals-mining', industry: 'steel', cap: 'large', fno: true, index: ['NIFTY50', 'SENSEX'], price: 152, pe: 58.5, pb: 1.8, roe: 3.2, roce: 5.8, de: 0.7, divYield: 2.2, promoter: 33.2, mcap: 190000 },
    { name: 'Bajaj Finserv Ltd', nse: 'BAJAJFINSV', isin: 'INE918I01018', sector: 'financial-services', industry: 'insurance', cap: 'large', fno: true, index: ['NIFTY50'], price: 1750, pe: 32.5, pb: 4.2, roe: 12.8, roce: 0, de: 0, divYield: 0.1, promoter: 60.7, mcap: 280000 },
    { name: 'Tech Mahindra Ltd', nse: 'TECHM', isin: 'INE669C01036', sector: 'it', industry: 'it-services', cap: 'large', fno: true, index: ['NIFTY50'], price: 1520, pe: 38.2, pb: 5.8, roe: 12.5, roce: 15.8, de: 0.05, divYield: 1.8, promoter: 35.2, mcap: 148000 },
    { name: 'Adani Enterprises Ltd', nse: 'ADANIENT', isin: 'INE423A01024', sector: 'infrastructure', industry: 'engineering', cap: 'large', fno: true, index: ['NIFTY50'], price: 2850, pe: 85.2, pb: 12.5, roe: 14.8, roce: 10.2, de: 0.8, divYield: 0.1, promoter: 74.9, mcap: 326000 },
    { name: 'Grasim Industries Ltd', nse: 'GRASIM', isin: 'INE047A01021', sector: 'infrastructure', industry: 'cement', cap: 'large', fno: true, index: ['NIFTY50'], price: 2580, pe: 18.5, pb: 2.2, roe: 8.5, roce: 9.8, de: 0.4, divYield: 0.5, promoter: 42.6, mcap: 170000 },
    // ===== NIFTY NEXT 50 / MID-CAP PROMINENT =====
    { name: 'Bajaj Auto Ltd', nse: 'BAJAJ-AUTO', isin: 'INE917I01010', sector: 'automobile', industry: 'auto-two-wheelers', cap: 'large', fno: true, index: ['NIFTY50'], price: 8950, pe: 32.5, pb: 8.2, roe: 25.8, roce: 32.5, de: 0.01, divYield: 0.8, promoter: 54.6, mcap: 250000 },
    { name: 'Cipla Ltd', nse: 'CIPLA', isin: 'INE059A01026', sector: 'pharma', industry: 'pharma-large', cap: 'large', fno: true, price: 1480, pe: 25.8, pb: 4.5, roe: 16.2, roce: 20.5, de: 0.05, divYield: 0.7, promoter: 33.5, mcap: 120000 },
    { name: 'Dr. Reddys Laboratories Ltd', nse: 'DRREDDY', isin: 'INE089A01023', sector: 'pharma', industry: 'pharma-large', cap: 'large', fno: true, price: 6250, pe: 20.5, pb: 4.2, roe: 18.5, roce: 22.8, de: 0.1, divYield: 0.6, promoter: 26.7, mcap: 104000 },
    { name: 'Divi\'s Laboratories Ltd', nse: 'DIVISLAB', isin: 'INE361B01024', sector: 'pharma', industry: 'api-manufacturing', cap: 'large', fno: true, price: 5850, pe: 68.5, pb: 12.5, roe: 18.2, roce: 22.5, de: 0.01, divYield: 0.5, promoter: 51.9, mcap: 155000 },
    { name: 'Eicher Motors Ltd', nse: 'EICHERMOT', isin: 'INE066A01021', sector: 'automobile', industry: 'auto-two-wheelers', cap: 'large', fno: true, price: 4750, pe: 32.5, pb: 8.5, roe: 25.2, roce: 30.8, de: 0.01, divYield: 0.5, promoter: 49.2, mcap: 130000 },
    { name: 'Hero MotoCorp Ltd', nse: 'HEROMOTOCO', isin: 'INE158A01026', sector: 'automobile', industry: 'auto-two-wheelers', cap: 'large', fno: true, price: 5250, pe: 25.8, pb: 5.2, roe: 20.5, roce: 25.8, de: 0.01, divYield: 2.5, promoter: 34.6, mcap: 105000 },
    { name: 'Adani Ports and SEZ Ltd', nse: 'ADANIPORTS', isin: 'INE742F01042', sector: 'infrastructure', industry: 'engineering', cap: 'large', fno: true, index: ['NIFTY50'], price: 1380, pe: 32.5, pb: 5.8, roe: 18.2, roce: 14.5, de: 0.8, divYield: 0.4, promoter: 65.9, mcap: 298000 },
    { name: 'Hindalco Industries Ltd', nse: 'HINDALCO', isin: 'INE038A01020', sector: 'metals-mining', industry: 'aluminium', cap: 'large', fno: true, index: ['NIFTY50'], price: 620, pe: 12.5, pb: 1.5, roe: 12.8, roce: 10.5, de: 0.6, divYield: 0.8, promoter: 34.7, mcap: 139000 },
    { name: 'JSW Steel Ltd', nse: 'JSWSTEEL', isin: 'INE019A01038', sector: 'metals-mining', industry: 'steel', cap: 'large', fno: true, price: 920, pe: 35.5, pb: 3.5, roe: 10.2, roce: 12.5, de: 0.8, divYield: 0.8, promoter: 44.8, mcap: 223000 },
    { name: 'Coal India Ltd', nse: 'COALINDIA', isin: 'INE522F01014', sector: 'metals-mining', industry: 'mining', cap: 'large', fno: true, index: ['NIFTY50'], price: 460, pe: 8.5, pb: 3.8, roe: 52.5, roce: 58.2, de: 0.05, divYield: 5.2, promoter: 63.1, mcap: 283000 },
    { name: 'Oil and Natural Gas Corporation Ltd', nse: 'ONGC', isin: 'INE213A01029', sector: 'energy', industry: 'oil-gas-exploration', cap: 'large', fno: true, index: ['NIFTY50'], price: 268, pe: 7.8, pb: 1.1, roe: 14.5, roce: 18.2, de: 0.3, divYield: 4.2, promoter: 58.9, mcap: 337000 },
    { name: 'SBI Life Insurance Company Ltd', nse: 'SBILIFE', isin: 'INE123W01016', sector: 'financial-services', industry: 'insurance', cap: 'large', fno: true, index: ['NIFTY50'], price: 1650, pe: 75.8, pb: 12.5, roe: 15.8, roce: 0, de: 0, divYield: 0.4, promoter: 55.4, mcap: 165000 },
    { name: 'Britannia Industries Ltd', nse: 'BRITANNIA', isin: 'INE216A01030', sector: 'consumer-goods', industry: 'fmcg', cap: 'large', fno: true, price: 5180, pe: 58.2, pb: 35.5, roe: 58.2, roce: 42.5, de: 0.5, divYield: 1.2, promoter: 50.6, mcap: 125000 },
    { name: 'Apollo Hospitals Enterprise Ltd', nse: 'APOLLOHOSP', isin: 'INE437A01024', sector: 'pharma', industry: 'hospitals-diagnostics', cap: 'large', fno: true, index: ['NIFTY50'], price: 6850, pe: 85.2, pb: 15.8, roe: 18.5, roce: 14.2, de: 0.4, divYield: 0.2, promoter: 29.3, mcap: 98000 },
    // ===== MID-CAP =====
    { name: 'Pidilite Industries Ltd', nse: 'PIDILITIND', isin: 'INE318A01026', sector: 'chemicals', industry: 'specialty-chemicals', cap: 'mid', fno: true, price: 2950, pe: 85.5, pb: 18.2, roe: 22.5, roce: 28.5, de: 0.05, divYield: 0.4, promoter: 69.8, mcap: 150000 },
    { name: 'Havells India Ltd', nse: 'HAVELLS', isin: 'INE176B01034', sector: 'capital-goods', industry: 'electrical-equipment', cap: 'mid', fno: true, price: 1650, pe: 72.5, pb: 14.2, roe: 20.5, roce: 25.8, de: 0.02, divYield: 0.5, promoter: 59.4, mcap: 103000 },
    { name: 'Godrej Consumer Products Ltd', nse: 'GODREJCP', isin: 'INE102D01028', sector: 'consumer-goods', industry: 'fmcg', cap: 'mid', fno: true, price: 1280, pe: 52.5, pb: 8.5, roe: 15.8, roce: 18.2, de: 0.2, divYield: 0.8, promoter: 63.2, mcap: 131000 },
    { name: 'Tata Consumer Products Ltd', nse: 'TATACONSUM', isin: 'INE192A01025', sector: 'consumer-goods', industry: 'fmcg', cap: 'large', fno: true, index: ['NIFTY50'], price: 1080, pe: 72.5, pb: 5.8, roe: 8.2, roce: 10.5, de: 0.1, divYield: 0.8, promoter: 35.5, mcap: 100000 },
    { name: 'SBI Cards and Payment Services Ltd', nse: 'SBICARD', isin: 'INE018E01016', sector: 'financial-services', industry: 'nbfc', cap: 'mid', fno: true, price: 750, pe: 32.5, pb: 5.8, roe: 22.5, roce: 0, de: 2.5, divYield: 0.3, promoter: 68.6, mcap: 71000 },
    { name: 'Berger Paints India Ltd', nse: 'BERGEPAINT', isin: 'INE463A01038', sector: 'chemicals', industry: 'specialty-chemicals', cap: 'mid', fno: true, price: 520, pe: 55.8, pb: 15.2, roe: 25.5, roce: 32.8, de: 0.05, divYield: 0.5, promoter: 75.1, mcap: 60000 },
    { name: 'ICICI Lombard General Insurance Co Ltd', nse: 'ICICIGI', isin: 'INE765G01017', sector: 'financial-services', industry: 'insurance', cap: 'mid', fno: true, price: 1780, pe: 42.5, pb: 8.2, roe: 18.2, roce: 0, de: 0, divYield: 0.5, promoter: 51.9, mcap: 87000 },
    { name: 'Page Industries Ltd', nse: 'PAGEIND', isin: 'INE761H01022', sector: 'textiles', industry: 'apparel-fashion', cap: 'mid', fno: true, price: 38500, pe: 65.8, pb: 28.5, roe: 42.5, roce: 55.8, de: 0.05, divYield: 0.8, promoter: 46.9, mcap: 43000 },
    { name: 'Trent Ltd', nse: 'TRENT', isin: 'INE849A01020', sector: 'consumer-goods', industry: 'apparel-fashion', cap: 'large', fno: true, index: ['NIFTY50'], price: 5250, pe: 125.5, pb: 25.8, roe: 22.5, roce: 18.5, de: 0.3, divYield: 0.1, promoter: 37.0, mcap: 186000 },
    { name: 'Zomato Ltd', nse: 'ZOMATO', isin: 'INE758T01015', sector: 'it', industry: 'software-products', cap: 'large', fno: true, index: ['NIFTY50'], price: 245, pe: 320.5, pb: 8.5, roe: 2.5, roce: 3.2, de: 0.01, divYield: 0, promoter: 0, mcap: 215000 },
    { name: 'Shriram Finance Ltd', nse: 'SHRIRAMFIN', isin: 'INE721A01013', sector: 'financial-services', industry: 'nbfc', cap: 'large', fno: true, index: ['NIFTY50'], price: 2850, pe: 15.8, pb: 2.5, roe: 15.8, roce: 0, de: 3.8, divYield: 1.2, promoter: 25.4, mcap: 107000 },
    { name: 'Bharat Electronics Ltd', nse: 'BEL', isin: 'INE263A01024', sector: 'capital-goods', industry: 'defence', cap: 'large', fno: true, index: ['NIFTY50'], price: 285, pe: 42.5, pb: 10.2, roe: 25.8, roce: 32.5, de: 0.01, divYield: 0.8, promoter: 51.1, mcap: 208000 },
    { name: 'Hindustan Aeronautics Ltd', nse: 'HAL', isin: 'INE066F01012', sector: 'capital-goods', industry: 'defence', cap: 'large', fno: true, price: 4250, pe: 32.5, pb: 8.5, roe: 28.5, roce: 35.2, de: 0.01, divYield: 1.2, promoter: 72.1, mcap: 284000 },
    { name: 'Indian Railway Catering and Tourism Corp', nse: 'IRCTC', isin: 'INE335Y01012', sector: 'it', industry: 'software-products', cap: 'mid', fno: true, price: 880, pe: 58.5, pb: 18.2, roe: 32.5, roce: 42.5, de: 0.01, divYield: 0.5, promoter: 62.4, mcap: 70000 },
    { name: 'Dixon Technologies (India) Ltd', nse: 'DIXON', isin: 'INE935N01020', sector: 'consumer-goods', industry: 'consumer-electronics', cap: 'mid', fno: true, price: 14500, pe: 125.8, pb: 28.5, roe: 22.5, roce: 28.5, de: 0.1, divYield: 0.1, promoter: 34.1, mcap: 87000 },
    { name: 'Ashok Leyland Ltd', nse: 'ASHOKLEY', isin: 'INE208A01029', sector: 'automobile', industry: 'auto-cv', cap: 'mid', fno: true, price: 220, pe: 28.5, pb: 5.8, roe: 22.5, roce: 18.2, de: 0.8, divYield: 1.2, promoter: 51.5, mcap: 65000 },
    { name: 'Voltas Ltd', nse: 'VOLTAS', isin: 'INE226A01021', sector: 'consumer-goods', industry: 'consumer-durables', cap: 'mid', fno: true, price: 1480, pe: 65.5, pb: 8.2, roe: 12.5, roce: 15.8, de: 0.05, divYield: 0.3, promoter: 30.3, mcap: 49000 },
    { name: 'Sundaram Finance Ltd', nse: 'SUNDARMFIN', isin: 'INE660A01013', sector: 'financial-services', industry: 'nbfc', cap: 'mid', fno: false, price: 4500, pe: 28.5, pb: 3.8, roe: 14.2, roce: 0, de: 2.5, divYield: 0.8, promoter: 36.2, mcap: 50000 },
    { name: 'Muthoot Finance Ltd', nse: 'MUTHOOTFIN', isin: 'INE414G01012', sector: 'financial-services', industry: 'nbfc', cap: 'mid', fno: true, price: 1850, pe: 15.8, pb: 2.8, roe: 18.5, roce: 0, de: 2.8, divYield: 1.5, promoter: 73.4, mcap: 74000 },
    // ===== SMALL-CAP / MID-CAP CONTINUED =====
    { name: 'Deepak Nitrite Ltd', nse: 'DEEPAKNTR', isin: 'INE288B01029', sector: 'chemicals', industry: 'specialty-chemicals', cap: 'mid', fno: true, price: 2150, pe: 32.5, pb: 6.8, roe: 22.5, roce: 28.5, de: 0.1, divYield: 0.3, promoter: 49.5, mcap: 29000 },
    { name: 'Aarti Industries Ltd', nse: 'AARTIIND', isin: 'INE769A01020', sector: 'chemicals', industry: 'specialty-chemicals', cap: 'mid', fno: true, price: 580, pe: 42.5, pb: 5.2, roe: 12.5, roce: 15.8, de: 0.3, divYield: 0.5, promoter: 42.9, mcap: 21000 },
    { name: 'AU Small Finance Bank Ltd', nse: 'AUBANK', isin: 'INE949L01017', sector: 'financial-services', industry: 'banks-private', cap: 'mid', fno: true, price: 680, pe: 28.5, pb: 3.5, roe: 14.2, roce: 0, de: 0, divYield: 0.1, promoter: 26.5, mcap: 45000 },
    { name: 'Coforge Ltd', nse: 'COFORGE', isin: 'INE591G01017', sector: 'it', industry: 'it-services', cap: 'mid', fno: true, price: 5850, pe: 42.5, pb: 8.5, roe: 20.5, roce: 25.8, de: 0.2, divYield: 0.8, promoter: 0, mcap: 39000 },
    { name: 'Persistent Systems Ltd', nse: 'PERSISTENT', isin: 'INE262H01013', sector: 'it', industry: 'it-services', cap: 'mid', fno: true, price: 5250, pe: 55.8, pb: 12.5, roe: 22.5, roce: 28.5, de: 0.05, divYield: 0.5, promoter: 31.1, mcap: 81000 },
    { name: 'Tata Power Company Ltd', nse: 'TATAPOWER', isin: 'INE245A01021', sector: 'energy', industry: 'power-generation', cap: 'mid', fno: true, price: 420, pe: 38.5, pb: 4.8, roe: 12.5, roce: 10.2, de: 1.2, divYield: 0.5, promoter: 46.9, mcap: 134000 },
    { name: 'Vedanta Ltd', nse: 'VEDL', isin: 'INE205A01025', sector: 'metals-mining', industry: 'mining', cap: 'mid', fno: true, price: 445, pe: 14.5, pb: 4.2, roe: 32.5, roce: 22.5, de: 1.5, divYield: 6.5, promoter: 56.4, mcap: 165000 },
    { name: 'Indian Oil Corporation Ltd', nse: 'IOC', isin: 'INE242A01010', sector: 'energy', industry: 'oil-gas-refining', cap: 'large', fno: true, price: 145, pe: 12.5, pb: 1.2, roe: 10.5, roce: 12.8, de: 0.5, divYield: 6.2, promoter: 51.5, mcap: 205000 },
    { name: 'Bharat Petroleum Corporation Ltd', nse: 'BPCL', isin: 'INE029A01011', sector: 'energy', industry: 'oil-gas-refining', cap: 'large', fno: true, price: 320, pe: 6.5, pb: 1.8, roe: 28.5, roce: 22.5, de: 0.4, divYield: 5.5, promoter: 52.9, mcap: 139000 },
    { name: 'LTIMindtree Ltd', nse: 'LTIM', isin: 'INE214T01019', sector: 'it', industry: 'it-services', cap: 'large', fno: true, price: 5450, pe: 32.5, pb: 8.2, roe: 25.8, roce: 32.5, de: 0.05, divYield: 0.8, promoter: 68.6, mcap: 161000 },
    { name: 'Torrent Pharmaceuticals Ltd', nse: 'TORNTPHARM', isin: 'INE685A01028', sector: 'pharma', industry: 'pharma-mid', cap: 'mid', fno: true, price: 3250, pe: 58.5, pb: 12.5, roe: 22.5, roce: 18.2, de: 0.3, divYield: 0.5, promoter: 52.1, mcap: 110000 },
    { name: 'Lupin Ltd', nse: 'LUPIN', isin: 'INE326A01037', sector: 'pharma', industry: 'pharma-mid', cap: 'mid', fno: true, price: 2050, pe: 38.5, pb: 5.8, roe: 15.8, roce: 18.2, de: 0.1, divYield: 0.5, promoter: 47.1, mcap: 93000 },
    { name: 'ABB India Ltd', nse: 'ABB', isin: 'INE117A01022', sector: 'capital-goods', industry: 'electrical-equipment', cap: 'mid', fno: true, price: 7850, pe: 85.5, pb: 18.2, roe: 22.5, roce: 28.5, de: 0.01, divYield: 0.3, promoter: 75.0, mcap: 166000 },
    { name: 'Siemens Ltd', nse: 'SIEMENS', isin: 'INE003A01024', sector: 'capital-goods', industry: 'electrical-equipment', cap: 'mid', fno: true, price: 6850, pe: 92.5, pb: 15.8, roe: 18.2, roce: 22.5, de: 0.01, divYield: 0.2, promoter: 75.0, mcap: 244000 },
    { name: 'Crompton Greaves Consumer Electricals', nse: 'CROMPTON', isin: 'INE299U01018', sector: 'consumer-goods', industry: 'consumer-electronics', cap: 'mid', fno: true, price: 350, pe: 42.5, pb: 8.2, roe: 18.5, roce: 22.5, de: 0.3, divYield: 0.8, promoter: 0, mcap: 22000 },
    { name: 'Bandhan Bank Ltd', nse: 'BANDHANBNK', isin: 'INE545U01014', sector: 'financial-services', industry: 'banks-private', cap: 'mid', fno: true, price: 185, pe: 12.5, pb: 1.5, roe: 12.8, roce: 0, de: 0, divYield: 1.5, promoter: 39.9, mcap: 30000 },
    { name: 'Cholamandalam Investment and Finance Co', nse: 'CHOLAFIN', isin: 'INE121A01024', sector: 'financial-services', industry: 'nbfc', cap: 'mid', fno: true, price: 1350, pe: 28.5, pb: 5.8, roe: 22.5, roce: 0, de: 4.5, divYield: 0.2, promoter: 51.6, mcap: 113000 },
    { name: 'MRF Ltd', nse: 'MRF', isin: 'INE883A01011', sector: 'automobile', industry: 'auto-ancillaries', cap: 'mid', fno: true, price: 125000, pe: 28.5, pb: 3.8, roe: 14.2, roce: 18.5, de: 0.2, divYield: 0.1, promoter: 27.6, mcap: 53000 },
    { name: 'Biocon Ltd', nse: 'BIOCON', isin: 'INE376G01013', sector: 'pharma', industry: 'pharma-mid', cap: 'mid', fno: true, price: 340, pe: 42.5, pb: 2.8, roe: 5.8, roce: 8.2, de: 0.3, divYield: 0.3, promoter: 60.7, mcap: 41000 },
    { name: 'Indraprastha Gas Ltd', nse: 'IGL', isin: 'INE203G01027', sector: 'energy', industry: 'oil-gas-refining', cap: 'mid', fno: true, price: 420, pe: 22.5, pb: 3.5, roe: 18.2, roce: 22.5, de: 0.01, divYield: 1.2, promoter: 45.0, mcap: 29000 },
    { name: 'Canara Bank', nse: 'CANBK', isin: 'INE476A01014', sector: 'financial-services', industry: 'banks-public', cap: 'mid', fno: true, price: 105, pe: 5.8, pb: 1.1, roe: 20.5, roce: 0, de: 0, divYield: 2.8, promoter: 62.9, mcap: 96000 },
    { name: 'Bank of Baroda', nse: 'BANKBARODA', isin: 'INE028A01039', sector: 'financial-services', industry: 'banks-public', cap: 'mid', fno: true, price: 250, pe: 6.8, pb: 1.2, roe: 18.2, roce: 0, de: 0, divYield: 2.5, promoter: 63.9, mcap: 129000 },
    { name: 'Punjab National Bank', nse: 'PNB', isin: 'INE160A01022', sector: 'financial-services', industry: 'banks-public', cap: 'mid', fno: true, price: 98, pe: 8.5, pb: 0.9, roe: 11.5, roce: 0, de: 0, divYield: 1.5, promoter: 73.2, mcap: 108000 },
    { name: 'Max Healthcare Institute Ltd', nse: 'MAXHEALTH', isin: 'INE027H01010', sector: 'pharma', industry: 'hospitals-diagnostics', cap: 'mid', fno: true, price: 950, pe: 72.5, pb: 10.2, roe: 14.2, roce: 12.5, de: 0.1, divYield: 0.1, promoter: 24.8, mcap: 92000 },
    { name: 'Polycab India Ltd', nse: 'POLYCAB', isin: 'INE455K01017', sector: 'capital-goods', industry: 'electrical-equipment', cap: 'mid', fno: true, price: 5850, pe: 48.5, pb: 10.2, roe: 22.5, roce: 28.5, de: 0.05, divYield: 0.3, promoter: 65.1, mcap: 88000 },
    { name: 'Varun Beverages Ltd', nse: 'VBL', isin: 'INE200M01013', sector: 'consumer-goods', industry: 'fmcg', cap: 'mid', fno: true, price: 520, pe: 65.8, pb: 15.2, roe: 25.8, roce: 18.2, de: 0.5, divYield: 0.1, promoter: 63.0, mcap: 168000 },
    // ===== SMALL-CAP SELECTIONS =====
    { name: 'CDSL', nse: 'CDSL', isin: 'INE736A01011', sector: 'financial-services', industry: 'stock-broking', cap: 'small', fno: false, price: 1850, pe: 55.8, pb: 18.2, roe: 32.5, roce: 42.5, de: 0, divYield: 0.5, promoter: 24.0, mcap: 39000 },
    { name: 'Angel One Ltd', nse: 'ANGELONE', isin: 'INE732I01013', sector: 'financial-services', industry: 'stock-broking', cap: 'small', fno: false, price: 2850, pe: 22.5, pb: 5.8, roe: 28.5, roce: 35.8, de: 0.2, divYield: 1.5, promoter: 38.2, mcap: 24000 },
    { name: 'Tata Elxsi Ltd', nse: 'TATAELXSI', isin: 'INE670A01012', sector: 'it', industry: 'it-consulting', cap: 'small', fno: true, price: 6250, pe: 55.8, pb: 18.2, roe: 32.5, roce: 42.5, de: 0.01, divYield: 0.8, promoter: 44.0, mcap: 39000 },
    { name: 'Syngene International Ltd', nse: 'SYNGENE', isin: 'INE398R01022', sector: 'pharma', industry: 'pharma-mid', cap: 'small', fno: false, price: 780, pe: 48.5, pb: 5.8, roe: 12.5, roce: 15.8, de: 0.15, divYield: 0.2, promoter: 54.2, mcap: 31000 },
    { name: 'Tube Investments of India Ltd', nse: 'TIINDIA', isin: 'INE974X01010', sector: 'automobile', industry: 'auto-ancillaries', cap: 'mid', fno: true, price: 3650, pe: 55.8, pb: 10.2, roe: 18.5, roce: 22.5, de: 0.1, divYield: 0.2, promoter: 45.6, mcap: 70000 },
    { name: 'Delhivery Ltd', nse: 'DELHIVERY', isin: 'INE148O01028', sector: 'aviation-logistics', industry: 'logistics-shipping', cap: 'small', fno: false, price: 380, pe: -1, pb: 2.8, roe: -5.2, roce: -3.8, de: 0.1, divYield: 0, promoter: 0, mcap: 28000 },
    { name: 'Kalyan Jewellers India Ltd', nse: 'KALYANKJIL', isin: 'INE303R01014', sector: 'consumer-goods', industry: 'consumer-durables', cap: 'small', fno: false, price: 520, pe: 72.5, pb: 12.5, roe: 18.2, roce: 15.8, de: 0.5, divYield: 0.2, promoter: 60.6, mcap: 53000 },
    { name: 'Oberoi Realty Ltd', nse: 'OBEROIRLTY', isin: 'INE093I01010', sector: 'infrastructure', industry: 'real-estate', cap: 'mid', fno: true, price: 1850, pe: 28.5, pb: 4.2, roe: 15.8, roce: 14.2, de: 0.2, divYield: 0.3, promoter: 67.7, mcap: 67000 },
    { name: 'Godrej Properties Ltd', nse: 'GODREJPROP', isin: 'INE484J01027', sector: 'infrastructure', industry: 'real-estate', cap: 'mid', fno: true, price: 2750, pe: 85.5, pb: 5.8, roe: 6.8, roce: 8.5, de: 0.3, divYield: 0, promoter: 58.5, mcap: 76000 },
    { name: 'Prestige Estates Projects Ltd', nse: 'PRESTIGE', isin: 'INE811K01011', sector: 'infrastructure', industry: 'real-estate', cap: 'mid', fno: true, price: 1350, pe: 52.5, pb: 5.2, roe: 10.5, roce: 8.2, de: 0.8, divYield: 0.2, promoter: 61.9, mcap: 54000 },
    { name: 'Indian Hotels Company Ltd', nse: 'INDHOTEL', isin: 'INE053A01029', sector: 'consumer-goods', industry: 'consumer-durables', cap: 'mid', fno: true, price: 680, pe: 72.5, pb: 10.2, roe: 14.2, roce: 12.5, de: 0.2, divYield: 0.3, promoter: 38.2, mcap: 97000 },
    { name: 'Marico Ltd', nse: 'MARICO', isin: 'INE196A01026', sector: 'consumer-goods', industry: 'fmcg', cap: 'mid', fno: true, price: 590, pe: 52.5, pb: 16.2, roe: 35.8, roce: 42.5, de: 0.05, divYield: 1.2, promoter: 59.2, mcap: 76000 },
    { name: 'Dabur India Ltd', nse: 'DABUR', isin: 'INE016A01026', sector: 'consumer-goods', industry: 'fmcg', cap: 'mid', fno: true, price: 540, pe: 52.5, pb: 10.2, roe: 22.5, roce: 28.5, de: 0.05, divYield: 1.2, promoter: 67.2, mcap: 96000 },
    { name: 'Colgate-Palmolive (India) Ltd', nse: 'COLPAL', isin: 'INE259A01022', sector: 'consumer-goods', industry: 'fmcg', cap: 'mid', fno: true, price: 2850, pe: 55.8, pb: 35.2, roe: 65.8, roce: 82.5, de: 0.01, divYield: 1.5, promoter: 51.0, mcap: 78000 },
    { name: 'Ambuja Cements Ltd', nse: 'AMBUJACEM', isin: 'INE079A01024', sector: 'infrastructure', industry: 'cement', cap: 'mid', fno: true, price: 580, pe: 32.5, pb: 3.5, roe: 10.2, roce: 12.5, de: 0.1, divYield: 0.5, promoter: 63.2, mcap: 115000 },
    { name: 'ACC Ltd', nse: 'ACC', isin: 'INE012A01025', sector: 'infrastructure', industry: 'cement', cap: 'mid', fno: true, price: 2250, pe: 32.5, pb: 3.2, roe: 10.5, roce: 12.8, de: 0.1, divYield: 0.5, promoter: 56.7, mcap: 42000 },
    { name: 'Interglobe Aviation Ltd (IndiGo)', nse: 'INDIGO', isin: 'INE646L01027', sector: 'aviation-logistics', industry: 'airlines', cap: 'large', fno: true, price: 4850, pe: 22.5, pb: -1, roe: -1, roce: 32.5, de: 2.5, divYield: 0, promoter: 74.8, mcap: 188000 },
    { name: 'Jindal Steel & Power Ltd', nse: 'JINDALSTEL', isin: 'INE749A01030', sector: 'metals-mining', industry: 'steel', cap: 'mid', fno: true, price: 920, pe: 18.5, pb: 2.2, roe: 12.5, roce: 14.2, de: 0.5, divYield: 0.5, promoter: 61.4, mcap: 93000 },
    { name: 'Tata Communications Ltd', nse: 'TATACOMM', isin: 'INE151A01013', sector: 'telecom', industry: 'telecom-services', cap: 'mid', fno: true, price: 1750, pe: 42.5, pb: 12.5, roe: 28.5, roce: 22.5, de: 0.8, divYield: 0.8, promoter: 58.9, mcap: 50000 },
    { name: 'Tata Chemicals Ltd', nse: 'TATACHEM', isin: 'INE092A01019', sector: 'chemicals', industry: 'specialty-chemicals', cap: 'mid', fno: true, price: 1050, pe: 22.5, pb: 1.8, roe: 8.5, roce: 10.2, de: 0.2, divYield: 1.2, promoter: 37.9, mcap: 27000 },
    { name: 'Cummins India Ltd', nse: 'CUMMINSIND', isin: 'INE298A01020', sector: 'capital-goods', industry: 'industrial-manufacturing', cap: 'mid', fno: true, price: 3250, pe: 42.5, pb: 8.2, roe: 20.5, roce: 25.8, de: 0.01, divYield: 1.2, promoter: 51.0, mcap: 90000 },
    { name: 'PI Industries Ltd', nse: 'PIIND', isin: 'INE603J01030', sector: 'chemicals', industry: 'agrochemicals', cap: 'mid', fno: true, price: 3450, pe: 32.5, pb: 6.8, roe: 18.5, roce: 22.5, de: 0.05, divYield: 0.4, promoter: 46.1, mcap: 52000 },
    { name: 'SRF Ltd', nse: 'SRF', isin: 'INE647A01010', sector: 'chemicals', industry: 'specialty-chemicals', cap: 'mid', fno: true, price: 2350, pe: 42.5, pb: 5.8, roe: 14.2, roce: 15.8, de: 0.3, divYield: 0.3, promoter: 51.1, mcap: 70000 },
    { name: 'Federal Bank Ltd', nse: 'FEDERALBNK', isin: 'INE171A01029', sector: 'financial-services', industry: 'banks-private', cap: 'mid', fno: true, price: 165, pe: 10.5, pb: 1.5, roe: 14.2, roce: 0, de: 0, divYield: 1.2, promoter: 0, mcap: 39000 },
    { name: 'Indian Energy Exchange Ltd', nse: 'IEX', isin: 'INE022Q01020', sector: 'energy', industry: 'power-generation', cap: 'small', fno: false, price: 165, pe: 38.5, pb: 15.2, roe: 42.5, roce: 55.8, de: 0, divYield: 1.5, promoter: 0, mcap: 15000 },
    { name: 'Navin Fluorine International Ltd', nse: 'NAVINFLUOR', isin: 'INE048G01026', sector: 'chemicals', industry: 'specialty-chemicals', cap: 'small', fno: true, price: 3250, pe: 42.5, pb: 6.8, roe: 16.2, roce: 18.5, de: 0.1, divYield: 0.3, promoter: 27.3, mcap: 16000 },
  ];

  console.log(`📊 Seeding ${stocksData.length} stocks...`);

  for (const sd of stocksData) {
    const stock = await prisma.stock.create({
      data: {
        companyName: sd.name,
        isin: sd.isin,
        sectorId: sectorMap[sd.sector],
        industryId: industryMap[sd.industry],
        marketCapCategory: sd.cap,
        isFnO: sd.fno,
        isIndexComponent: !!sd.index,
        indexMemberships: sd.index || [],
        isActive: true,
      },
    });

    // NSE listing
    await prisma.stockListing.create({
      data: {
        stockId: stock.id,
        exchangeId: nse.id,
        symbol: sd.nse,
        series: 'EQ',
        lotSize: sd.fno ? Math.ceil(200000 / sd.price) : 1,
        isActive: true,
      },
    });

    // BSE listing (most have it)
    if (sd.bse || Math.random() > 0.1) {
      await prisma.stockListing.create({
        data: {
          stockId: stock.id,
          exchangeId: bse.id,
          symbol: sd.bse || sd.nse,
          series: 'A',
          lotSize: 1,
          isActive: true,
        },
      });
    }

    // Fundamental data
    await prisma.stockFundamental.create({
      data: {
        stockId: stock.id,
        periodType: 'annual',
        periodEnd: new Date('2025-03-31'),
        peRatio: sd.pe || null,
        pbRatio: sd.pb || null,
        roe: sd.roe || null,
        roce: sd.roce || null,
        debtEquity: sd.de ?? null,
        dividendYield: sd.divYield || null,
        promoterHolding: sd.promoter || null,
        marketCap: sd.mcap || null,
        revenue: sd.mcap ? sd.mcap * (Math.random() * 0.5 + 0.1) : null,
        netProfit: sd.mcap && sd.pe ? sd.mcap / sd.pe : null,
        eps: sd.pe ? sd.price / sd.pe : null,
        revenueGrowthYoy: +(Math.random() * 30 - 5).toFixed(1),
        profitGrowthYoy: +(Math.random() * 40 - 10).toFixed(1),
        epsGrowthYoy: +(Math.random() * 35 - 8).toFixed(1),
        operatingMargin: +(Math.random() * 25 + 5).toFixed(1),
        netMargin: +(Math.random() * 20 + 2).toFixed(1),
        currentRatio: +(Math.random() * 2 + 0.5).toFixed(2),
        qualityScore: +(Math.random() * 40 + 40).toFixed(1),
        growthScore: +(Math.random() * 40 + 30).toFixed(1),
        valuationScore: +(Math.random() * 40 + 30).toFixed(1),
        governanceScore: +(Math.random() * 30 + 50).toFixed(1),
        balanceSheetScore: +(Math.random() * 30 + 50).toFixed(1),
        compositeFundamentalScore: +(Math.random() * 30 + 45).toFixed(1),
      },
    });

    // Generate daily candles (90 days)
    const candles = generateOHLCV(sd.price, 90);
    for (const c of candles) {
      await prisma.dailyCandle.create({
        data: {
          stockId: stock.id,
          date: c.date,
          open: c.open,
          high: c.high,
          low: c.low,
          close: c.close,
          volume: c.volume,
          deliveryPct: +(Math.random() * 40 + 20).toFixed(1),
        },
      });
    }

    // Technical snapshot
    const lastCandle = candles[candles.length - 1];
    const rsi = +(Math.random() * 40 + 30).toFixed(1);
    const trendStates = ['strong_bullish', 'bullish', 'neutral', 'bearish', 'strong_bearish'];
    const momentumStates = ['strong', 'moderate', 'weak', 'oversold', 'overbought'];

    await prisma.stockTechnical.create({
      data: {
        stockId: stock.id,
        date: lastCandle.date,
        timeframe: 'daily',
        closePrice: lastCandle.close,
        sma20: lastCandle.close * (1 + (Math.random() * 0.06 - 0.03)),
        sma50: lastCandle.close * (1 + (Math.random() * 0.1 - 0.05)),
        sma200: lastCandle.close * (1 + (Math.random() * 0.15 - 0.08)),
        ema9: lastCandle.close * (1 + (Math.random() * 0.03 - 0.015)),
        ema21: lastCandle.close * (1 + (Math.random() * 0.05 - 0.025)),
        rsi14: rsi,
        macdLine: +(Math.random() * 10 - 5).toFixed(2),
        macdSignal: +(Math.random() * 8 - 4).toFixed(2),
        macdHistogram: +(Math.random() * 4 - 2).toFixed(2),
        bbUpper: lastCandle.close * 1.04,
        bbMiddle: lastCandle.close,
        bbLower: lastCandle.close * 0.96,
        atr14: lastCandle.close * (Math.random() * 0.03 + 0.01),
        adx: +(Math.random() * 40 + 10).toFixed(1),
        trendState: trendStates[Math.floor(Math.random() * trendStates.length)],
        momentumState: momentumStates[Math.floor(Math.random() * momentumStates.length)],
        volatilityState: ['low', 'normal', 'high'][Math.floor(Math.random() * 3)],
        technicalScore: +(Math.random() * 40 + 35).toFixed(1),
        support1: lastCandle.close * 0.97,
        support2: lastCandle.close * 0.94,
        resistance1: lastCandle.close * 1.03,
        resistance2: lastCandle.close * 1.06,
        beta: +(Math.random() * 1.5 + 0.3).toFixed(2),
      },
    });
  }

  // ===== SUBSCRIPTION PLANS =====
  await prisma.plan.createMany({
    data: [
      {
        name: 'Free', slug: 'free', tier: 'free', priceMonthly: 0, priceYearly: 0,
        features: { maxWatchlists: 2, maxWatchlistItems: 20, recommendations: 3, screeners: 'basic', alerts: 5, charts: 'basic', backtesting: false },
      },
      {
        name: 'Pro', slug: 'pro', tier: 'pro', priceMonthly: 499, priceYearly: 4999,
        features: { maxWatchlists: 10, maxWatchlistItems: 100, recommendations: 25, screeners: 'advanced', alerts: 50, charts: 'advanced', backtesting: true, fnoChain: true, eventIntel: true },
      },
      {
        name: 'Elite', slug: 'elite', tier: 'elite', priceMonthly: 1499, priceYearly: 14999,
        features: { maxWatchlists: 50, maxWatchlistItems: 500, recommendations: 'unlimited', screeners: 'all', alerts: 'unlimited', charts: 'premium', backtesting: true, fnoChain: true, eventIntel: true, optionsStrategy: true, personalizedFeed: true, apiAccess: true },
      },
    ],
    skipDuplicates: true,
  });

  // ===== SAMPLE MARKET EVENTS =====
  await prisma.marketEvent.createMany({
    data: [
      {
        eventType: 'rbi_policy', title: 'RBI Monetary Policy - April 2026', description: 'Reserve Bank of India bi-monthly monetary policy review.',
        scheduledAt: new Date('2026-04-08T10:00:00+05:30'), lifecycle: 'completed', severity: 'high',
        impactedSectors: ['financial-services', 'infrastructure', 'automobile'], volatilityBias: 'elevated',
        preferredInstruments: ['options', 'futures'],
        scenarioMatrix: { dovish: { probability: 35, impact: 'Banks rally, IT neutral' }, neutral: { probability: 45, impact: 'Muted reaction' }, hawkish: { probability: 20, impact: 'Banks fall, IT benefits' } },
      },
      {
        eventType: 'budget', title: 'Union Budget 2026-27', description: 'Annual Union Budget presentation by Finance Minister.',
        scheduledAt: new Date('2026-07-15T11:00:00+05:30'), lifecycle: 'scheduled', severity: 'critical',
        impactedSectors: ['infrastructure', 'financial-services', 'consumer-goods', 'automobile', 'pharma', 'energy'],
        volatilityBias: 'extreme', preferredInstruments: ['options'],
        scenarioMatrix: {
          infra_push: { probability: 40, sectors: ['infrastructure', 'cement', 'steel'], impact: 'positive' },
          consumption_boost: { probability: 30, sectors: ['consumer-goods', 'automobile'], impact: 'positive' },
          fiscal_tight: { probability: 20, sectors: ['financial-services'], impact: 'neutral' },
          tax_surprise: { probability: 10, sectors: ['it', 'pharma'], impact: 'mixed' },
        },
      },
      {
        eventType: 'earnings', title: 'Q4 FY26 Earnings Season', description: 'Major companies reporting Q4 FY26 results.',
        scheduledAt: new Date('2026-04-15T00:00:00+05:30'), lifecycle: 'live', severity: 'high',
        impactedSectors: ['it', 'financial-services', 'pharma', 'consumer-goods'],
        volatilityBias: 'elevated', preferredInstruments: ['options', 'equity'],
      },
      {
        eventType: 'election', title: 'State Elections - Gujarat & Himachal', description: 'Assembly elections in key states.',
        scheduledAt: new Date('2026-11-01T00:00:00+05:30'), lifecycle: 'scheduled', severity: 'medium',
        impactedSectors: ['infrastructure', 'financial-services'], volatilityBias: 'elevated',
        preferredInstruments: ['options'],
      },
    ],
  });

  // ===== SAMPLE RECOMMENDATIONS =====
  const sampleStocks = await prisma.stock.findMany({ take: 10, include: { listings: true } });

  const recRun = await prisma.recommendationRun.create({
    data: {
      runType: 'batch', strategyScope: 'all', universeSize: stocksData.length,
      recommendationsGenerated: 10, startedAt: new Date(), completedAt: new Date(),
      status: 'completed', engineVersion: '1.0.0',
    },
  });

  const strategies = ['swing_long', 'breakout', 'investment', 'event_driven', 'mean_reversion'];
  for (let i = 0; i < Math.min(10, sampleStocks.length); i++) {
    const s = sampleStocks[i];
    const nseL = s.listings.find((l) => true);
    const strategy = strategies[i % strategies.length];
    const price = 100 + Math.random() * 5000;
    const confidence = +(Math.random() * 30 + 55).toFixed(1);

    const rec = await prisma.recommendation.create({
      data: {
        runId: recRun.id, stockId: s.id, title: `${strategy === 'investment' ? 'Long-term Buy' : strategy === 'breakout' ? 'Breakout Setup' : strategy === 'swing_long' ? 'Swing Trade' : strategy === 'event_driven' ? 'Event Play' : 'Mean Reversion'}: ${s.companyName}`,
        summary: `${s.companyName} shows a compelling ${strategy} setup with strong technical confirmation.`,
        assetType: 'equity', exchange: 'NSE', symbol: nseL?.symbol || s.companyName.substring(0, 6),
        strategyType: strategy, direction: Math.random() > 0.2 ? 'bullish' : 'bearish',
        confidenceScore: confidence, riskScore: +(100 - confidence + Math.random() * 10).toFixed(1),
        convictionScore: +(confidence - Math.random() * 10).toFixed(1),
        timeHorizon: strategy === 'investment' ? 'investment' : strategy === 'swing_long' ? 'swing' : 'positional',
        entryLow: +(price * 0.98).toFixed(2), entryHigh: +(price * 1.01).toFixed(2),
        stopLoss: +(price * 0.94).toFixed(2), target1: +(price * 1.08).toFixed(2),
        target2: +(price * 1.15).toFixed(2), stretchTarget: +(price * 1.22).toFixed(2),
        invalidationCondition: `Close below ₹${(price * 0.93).toFixed(0)} on daily chart with volume.`,
        rationaleFactors: { technical: 0.35, fundamental: 0.25, momentum: 0.2, pattern: 0.1, event: 0.1 },
        preferredInstrument: 'equity', isEventDriven: strategy === 'event_driven', isPatternBacked: Math.random() > 0.4,
        suitabilityLevel: strategy === 'investment' ? 'beginner' : 'intermediate',
        publishStatus: 'published', publishedAt: new Date(), expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        engineVersion: '1.0.0',
      },
    });

    await prisma.recommendationExplanation.create({
      data: {
        recommendationId: rec.id, version: 1,
        fullExplanation: `**${s.companyName}** presents a well-structured ${strategy} opportunity based on the convergence of multiple favorable factors.\n\n**Technical Setup:** The stock is trading above its 20-day and 50-day EMAs with RSI in the 55-65 zone, indicating sustained momentum without overbought conditions. A recent breakout above ₹${(price * 0.95).toFixed(0)} resistance with above-average volume adds conviction.\n\n**Fundamental Backing:** The company maintains healthy ROE, improving margins, and consistent revenue growth. The balance sheet remains robust with manageable debt levels.\n\n**Risk-Reward:** The setup offers a favorable risk-reward ratio of approximately 1:3 with a well-defined stop-loss zone. Entry is recommended within the ₹${(price * 0.98).toFixed(0)}-₹${(price * 1.01).toFixed(0)} range.`,
        technicalSummary: 'Bullish structure with breakout confirmation. RSI healthy. MACD positive crossover.',
        fundamentalSummary: 'Strong ROE, improving margins, consistent growth trajectory. Quality score above 65.',
        riskSummary: `Risk score: ${(100 - confidence + Math.random() * 10).toFixed(0)}/100. Key risk: sector-wide correction. Stop-loss: ₹${(price * 0.94).toFixed(0)}.`,
        instrumentRationale: 'Equity recommended as primary instrument. Options can be considered for leveraged exposure if IV is reasonable.',
        factorAttribution: { technical_score: 72, fundamental_score: 68, momentum: 65, pattern_confidence: 58, volume_confirmation: true },
        aiModelUsed: 'rules_engine_v1', promptTemplateVersion: '1.0',
      },
    });
  }

  // ===== FEATURE FLAGS =====
  await prisma.featureFlag.createMany({
    data: [
      { key: 'fno_trading', description: 'Enable F&O trading module', isEnabled: true, allowedRoles: ['user', 'admin'], percentageRollout: 100 },
      { key: 'paper_trading', description: 'Paper trading mode', isEnabled: true, allowedRoles: ['user'], percentageRollout: 100 },
      { key: 'ai_explanations', description: 'AI-powered explanations for recommendations', isEnabled: true, allowedRoles: ['user'], percentageRollout: 100 },
      { key: 'backtesting', description: 'Strategy backtesting', isEnabled: true, allowedRoles: ['user'], percentageRollout: 50 },
      { key: 'advanced_screener', description: 'Advanced stock screener', isEnabled: true, allowedRoles: ['user'], percentageRollout: 100 },
      { key: 'event_intelligence', description: 'Event-driven intelligence module', isEnabled: true, allowedRoles: ['user'], percentageRollout: 75 },
    ],
    skipDuplicates: true,
  });

  console.log('✅ Seed completed successfully!');
  console.log(`📊 ${stocksData.length} stocks seeded with OHLCV data, fundamentals, and technicals`);
}

function generateOHLCV(basePrice: number, days: number) {
  const candles = [];
  let price = basePrice;
  const today = new Date();

  for (let i = days; i >= 1; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    // Skip weekends
    if (date.getDay() === 0 || date.getDay() === 6) continue;

    const change = (Math.random() - 0.48) * 0.04; // slight upward bias
    const open = +(price * (1 + (Math.random() - 0.5) * 0.01)).toFixed(2);
    price = +(price * (1 + change)).toFixed(2);
    const close = price;
    const high = +(Math.max(open, close) * (1 + Math.random() * 0.02)).toFixed(2);
    const low = +(Math.min(open, close) * (1 - Math.random() * 0.02)).toFixed(2);
    const volume = Math.floor(Math.random() * 5000000 + 500000);

    candles.push({ date, open, high, low, close, volume });
  }
  return candles;
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
