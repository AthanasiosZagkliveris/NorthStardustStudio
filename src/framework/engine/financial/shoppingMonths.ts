/*
 * THE MONTHLY PATTERNS FROM THE OFFICIAL FIGURES (the proposal "Busy & quiet periods in the forecast", B2; owner's go 2027-01-02 17:30 UTC+2; Questions 18 s3).
 *
 * How a country's buyers spread their spending over the calendar months, by kind of shop or service, from each statistics office's figures not adjusted for
 * the seasons: Christmas, Black Friday and the sales show in them as they fall in each country. A shop series counts each sale in the month it is paid, so the
 * weeks people buy ahead of an occasion are already in it. The Offering's demand pattern (demandPattern.ts) names the series its months take. Its yearly
 * total stays the same, because the twelve factors average one. The months an event card runs keep their own sales on top (withDated).
 *
 * Weddings follow each country's marriages by month: a wedding's services, flowers and gifts are sold for the month it takes place (IFRS 15 counts a service's
 * sale when it is done). Where a country stopped publishing them by month (the US, Canada), the latest published years are used, and the source says so.
 *
 * Only a series read from a statistics office or a births, deaths & marriages registry is used. A country or kind without one stays level, and the months line's "i" says so. The US services
 * figures come by quarter only: each quarter's factor is spread over its three months.
 *
 * Refreshing: read each office's file again (the URLs in YearPeriods.ts, SHOP_SERIES), replace a series' three years and its source, and merge. Australia's
 * figures join once the ABS publishes its retail series again.
 */

/** A series: the monthly figures, January to December, for each year read, or the four quarters of one year (Q1 to Q4); and its source. */
type Series = { years: readonly (readonly number[])[]; source: string } | { quarters: readonly number[]; source: string };

/** The kinds a shop series follows: clothing, goods for the home, other goods (gifts, art, toys, beauty, craft, sport, pets) and online shops. */
export type ShopKind = "clothing" | "home" | "other" | "online";

