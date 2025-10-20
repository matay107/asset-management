import {getAllSitemapType} from "@@enum/ProjectEnum";
import {linkHelper} from "@@helper/client/linkHelper";
import {genConnection} from "@/lib/prisma";
import {DB, DB_IS_PUBLISH, DB_TABLE} from "@@enum/DBEnum";

export default function Sitemap() {
};

export const getServerSideProps = async ({res}) => {

    const repo = genConnection(DB.STAGING)[DB_TABLE.WEB_CONTENT]

    const allTypeId = getAllSitemapType()

    let result = await repo.findMany({
        where: {
            typeId: {in: allTypeId},
            ...DB_IS_PUBLISH
        }
    })

    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
    <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
      ${result
        .map((v) => {
            return `
            <url>
              <loc>${linkHelper.findUrl(v)}</loc>
              <lastmod>${new Date().toISOString()}</lastmod>
              <changefreq>monthly</changefreq>
              <priority>1.0</priority>
            </url>
          `;
        })
        .join("")}
    </urlset>
  `;

    res.setHeader("Content-Type", "text/xml");
    res.write(sitemap);
    res.end();

    return {
        props: {},
    };
};