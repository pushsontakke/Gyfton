/**
 * Script to generate Word document from documentation
 * Run: node scripts/generate-docs.js
 */

const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  AlignmentType,
} = require("docx");
const fs = require("fs");

async function generateDocumentation() {
  const doc = new Document({
    styles: {
      paragraphStyles: [
        {
          id: "Normal",
          name: "Normal",
          run: {
            font: "Calibri",
            size: 24, // 12pt
          },
          paragraph: {
            spacing: { after: 120 },
          },
        },
      ],
    },
    sections: [
      {
        properties: {},
        children: [
          // Title
          new Paragraph({
            children: [
              new TextRun({
                text: "Product E-Catalogue Frontend",
                bold: true,
                size: 56, // 28pt
                color: "c026d3",
              }),
            ],
            heading: HeadingLevel.TITLE,
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 },
          }),

          new Paragraph({
            children: [
              new TextRun({
                text: "Technical Documentation",
                size: 36, // 18pt
                color: "666666",
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
          }),

          // Separator
          new Paragraph({ text: "" }),

          // Section 1: Project Overview
          createHeading("1. Project Overview"),
          new Paragraph({
            children: [
              new TextRun({
                text: "The Product E-Catalogue Frontend is a modern, production-ready frontend for the Gyfton corporate gifting platform built with Next.js 16, React 19, and Tailwind CSS v4.",
              }),
            ],
          }),
          new Paragraph({
            children: [new TextRun({ text: "Key Features:", bold: true })],
          }),
          createBullet("Browse products and categories with filtering options"),
          createBullet(
            "User authentication (login, registration, password management)",
          ),
          createBullet("Shopping cart with localStorage persistence"),
          createBullet("Complete checkout flow with shipping and billing"),
          createBullet("Order management and history"),

          // Section 2: Tech Stack
          createHeading("2. Tech Stack"),
          createTechStackTable(),

          // Section 3: Project Structure
          createHeading("3. Project Structure"),
          new Paragraph({
            children: [
              new TextRun({
                text: "src/",
                bold: true,
                font: "Consolas",
              }),
            ],
          }),
          createCodeBlock(
            "├── app/                    # Next.js App Router pages",
          ),
          createCodeBlock(
            "│   ├── (auth)/             # Auth routes (login, register)",
          ),
          createCodeBlock("│   ├── cart/               # Cart page"),
          createCodeBlock("│   ├── categories/         # Category pages"),
          createCodeBlock("│   ├── checkout/           # Checkout flow"),
          createCodeBlock(
            "│   ├── products/           # Product listing & detail",
          ),
          createCodeBlock(
            "│   ├── layout.tsx          # Root layout with providers",
          ),
          createCodeBlock("│   ├── page.tsx            # Home page"),
          createCodeBlock("│   └── error.tsx           # Error boundary"),
          createCodeBlock("├── components/"),
          createCodeBlock("│   ├── ui/                 # Base UI components"),
          createCodeBlock("│   ├── layout/             # Header, Footer"),
          createCodeBlock("│   ├── home/               # Home page sections"),
          createCodeBlock("│   └── products/           # Product components"),
          createCodeBlock("├── lib/"),
          createCodeBlock(
            "│   ├── api/                # Axios API client layer",
          ),
          createCodeBlock("│   └── utils.ts            # Utility functions"),
          createCodeBlock("├── hooks/                  # TanStack Query hooks"),
          createCodeBlock("├── providers/              # React providers"),
          createCodeBlock(
            "├── stores/                 # Zustand stores (cart)",
          ),
          createCodeBlock(
            "└── types/                  # TypeScript interfaces",
          ),

          // Section 4: Components
          createHeading("4. Components"),

          createSubHeading("4.1 UI Components (src/components/ui/)"),
          createComponentTable([
            [
              "Button",
              "Configurable button with variants (default, outline, ghost, link, destructive)",
            ],
            ["Card", "Card container with header, content, and footer slots"],
            ["Input", "Styled form input with error states"],
            ["Badge", "Status badges with color variants"],
            ["Skeleton", "Loading placeholder animation"],
            ["LoadingScreen", "Full-page loading indicator"],
          ]),

          createSubHeading("4.2 Layout Components (src/components/layout/)"),
          createComponentTable([
            [
              "Header",
              "Navigation header with logo, user authentication dropdown, logout",
            ],
            ["Footer", "Site footer with links and company info"],
          ]),

          createSubHeading("4.3 Home Page Components (src/components/home/)"),
          createComponentTable([
            ["HeroCarousel", "Auto-playing hero banner with Embla Carousel"],
            ["CategoriesSection", "Grid display of product categories"],
            ["FeaturedProducts", "Highlighted product grid with add-to-cart"],
            ["GiftingSolutions", "Marketing section for gifting services"],
            ["StatsSection", "Trust indicators and company statistics"],
          ]),

          // Section 5: API Layer
          createHeading("5. API Layer"),
          new Paragraph({
            children: [
              new TextRun({
                text: "The API layer uses Axios with request/response interceptors for authentication and error handling.",
              }),
            ],
          }),

          createSubHeading("5.1 Authentication Endpoints"),
          createApiTable([
            ["POST", "/api/v1/auth/login/", "User login, stores token"],
            ["POST", "/api/v1/auth/register/", "Company + admin registration"],
            ["POST", "/api/v1/auth/logout/", "User logout, clears token"],
            ["GET", "/api/v1/auth/me/", "Get current user profile"],
            ["PATCH", "/api/v1/auth/me/", "Update user profile"],
            ["POST", "/api/v1/auth/password/change/", "Change password"],
            ["POST", "/api/v1/auth/password/reset/", "Request password reset"],
          ]),

          createSubHeading("5.2 Products & Categories Endpoints"),
          createApiTable([
            ["GET", "/api/v1/products", "List products with filters"],
            ["GET", "/api/v1/product/<slug>", "Get product by slug"],
            ["GET", "/api/v1/products?search=", "Search products"],
            [
              "POST",
              "/api/v1/products/<slug>/request-sample/",
              "Request product sample",
            ],
            ["GET", "/api/v1/categories", "List all categories"],
            ["GET", "/api/v1/category/<slug>", "Get category by slug"],
          ]),

          createSubHeading("5.3 Orders Endpoints"),
          createApiTable([
            ["POST", "/api/v1/orders/checkout/", "Create order from cart"],
            ["GET", "/api/v1/orders/", "List user's orders"],
            ["GET", "/api/v1/orders/<id>/", "Get order details"],
            ["POST", "/api/v1/orders/<id>/cancel/", "Cancel order"],
          ]),

          // Section 6: State Management
          createHeading("6. State Management"),

          createSubHeading("6.1 Cart Store (Zustand)"),
          new Paragraph({
            children: [
              new TextRun({
                text: "Location: src/stores/cart-store.ts",
                font: "Consolas",
                size: 20,
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: "The cart store uses Zustand with localStorage persistence for shopping cart state.",
              }),
            ],
          }),
          new Paragraph({
            children: [new TextRun({ text: "Available Actions:", bold: true })],
          }),
          createBullet("addItem() - Add product to cart, respects MOQ"),
          createBullet("updateQuantity() - Update item quantity (min: MOQ)"),
          createBullet("removeItem() - Remove item from cart"),
          createBullet("clearCart() - Empty the cart"),
          createBullet("getTotalItems() - Sum of all quantities"),
          createBullet("getTotalPrice() - Sum of all line totals"),

          createSubHeading("6.2 Query Hooks (TanStack Query)"),
          new Paragraph({
            children: [
              new TextRun({
                text: "Location: src/hooks/use-queries.ts",
                font: "Consolas",
                size: 20,
              }),
            ],
          }),
          new Paragraph({
            children: [new TextRun({ text: "Available Hooks:", bold: true })],
          }),
          createBullet("useCategories() - Fetch all categories"),
          createBullet("useCategory(slug) - Fetch single category"),
          createBullet("useProducts(filters?) - Fetch products with filters"),
          createBullet(
            "useProductsByCategory(slug) - Fetch products in category",
          ),
          createBullet("useProduct(slug) - Fetch single product detail"),
          createBullet("useProductSearch(query) - Search products"),

          // Section 7: Type Definitions
          createHeading("7. Type Definitions"),
          new Paragraph({
            children: [
              new TextRun({
                text: "All TypeScript interfaces are defined in src/types/api.ts matching Django REST Framework serializers.",
              }),
            ],
          }),
          createTypeTable([
            ["Product", "Product list item with basic info"],
            ["ProductDetail", "Full product with images, branding options"],
            ["Category", "Category with product count"],
            ["User", "User profile information"],
            ["Company", "Company details"],
            ["Order", "Order with items, addresses, totals"],
            ["OrderLineItem", "Line item with product, quantity, branding"],
            ["CartItem", "Client-side cart item"],
            ["CheckoutData", "Checkout form data"],
            ["Address", "Shipping/billing address"],
          ]),

          // Section 8: Routing
          createHeading("8. Routing"),
          createRouteTable([
            ["/", "Home page with hero, categories, featured products"],
            ["/login", "User login form"],
            ["/register", "Company registration form"],
            ["/forgot-password", "Password reset request"],
            ["/products", "Product listing with filters"],
            ["/products/[slug]", "Product detail page"],
            ["/categories", "Category listing"],
            ["/categories/[slug]", "Category products"],
            ["/cart", "Shopping cart"],
            ["/checkout", "Checkout flow"],
          ]),

          // Section 9: Environment Configuration
          createHeading("9. Environment Configuration"),
          new Paragraph({
            children: [
              new TextRun({
                text: "Required environment variables:",
                bold: true,
              }),
            ],
          }),
          createCodeBlock("NEXT_PUBLIC_API_URL=http://localhost:8000"),
          createCodeBlock("NEXT_PUBLIC_APP_URL=http://localhost:3000"),

          // Section 10: Development Guide
          createHeading("10. Development Guide"),
          createSubHeading("10.1 Prerequisites"),
          createBullet("Node.js 20+"),
          createBullet("npm or pnpm"),
          createBullet("Running Django backend (product-ecatalogue-backend)"),

          createSubHeading("10.2 Getting Started"),
          createCodeBlock("# Install dependencies"),
          createCodeBlock("npm install"),
          createCodeBlock(""),
          createCodeBlock("# Start development server (with Turbopack)"),
          createCodeBlock("npm run dev"),
          createCodeBlock(""),
          createCodeBlock("# Open http://localhost:3000"),

          createSubHeading("10.3 Available Scripts"),
          createScriptTable([
            ["npm run dev", "Start dev server with Turbopack"],
            ["npm run build", "Production build"],
            ["npm start", "Start production server"],
            ["npm run lint", "Run ESLint"],
            ["npm run type-check", "Run TypeScript compiler"],
          ]),

          createSubHeading("10.4 Design System"),
          new Paragraph({
            children: [new TextRun({ text: "Brand Colors:", bold: true })],
          }),
          createBullet("Primary: Magenta/Purple (#c026d3)"),
          createBullet("Secondary: Gold (#f59e0b)"),
          new Paragraph({
            children: [new TextRun({ text: "Typography:", bold: true })],
          }),
          createBullet("Display/Headings: Sora"),
          createBullet("Body: DM Sans"),

          // Footer
          new Paragraph({ text: "" }),
          new Paragraph({
            children: [
              new TextRun({
                text: "─".repeat(50),
                color: "cccccc",
              }),
            ],
            alignment: AlignmentType.CENTER,
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: "© Gyfton - Proprietary",
                size: 20,
                color: "888888",
              }),
            ],
            alignment: AlignmentType.CENTER,
          }),
        ],
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync("DOCUMENTATION.docx", buffer);
  console.log("✅ Generated DOCUMENTATION.docx");
}

// Helper functions
function createHeading(text) {
  return new Paragraph({
    children: [
      new TextRun({
        text: text,
        bold: true,
        size: 36, // 18pt
        color: "c026d3",
      }),
    ],
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 400, after: 200 },
  });
}

function createSubHeading(text) {
  return new Paragraph({
    children: [
      new TextRun({
        text: text,
        bold: true,
        size: 28, // 14pt
        color: "333333",
      }),
    ],
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 300, after: 150 },
  });
}

function createBullet(text) {
  return new Paragraph({
    children: [new TextRun({ text: "• " + text })],
    spacing: { after: 60 },
    indent: { left: 360 },
  });
}

function createCodeBlock(text) {
  return new Paragraph({
    children: [
      new TextRun({
        text: text,
        font: "Consolas",
        size: 20, // 10pt
        color: "333333",
      }),
    ],
    spacing: { after: 40 },
    indent: { left: 360 },
    shading: { fill: "f5f5f5" },
  });
}

function createTechStackTable() {
  const data = [
    ["Technology", "Version", "Purpose"],
    ["Next.js", "16.0.10", "React framework with App Router & Turbopack"],
    ["React", "19.2.1", "UI library"],
    ["TypeScript", "^5", "Type safety"],
    ["Tailwind CSS", "v4", "Styling framework"],
    ["Zustand", "^5.0.9", "Client state management (cart)"],
    ["TanStack Query", "^5.90.12", "Server state management"],
    ["Axios", "^1.13.2", "HTTP client"],
    ["React Hook Form", "^7.68.0", "Form management"],
    ["Zod", "^4.2.1", "Schema validation"],
    ["Radix UI", "Various", "Accessible UI primitives"],
    ["Lucide React", "^0.562.0", "Icon library"],
  ];
  return createTable(data, [2500, 1500, 5500]);
}

function createComponentTable(data) {
  const rows = [["Component", "Description"], ...data];
  return createTable(rows, [2500, 7000]);
}

function createApiTable(data) {
  const rows = [["Method", "Endpoint", "Description"], ...data];
  return createTable(rows, [1200, 4000, 4300]);
}

function createTypeTable(data) {
  const rows = [["Type", "Description"], ...data];
  return createTable(rows, [2500, 7000]);
}

function createRouteTable(data) {
  const rows = [["Route", "Description"], ...data];
  return createTable(rows, [2500, 7000]);
}

function createScriptTable(data) {
  const rows = [["Command", "Description"], ...data];
  return createTable(rows, [3000, 6500]);
}

function createTable(data, widths) {
  return new Table({
    rows: data.map(
      (row, rowIndex) =>
        new TableRow({
          children: row.map(
            (cell, cellIndex) =>
              new TableCell({
                children: [
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: cell,
                        bold: rowIndex === 0,
                        size: 22,
                        font: rowIndex === 0 ? "Calibri" : "Calibri",
                      }),
                    ],
                  }),
                ],
                width: { size: widths[cellIndex], type: WidthType.DXA },
                shading: rowIndex === 0 ? { fill: "f0f0f0" } : undefined,
              }),
          ),
        }),
    ),
    width: { size: 100, type: WidthType.PERCENTAGE },
  });
}

generateDocumentation().catch(console.error);
