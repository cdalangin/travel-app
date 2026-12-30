import type { CodegenConfig } from '@graphql-codegen/cli';
const config: CodegenConfig = {
  schema: '../../schema/*.graphqls',
  documents: ['src/**/*.{ts,tsx}'],
  generates: { 'src/gql/': { preset: 'client', presetConfig: { fragmentMasking: false }, config: { useTypeImports: true } } },
};
export default config;