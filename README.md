# Deploy Next.js to Railway

This is a Next.js template which can be deployed to [Railway](https://railway.app) with zero configuration.

## Railway API Integration

This project includes an API endpoint to fetch your Railway projects. To use this feature:

1. Get your Railway API token from your [Railway account settings](https://railway.app/account/tokens)
2. Create a `.env.local` file in the root directory
3. Add your Railway API token:
   ```
   RAILWAY_TOKEN=your_railway_api_token_here
   ```

The API endpoint `/api/projects` will return a list of your Railway projects with their names and IDs.

## Deploying to Railway

Railway automatically configures your Next.js application to run as a Node.js server (through `next start`). You can deploy to Railway using their CLI or GitHub integration.

Click the button below to begin:

[![Deploy on Railway](https://railway.app/button.svg)](https://railway.com/new/template/yDom4a)

We highly recommend that you eject from the template after deployment to create a copy of the repo on your GitHub account.

**Note:** You can also choose from a variety of [Next.js app templates](https://railway.app/templates?q=nextjs) created by the community.

For more information, see our [deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying#self-hosting).

## Learn More

To learn more about deploying Next.js, take a look at the following resources:

- [Next.js deployment documentation](https://nextjs.org/docs): Learn about Next.js features and API.
- [Deploying Next.js to Railway](https://docs.railway.app/quick-start): A quickstart guide on deploying Next.js to Railway via GitHub, Railway CLI, or Docker.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!
