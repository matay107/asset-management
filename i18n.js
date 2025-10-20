const _ = require("lodash");

const defaultLanguage = "en";

module.exports = {
  locales: ["en", "th"],
  defaultLocale: defaultLanguage,
  localeDetection: false,
  pages: {
    "*": ["common"],
    [`rgx:^/backstage`]: ["backstage", "project"],
  },
  loadLocaleFrom: async (lang, ns) => {
    // You can use a dynamic import, fetch, whatever. You should
    // return a Promise with the JSON file.

    let arrLang = [require(`@/locales/${defaultLanguage}/${ns}.json`)];

    if (lang !== defaultLanguage) {
      arrLang.push(require(`@/locales/${lang}/${ns}.json`));
    }

    const tran = await Promise.all(arrLang);
    return tran.reduce((obj, v) => {
      return _.merge(obj, v);
    }, {});
  },
};
