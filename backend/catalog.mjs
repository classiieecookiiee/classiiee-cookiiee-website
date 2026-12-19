export const products=[
  {
    "id": "millionaire-by-design",
    "title": "Millionaire by Design",
    "priceCents": 19900,
    "category": "education",
    "ready": true,
    "files": [
      "ebooks/Millionaire-by-Design.pdf",
      "Workbooks/Millionaire_by_Design_Workbook.pdf"
    ]
  },
  {
    "id": "manifest-different",
    "title": "Manifest Different",
    "priceCents": 19900,
    "category": "education",
    "ready": true,
    "files": [
      "ebooks/Manifest-Different.pdf",
      "Workbooks/Manifest_Different_Personal_Contracts_Workbook.pdf"
    ]
  },
  {
    "id": "ownership-structures",
    "title": "Business Ownership Structures Guide",
    "priceCents": 19900,
    "category": "education",
    "ready": true,
    "files": [
      "ebooks/Built-Different-Business-Ownership-Structures-Guide.pdf",
      "Workbooks/Business-Ownership-Structures-Companion-Workbook.pdf"
    ]
  },
  {
    "id": "finance",
    "title": "Finance, Investment & Wealth Management",
    "priceCents": 29900,
    "category": "education",
    "ready": true,
    "files": [
      "Manuals/Finance, Investment, Management Manual.pdf",
      "Workbooks/Finance, Investment, Management Workbook.pdf"
    ]
  },
  {
    "id": "contracts",
    "title": "Build the Company That Wins the Contracts",
    "priceCents": 29900,
    "category": "education",
    "ready": true,
    "files": [
      "Manuals/Build The Company That Wins The Contracts.pdf",
      "Workbooks/Contract_Winning_Companion_Workbook.pdf"
    ]
  },
  {
    "id": "healthcare",
    "title": "Health Care Blueprint",
    "priceCents": 29900,
    "category": "education",
    "ready": true,
    "files": [
      "Manuals/Health Care Blueprint.pdf",
      "Workbooks/Healthcare_Blueprint_Workbook.pdf"
    ]
  },
  {
    "id": "real-estate",
    "title": "Own the Ground — Real Estate",
    "priceCents": 29900,
    "category": "education",
    "ready": true,
    "files": [
      "Manuals/Real Estate Manual.pdf",
      "Workbooks/Real_Estate_Empire_Workbook.pdf"
    ]
  },
  {
    "id": "vendors",
    "title": "Ultimate Vendors Guide",
    "priceCents": 39900,
    "category": "education",
    "ready": true,
    "files": [
      "Manuals/Ultimate_Vendors_Guide_Clickable_Shop_Links.pdf",
      "Workbooks/Ultimate_Vendors_Guide_Worksheets_Q1.pdf",
      "Workbooks/Ultimate_Vendors_Guide_Worksheets_Q2.pdf",
      "Workbooks/Ultimate_Vendors_Guide_Worksheets_Q3.pdf",
      "Workbooks/Ultimate_Vendors_Guide_Worksheets_Q4.pdf"
    ]
  },
  {
    "id": "counsel",
    "title": "The Counsel Empire",
    "priceCents": 29900,
    "category": "education",
    "ready": true,
    "files": [
      "Manuals/The Counsel Empire.pdf",
      "Workbooks/Counsel_Empire_Workbook_Q1.pdf",
      "Workbooks/Counsel_Empire_Workbook_Q2.pdf",
      "Workbooks/Counsel_Empire_Workbook_Q3.pdf",
      "Workbooks/Counsel_Empire_Workbook_Q4.pdf"
    ]
  },
  {
    "id": "tech",
    "title": "The Tech Empire",
    "priceCents": 29900,
    "category": "education",
    "ready": true,
    "files": [
      "Manuals/The Tech Empire.pdf",
      "Workbooks/Tech_Empire_Workbook_Q1.pdf",
      "Workbooks/Tech_Empire_Workbook_Q2.pdf",
      "Workbooks/Tech_Empire_Workbook_Q3.pdf",
      "Workbooks/Tech_Empire_Workbook_Q4.pdf"
    ]
  },
  {
    "id": "business-toolkit",
    "title": "Business Ownership Structures Toolkit",
    "priceCents": 9900,
    "category": "education",
    "ready": true,
    "files": [
      "Workbooks/Business Toolkit.pdf"
    ]
  },
  {
    "id": "roots-royalty-album",
    "title": "Roots & Royalty",
    "priceCents": 4900,
    "category": "music",
    "ready": true,
    "files": [
      "Music/Roots-and-Royalty-Full-Album.zip"
    ]
  }
];
export const publicCatalog=products.map(({files,...p})=>p);
export function quote(ids){
 if(!Array.isArray(ids)||ids.length<1||ids.length>20||new Set(ids).size!==ids.length)throw Error("Choose unique products.");
 const selected=ids.map(id=>products.find(p=>p.id===id&&p.ready));if(selected.some(p=>!p))throw Error("A product is not ready.");
 const fileKeys=selected.flatMap(p=>p.files);if(new Set(fileKeys).size!==fileKeys.length)throw Error("A companion workbook is already included in another selection.");
 const subtotal=selected.reduce((s,p)=>s+p.priceCents,0),eligibleSubtotal=selected.filter(p=>p.category==="education"||p.category==="retail"||p.category==="merchandise").reduce((s,p)=>s+p.priceCents,0),rate=0,discount=0;
 return {ids,subtotal,eligibleSubtotal,discount,total:subtotal-discount,rate,currency:"USD"};
}
