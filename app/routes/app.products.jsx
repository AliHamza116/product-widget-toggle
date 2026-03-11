import { useLoaderData, useFetcher } from "@remix-run/react";
import { Page, Layout, Card, BlockStack, InlineStack, Text, Thumbnail } from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";
import { authenticate } from "../shopify.server";

export const loader = async ({ request }) => {
  const { admin } = await authenticate.admin(request);

  const response = await admin.graphql(
    `#graphql
      query getProducts {
        products(first: 10) {
          edges {
            node {
              id
              title
              featuredImage {
                url
              }
              metafield(namespace: "custom", key: "widget_enabled") {
                value
              }
            }
          }
        }
      }`,
  );

  const { data } = await response.json();
  const products = data.products.edges.map(({ node }) => node);

  return { products };
};

export const action = async ({ request }) => {
  const { admin } = await authenticate.admin(request);
  const formData = await request.formData();
  const productId = formData.get("productId");
  const value = formData.get("value");

  await admin.graphql(
    `#graphql
      mutation setWidgetMetafield($metafields: [MetafieldsSetInput!]!) {
        metafieldsSet(metafields: $metafields) {
          metafields {
            id
            value
          }
          userErrors {
            field
            message
          }
        }
      }`,
    {
      variables: {
        metafields: [
          {
            ownerId: productId,
            namespace: "custom",
            key: "widget_enabled",
            type: "boolean",
            value,
          },
        ],
      },
    },
  );

  return null;
};

function ToggleSwitch({ checked, onChange }) {
  return (
    <label style={{ display: "inline-flex", alignItems: "center", cursor: "pointer", gap: "8px" }}>
      <div
        onClick={onChange}
        style={{
          width: "44px",
          height: "24px",
          borderRadius: "12px",
          backgroundColor: checked ? "#008060" : "#babec3",
          position: "relative",
          transition: "background-color 0.2s",
          cursor: "pointer",
          flexShrink: 0,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "2px",
            left: checked ? "22px" : "2px",
            width: "20px",
            height: "20px",
            borderRadius: "50%",
            backgroundColor: "#fff",
            transition: "left 0.2s",
          }}
        />
      </div>
      <Text as="span" variant="bodyMd">
        {checked ? "ON" : "OFF"}
      </Text>
    </label>
  );
}

function ProductRow({ product }) {
  const fetcher = useFetcher();

  const submittedValue = fetcher.formData?.get("value");
  const isEnabled =
    submittedValue != null
      ? submittedValue === "true"
      : product.metafield?.value === "true";

  const handleToggle = () => {
    const newValue = (!isEnabled).toString();
    fetcher.submit(
      { productId: product.id, value: newValue },
      { method: "POST" },
    );
  };

  return (
    <InlineStack key={product.id} gap="400" blockAlign="center" align="space-between">
      <InlineStack gap="400" blockAlign="center">
        <Thumbnail
          source={product.featuredImage?.url ?? ""}
          alt={product.title}
          size="medium"
        />
        <BlockStack gap="100">
          <Text as="span" variant="bodyMd">
            {product.title}
          </Text>
          <Text as="span" variant="bodySm" tone={isEnabled ? "success" : "subdued"}>
            {isEnabled ? "Widget will appear on the product page" : "Widget disabled for this product"}
          </Text>
        </BlockStack>
      </InlineStack>
      <ToggleSwitch checked={isEnabled} onChange={handleToggle} />
    </InlineStack>
  );
}

export default function ProductsPage() {
  const { products } = useLoaderData();

  return (
    <Page>
      <TitleBar title="Products" />
      <Layout>
        <Layout.Section>
          <Card>
            <BlockStack gap="400">
              <Text as="h2" variant="headingMd">
                Products ({products.length})
              </Text>
              <BlockStack gap="300">
                {products.map((product) => (
                  <ProductRow key={product.id} product={product} />
                ))}
              </BlockStack>
            </BlockStack>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