const SERIES: Readonly<Record<string, Series>> = {
    "GB:clothing": {
        years: [
            [88.2, 87.2, 93.8, 103.9, 109.3, 110.5, 104.6, 100.4, 96.8, 104.6, 122.5, 130.7],
            [83.4, 81.4, 86.9, 94.9, 106.5, 101.6, 101.4, 99.5, 96.5, 98.4, 112.3, 132.8],
            [78, 79.5, 88.7, 95.7, 100.5, 100.4, 101.8, 100.3, 97.3, 100.4, 120.5, 129.5]
        ],
        source: "Office for National Statistics, Retail Sales Index, clothing & footwear (EAWO), value not seasonally adjusted, 2023 to 2025"
    },
    "GB:home": {
        years: [
            [96.5, 92.2, 94.3, 97.5, 95.6, 93.7, 98.6, 97.1, 96.3, 104.6, 130.4, 114.8],
            [96, 92.4, 94.6, 93.6, 95.7, 90.7, 96.8, 93.6, 95.8, 104.9, 121.2, 123.4],
            [95.2, 97.1, 96.3, 100, 95.3, 95.1, 101.9, 97.9, 99.4, 109.3, 130.4, 120.9]
        ],
        source: "Office for National Statistics, Retail Sales Index, household goods (EAWP), value not seasonally adjusted, 2023 to 2025"
    },
    "GB:other": {
        years: [
            [79.1, 84.8, 87.8, 90.1, 92.3, 91.4, 94.9, 88.7, 86.5, 96.4, 116.3, 124.3],
            [85, 89.7, 95.5, 91.8, 98.6, 95, 99.9, 92.7, 94.3, 102.9, 117.1, 133.1],
            [85.9, 90.7, 99.2, 98.2, 99.3, 97.3, 101.2, 95.4, 97, 108.5, 123.8, 131.7]
        ],
        source: "Office for National Statistics, Retail Sales Index, other non-food (EAWQ), value not seasonally adjusted, 2023 to 2025"
    },
    "GB:online": {
        years: [
            [90, 89.4, 92.8, 92.8, 94.3, 90.8, 96.9, 89.6, 88.5, 101, 131.1, 115.1],
            [93.1, 92, 94.5, 94, 101.6, 95.3, 102.2, 90.5, 91.3, 101.5, 122.4, 121.2],
            [89.1, 91.9, 97.9, 97.9, 98.5, 98.9, 106.4, 97.8, 99.2, 107.5, 132.8, 123.8]
        ],
        source: "Office for National Statistics, Retail Sales Index, non-store retailing (J596), value not seasonally adjusted, 2023 to 2025"
    },
    "IE:clothing": {
        years: [
            [107, 114.3, 95.1, 109.4, 155.7, 160.2, 129.1, 133.6, 116.7, 127.1, 169.1, 212.4],
            [113.5, 118.4, 94.1, 105.6, 153.3, 143.1, 125.8, 128.9, 118.9, 132.2, 163.3, 216.7],
            [107.2, 119.5, 95, 111.8, 155.7, 143.6, 126.8, 127.8, 123.4, 131.1, 160.3, 221.8]
        ],
        source: "Central Statistics Office, Retail Sales Index (RSM08), textiles, clothing & footwear, value unadjusted, 2023 to 2025"
    },
    "IE:home": {
        years: [
            [100.4, 101.6, 101.9, 97.4, 110.6, 101.8, 92.2, 100.9, 108.2, 99.5, 125, 130.8],
            [100.2, 107.7, 103.2, 97.8, 106.2, 105.7, 94.5, 99, 112.4, 100.6, 127.5, 133.2],
            [96.3, 104.4, 106, 102, 109, 107.3, 98.3, 101.5, 116.1, 100.8, 125.2, 133.2]
        ],
        source: "Central Statistics Office, Retail Sales Index (RSM08), household equipment, value unadjusted, 2023 to 2025"
    },
    "IE:other": {
        years: [
            [101.1, 113, 109.4, 91.2, 112.3, 145.5, 106.2, 114.2, 122.1, 111.8, 175.4, 223.1],
            [99.1, 108.6, 109.9, 95.1, 110.4, 144.4, 108.2, 110.2, 121, 113.3, 172.4, 223.3],
            [95.5, 110.7, 108, 89, 111.3, 154.6, 109.6, 114.4, 125, 114.2, 175.3, 218.6]
        ],
        source: "Central Statistics Office, Retail Sales Index (RSM08), books, stationery & other goods, value unadjusted, 2023 to 2025"
    },
    "US:home": {
        years: [
            [10747, 10286, 11636, 10451, 11081, 10845, 10498, 11195, 10557, 10157, 11383, 10965],
            [9255, 9600, 10214, 9772, 10507, 9950, 10462, 10949, 10369, 10504, 11644, 11800],
            [9826, 9821, 10860, 10509, 10997, 10368, 11075, 10941, 10232, 10475, 11068, 11175]
        ],
        source: "US Census Bureau, Monthly Retail Trade, furniture & home furnishings stores (NAICS 442), not adjusted, 2023 to 2025"
    },
    "US:clothing": {
        years: [
            [17604, 18965, 22550, 22340, 23966, 22397, 22924, 24500, 21445, 21990, 26116, 37253],
            [17405, 19902, 22718, 21804, 24934, 22850, 23110, 24671, 20888, 22871, 26942, 37096],
            [18203, 19221, 23360, 23179, 26171, 23399, 25024, 26435, 22369, 24528, 28902, 39105]
        ],
        source: "US Census Bureau, Monthly Retail Trade, clothing stores (NAICS 448), not adjusted, 2023 to 2025"
    },
    "US:other": {
        years: [
            [11452, 10982, 12618, 12798, 14295, 14198, 13146, 13026, 13012, 13811, 12990, 13459],
            [11325, 11516, 12789, 13182, 14160, 13512, 13316, 13561, 13085, 14179, 12289, 13856],
            [11906, 11609, 13558, 13389, 15419, 15244, 14996, 14070, 14314, 15733, 13991, 15393]
        ],
        source: "US Census Bureau, Monthly Retail Trade, miscellaneous store retailers (NAICS 453), not adjusted, 2023 to 2025"
    },
    "US:online": {
        years: [
            [88806, 82567, 93027, 89968, 97607, 92326, 95146, 96160, 89962, 98470, 112415, 120194],
            [93243, 88353, 94932, 96468, 100183, 94474, 101189, 96950, 94281, 104903, 114720, 131582],
            [96073, 90909, 100074, 102295, 104877, 100942, 108382, 103290, 102970, 110171, 119186, 139317]
        ],
        source: "US Census Bureau, Monthly Retail Trade, electronic shopping & mail order (NAICS 4541), not adjusted, 2023 to 2025"
    },
    "CA:home": {
        years: [
            [1668.33, 1597.63, 1957.1, 1826.22, 1913.45, 1922.41, 1924.17, 1992.53, 1988.83, 1912.67, 2166.62, 2056.78],
            [1621.88, 1585.69, 1752.38, 1812.24, 1929.9, 1824.37, 1894.26, 1935.79, 1942.97, 1944.58, 2160.13, 2045.79],
            [1746.45, 1520.68, 1909.56, 1882.84, 2070.18, 1930.39, 2028.23, 2019.41, 1959.98, 2001.83, 2191.1, 2030.97]
        ],
        source: "Statistics Canada, Retail trade sales (20-10-0056-01), home furnishings retailers (NAICS 4491), unadjusted, 2023 to 2025"
    },
    "CA:clothing": {
        years: [
            [1927.2, 1897.59, 2407.5, 2564.16, 2780.34, 2701.31, 2608.76, 2786.91, 2702.29, 2763.21, 3434.89, 3811.83],
            [1893.15, 1942.93, 2323.76, 2469.86, 2780.36, 2720.4, 2646.02, 2944.28, 2687.15, 2920.63, 3518.72, 4091.24],
            [2169.07, 2031.07, 2608.81, 2711.05, 3062.89, 3026.32, 2963.34, 3309, 3020.74, 3161.93, 3987.67, 4441.12]
        ],
        source: "Statistics Canada, Retail trade sales (20-10-0056-01), clothing retailers (NAICS 4581), unadjusted, 2023 to 2025"
    },
    "CA:other": {
        years: [
            [3333.91, 3052.74, 3684.04, 3611.3, 4145.28, 4052.63, 3971.13, 4115.31, 3810.76, 3739.83, 3991.5, 4482.4],
            [3125.34, 2973.65, 3337.59, 3569.89, 3911.74, 3791.55, 3818.07, 4045.66, 3796.08, 3940.74, 4101.88, 4809.99],
            [3358.85, 3162.44, 3718.45, 3818.76, 4258.23, 4243.48, 4196.33, 4283.3, 4177.04, 4313.38, 4325.86, 5095.52]
        ],
        source: "Statistics Canada, Retail trade sales (20-10-0056-01), sporting goods, hobby, book & miscellaneous retailers (NAICS 459), unadjusted, 2023 to 2025"
    },
    "CA:online": {
        years: [
            [3112.44, 3021.99, 3634.83, 3435.24, 3937.78, 3833.1, 3356.46, 3562.85, 3762.77, 3799.4, 4935.03, 4684.49],
            [4015.61, 3712.14, 4382.99, 4511.25, 4760.83, 4566.05, 4455.98, 4398.62, 4813.09, 5018.76, 6432.94, 6503.05],
            [4414.06, 3985.96, 4510.43, 4881.06, 5047.09, 4743.94, 4757.93, 4561.45, 4683.2, 4934.13, 6150.94, 6569.25]
        ],
        source: "Statistics Canada, Retail trade sales (20-10-0056-01), retail e-commerce, unadjusted, 2023 to 2025"
    },
    "NZ:clothing": {
        years: [
            [357.4, 306.3, 372.7, 369.4, 358.2, 354.4, 339.2, 322.9, 329.9, 344.6, 409.6, 536],
            [359.1, 316.8, 357.5, 348.3, 351.9, 321.5, 296.7, 300.3, 294.6, 339.3, 388.9, 510.2],
            [341.2, 288.1, 326.9, 321.2, 336.6, 318.1, 298, 298.7, 292.4, 331.6, 391.7, 494.7]
        ],
        source: "Stats NZ, Electronic card transactions, apparel, actual values, 2023 to 2025"
    },
    "NZ:home": {
        years: [
            [1668.9, 1553.9, 1729.3, 1692, 1672.1, 1678.2, 1651.6, 1610, 1646.4, 1711.5, 2004.3, 2370.2],
            [1657.2, 1512.1, 1613.3, 1572.6, 1570.8, 1535.3, 1522.5, 1535.1, 1522.4, 1714.6, 1938.4, 2448.3],
            [1649.4, 1464, 1551.6, 1546.3, 1559.8, 1524.9, 1510.8, 1509.6, 1508.4, 1672.5, 1954, 2342.7]
        ],
        source: "Stats NZ, Electronic card transactions, durables, actual values, 2023 to 2025"
    },
    "GB:weddings": {
        years: [
            [5667, 7699, 11154, 18015, 21634, 24922, 28054, 31080, 27415, 18250, 11906, 11105],
            [6148, 9224, 12102, 22348, 26232, 28006, 31596, 32643, 26772, 20134, 12001, 11891],
            [5860, 8007, 11736, 16503, 23828, 25369, 24812, 33970, 23255, 17271, 11807, 10704]
        ],
        source: "Office for National Statistics, Marriages in England & Wales, opposite-sex marriages by date (Table 9a), 2023, 2022 & 2019 (2020 & 2021 left out for the pandemic)"
    },
    "IE:weddings": {
        years: [
            [638, 815, 1213, 1658, 1725, 2358, 2392, 2586, 2294, 1620, 1335, 1879],
            [630, 827, 1100, 1384, 2019, 2195, 2155, 2641, 2034, 1658, 1417, 1620],
            [661, 801, 1013, 1392, 2188, 1907, 2098, 2495, 1953, 1737, 1319, 1710]
        ],
        source: "Central Statistics Office, opposite-sex marriages by month of occurrence (VSA46), 2023 to 2025"
    },
    "US:weddings": {
        years: [[132000, 136000, 141000, 159000, 176000, 218000, 233000, 225000, 213000, 206000, 161000, 161000]],
        source: "National Center for Health Statistics, National Vital Statistics Reports 57(19), provisional marriages by month, 2008 (the latest monthly figures published)"
    },
    "CA:weddings": {
        years: [
            [3766, 5385, 5681, 6231, 12363, 19603, 20530, 29189, 17722, 12711, 6731, 6826],
            [3897, 5325, 5408, 6147, 13760, 17117, 21495, 30321, 17274, 13295, 6788, 6564],
            [4213, 6024, 4788, 6310, 13345, 15883, 25669, 25156, 18148, 14477, 5654, 6575]
        ],
        source: "Statistics Canada, marriages by month (table 39-10-0009, archived), 2002 to 2004 (the latest monthly figures published)"
    },
    "AU:weddings": {
        years: [
            [3744, 4327, 2881, 3241, 2587, 2165, 1794, 1107, 2546, 2133, 2554, 3008],
            [2802, 2489, 3399, 3672, 3284, 2026, 1394, 1385, 1922, 2819, 2483, 2529]
        ],
        source: "Births, Deaths & Marriages Victoria, marriages registered by month, 2024 & 2025 (registered within 14 days of the wedding)"
    },
    "NZ:weddings": {
        years: [
            [2259, 2499, 2556, 1815, 912, 807, 813, 732, 1173, 1371, 1905, 1824],
            [1881, 2583, 2496, 1620, 975, 822, 723, 834, 978, 1362, 1995, 1584]
        ],
        source: "Stats NZ, marriages & civil unions by month of marriage, 2023 & 2024"
    },
    "US:accounting": {
        quarters: [83099, 69535, 64998, 60450],
        source: "US Census Bureau, Quarterly Services Survey, accounting, tax preparation & bookkeeping (NAICS 5412), not adjusted, October 2025 to September 2026"
    },
    "US:classes": {
        quarters: [10848, 10742, 11847, 9758],
        source: "US Census Bureau, Quarterly Services Survey, other schools & instruction (NAICS 6116), not adjusted, October 2025 to September 2026"
    },
    "US:recreation": {
        quarters: [30653, 32608, 33020, 29540],
        source: "US Census Bureau, Quarterly Services Survey, other amusement & recreation (NAICS 7139), not adjusted, October 2025 to September 2026"
    }
};

/** The twelve factors, January to December, of a series ("GB:home"), each year's months over its average, the years averaged; null where there is none. */
export function seriesMonths(key: string): number[] | null {
    const series = SERIES[key];
    if (!series) {
        return null;
    }
    if ("quarters" in series) {
        const average = series.quarters.reduce((sum, value) => sum + value, 0) / 4;
        return Array.from({ length: 12 }, (_, month) => series.quarters[Math.floor(month / 3)] / average);
    }
    const factors = new Array<number>(12).fill(0);
    series.years.forEach(year => {
        const average = year.reduce((sum, value) => sum + value, 0) / 12;
        year.forEach((value, month) => { factors[month] += value / average / series.years.length; });
    });
    return factors;
}

/** A series' source, for the "i"; null where there is none. */
export function seriesSource(key: string): string | null {
    return SERIES[key]?.source ?? null;
}

/** Every series key, for the checks. */
export const SERIES_KEYS: readonly string[] = Object.keys(SERIES);
