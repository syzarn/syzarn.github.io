// The branded receipt sample is available only in the terminal.
const terminalRetail = {
  meta: {
    template: 'thermal-retail-mushak',
    docType: 'receipt',
    docNumber: 'D0062402020112',
    issueDate: '2024-02-02 11:13',
    dueDate: '2024-02-02',
    currency: 'BDT',
    barcodeSymbology: 'CODE128',
    barcodeValue: 'D0062402020112',
    showBarcode: true,
    thermalWidth: '80mm'
  },
  seller: {
    name: 'SHWAPNO',
    companyName: 'ACI Logistics Limited',
    registeredAddress: '270, Tejgaon I/A, Dhaka-1208',
    outletName: 'D006-Dhaka Malibag Mor Outlet',
    outletAddress: '260/6, Malibag, Dhaka',
    address: 'Registered Address: 270, Tejgaon I/A, Dhaka-1208\nD006-Dhaka Malibag Mor Outlet\n260/6, Malibag, Dhaka',
    taxId: '000005489-0203',
    email: 'info@shwapno.com',
    terminalId: 'D006POS3N',
    cashier: 'ecomd006'
  },
  buyer: {
    name: 'Loyalty Customer',
    address: '',
    taxId: '',
    email: '',
    poNumber: '',
    phone: '01711666697'
  },
  loyalty: {
    enabled: true,
    previousPoints: 461,
    earnedPoints: 8
  },
  items: [
    {
      id: 'item-1',
      name: 'Farm Egg Brown Loose(Pcs)',
      description: '',
      qty: 12,
      unitPrice: 1165,
      taxRate: 0,
      discount: 979,
      discountType: 'fixed'
    },
    {
      id: 'item-2',
      name: 'Indian Spinach (Palong Shak)',
      description: '',
      qty: 2,
      unitPrice: 1200,
      taxRate: 0,
      discount: 168,
      discountType: 'fixed'
    },
    {
      id: 'item-3',
      name: 'New Alu Regular Loose',
      description: '',
      qty: 7,
      unitPrice: 3700,
      taxRate: 0,
      discount: 1813,
      discountType: 'fixed'
    },
    {
      id: 'item-4',
      name: 'Red Amaranth (Lal Shak) PC',
      description: '',
      qty: 1,
      unitPrice: 1200,
      taxRate: 0,
      discount: 84,
      discountType: 'fixed'
    }
  ],
  financials: {
    globalDiscount: 0,
    shipping: 0
  },
  settlement: {
    method: 'TRANSFER',
    mfsProvider: '',
    mfsNumber: '',
    trxId: '',
    amountPaid: 40400,
    tendered: 40400,
    change: 0,
    authCode: '',
    last4: '',
    bankDetails: '',
    terms: '**VAT against this challan is\npayable through central registration\nJoin the DREAM FACTORY at:\nFACEBOOK.COM/GROUPS/SHWAPNOHELP\nThank you for shopping with SHWAPNO\nPlease visit www.shwapno.com for home delivery.\nPurchase of defected item must be exchanged\nby 24 hours with invoice.\nFor any queries, suggestions or complaints,\nplease call 16469 (9:00 AM - 6:00 PM)\n\nPowered by MIS@ACI Limited'
  }
};
if (typeof module !== 'undefined') module.exports = terminalRetail;
