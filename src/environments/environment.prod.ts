export const environment = {
  production: true,
  // OpenAI-compatible chat endpoint — injected at build time via CI
  chatApiEndpoint: 'https://YOUR_ENDPOINT_HERE/v1/chat/completions',
  chatApiKey: '',
  chatModel: 'gpt-4o',
  apiBaseUrl: '/api',
};
