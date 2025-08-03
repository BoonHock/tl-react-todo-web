import type { CodegenConfig } from "@graphql-codegen/cli";
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const config: CodegenConfig = {
  overwrite: true,
  schema: process.env.VITE_GRAPHQL_URI,
  documents: "src/**/*.gql",
  generates: {
    "src/graphql/generated.ts": {
      plugins: [
        "typescript",
        "typescript-operations",
        "typescript-react-apollo",
      ],
      config: {
        withHooks: true,
        withHOC: false,
        withComponent: false,
      },
    },
  },
};

export default config;
