// Region/country → flag emoji helpers for Santa route destinations.
// The Google Santa route uses human readable region names such as
// "Papua New Guinea", "Tasmania, Australia" or "Texas, United States".

const REGION_TO_CODE: Record<string, string> = {
  'Russia': 'RU', 'Marshall Islands': 'MH', 'Kiribati': 'KI', 'Tuvalu': 'TV',
  'Tokelau': 'TK', 'Samoa': 'WS', 'Fiji': 'FJ', 'Tonga': 'TO', 'New Zealand': 'NZ',
  'Antarctica': 'AQ', 'New Caledonia': 'NC', 'Vanuatu': 'VU', 'Solomon Islands': 'SB',
  'Nauru': 'NR', 'Micronesia': 'FM', 'Kuril Islands': 'RU', 'Sakhalin': 'RU',
  'Japan': 'JP', 'Northern Mariana Islands': 'MP', 'Guam': 'GU', 'Papua New Guinea': 'PG',
  'Australia': 'AU', 'Tasmania, Australia': 'AU', 'Timor-Leste': 'TL', 'Indonesia': 'ID',
  'Palau': 'PW', 'Okinawa Prefecture, Japan': 'JP', 'South Korea': 'KR', 'North Korea': 'KP',
  'Mongolia': 'MN', 'China': 'CN', 'Hong Kong': 'HK', 'Taiwan': 'TW', 'Philippines': 'PH',
  'Brunei': 'BN', 'Malaysia': 'MY', 'Christmas Island': 'CX', 'Singapore': 'SG',
  'Andaman and Nicobar Islands': 'IN', 'Thailand': 'TH', 'Cambodia': 'KH', 'Vietnam': 'VN',
  'Laos': 'LA', 'Kazakhstan': 'KZ', 'Kyrgyzstan': 'KG', 'Tajikistan': 'TJ', 'Bhutan': 'BT',
  'Nepal': 'NP', 'India': 'IN', 'Bangladesh': 'BD', 'Myanmar (Burma)': 'MM',
  'British Indian Ocean Territory': 'IO', 'Maldives': 'MV', 'Sri Lanka': 'LK', 'Pakistan': 'PK',
  'Afghanistan': 'AF', 'Turkmenistan': 'TM', 'Uzbekistan': 'UZ', 'Georgia': 'GE',
  'Azerbaijan': 'AZ', 'Armenia': 'AM', 'Iran': 'IR', 'Kuwait': 'KW', 'Bahrain': 'BH',
  'Qatar': 'QA', 'United Arab Emirates': 'AE', 'Oman': 'OM', 'Seychelles': 'SC',
  'Réunion': 'RE', 'Mauritius': 'MU', 'French Southern and Antarctic Lands': 'TF',
  'South Africa': 'ZA', 'Madagascar': 'MG', 'Mayotte': 'YT', 'Comoros': 'KM',
  'Tanzania': 'TZ', 'Kenya': 'KE', 'Somalia': 'SO', 'Uganda': 'UG', 'Ethiopia': 'ET',
  'Djibouti': 'DJ', 'Yemen': 'YE', 'Eritrea': 'ER', 'Saudi Arabia': 'SA', 'Iraq': 'IQ',
  'Finland': 'FI', 'Estonia': 'EE', 'Latvia': 'LV', 'Lithuania': 'LT', 'Belarus': 'BY',
  'Ukraine': 'UA', 'Moldova': 'MD', 'Romania': 'RO', 'Bulgaria': 'BG', 'Greece': 'GR',
  'Turkey': 'TR', 'Cyprus': 'CY', 'Lebanon': 'LB', 'Syria': 'SY', 'Jordan': 'JO',
  'Israel': 'IL', 'Egypt': 'EG', 'Sudan': 'SD', 'South Sudan': 'SS', 'Rwanda': 'RW',
  'Burundi': 'BI', 'Democratic Republic of the Congo': 'CD', 'Zambia': 'ZM', 'Malawi': 'MW',
  'Zimbabwe': 'ZW', 'Botswana': 'BW', 'Swaziland': 'SZ', 'Mozambique': 'MZ', 'Lesotho': 'LS',
  'Namibia': 'NA', 'Angola': 'AO', 'Congo (Republic)': 'CG', 'Gabon': 'GA',
  'Central African Republic': 'CF', 'Cameroon': 'CM', 'Equatorial Guinea': 'GQ',
  'São Tomé and Príncipe': 'ST', 'Nigeria': 'NG', 'Chad': 'TD', 'Niger': 'NE', 'Libya': 'LY',
  'Algeria': 'DZ', 'Tunisia': 'TN', 'Malta': 'MT', 'Sicily, Italy': 'IT', 'Italy': 'IT',
  'Vatican City': 'VA', 'San Marino': 'SM', 'Croatia': 'HR', 'Montenegro': 'ME',
  'Albania': 'AL', 'Serbia': 'RS', 'Bosnia and Herzegovina': 'BA', 'Slovenia': 'SI',
  'Hungary': 'HU', 'Slovakia': 'SK', 'Czech Republic': 'CZ', 'Poland': 'PL', 'Austria': 'AT',
  'Liechtenstein': 'LI', 'Switzerland': 'CH', 'Germany': 'DE', 'Denmark': 'DK', 'Sweden': 'SE',
  'Norway': 'NO', 'Netherlands': 'NL', 'Belgium': 'BE', 'France': 'FR', 'Luxembourg': 'LU',
  'Monaco': 'MC', 'Andorra': 'AD', 'Spain': 'ES', 'Morocco': 'MA', 'Mauritania': 'MR',
  'Mali': 'ML', 'Burkina Faso': 'BF', 'Benin': 'BJ', 'Togo': 'TG', 'Ghana': 'GH',
  "Côte d'Ivoire": 'CI', 'Liberia': 'LR', 'Sierra Leone': 'SL', 'Guinea': 'GN',
  'Guinea-Bissau': 'GW', 'Senegal': 'SN', 'Gambia': 'GM', 'Canary Islands': 'ES',
  'Portugal': 'PT', 'United Kingdom': 'GB', 'Wales, United Kingdom': 'GB',
  'England, United Kingdom': 'GB', 'Scotland, UK': 'GB', 'Isle of Man': 'IM', 'Ireland': 'IE',
  'Northern Ireland, UK': 'GB', 'Iceland': 'IS', 'Azores': 'PT', 'Cabo Verde': 'CV',
  'South Georgia and the South Sandwich Islands': 'GS',
  'Falkland Islands (Islas Malvinas)': 'FK', 'Chile': 'CL', 'Argentina': 'AR', 'Uruguay': 'UY',
  'Brazil': 'BR', 'French Guiana': 'GF', 'Suriname': 'SR', 'Guyana': 'GY',
  'Trinidad and Tobago': 'TT', 'Grenada': 'GD', 'Saint Vincent and the Grenadines': 'VC',
  'Saint Lucia': 'LC', 'Barbados': 'BB', 'Martinique': 'MQ', 'Dominica': 'DM',
  'Guadeloupe': 'GP', 'Antigua and Barbuda': 'AG', 'Puerto Rico': 'PR', 'Greenland': 'GL',
  'Newfoundland and Labrador, Canada': 'CA', 'Prince Edward Island, Canada': 'CA',
  'Nova Scotia, Canada': 'CA', 'New Brunswick, Canada': 'CA', 'Venezuela': 'VE',
  'Paraguay': 'PY', 'Bolivia': 'BO', 'Peru': 'PE', 'Ecuador': 'EC', 'Colombia': 'CO',
  'Panama': 'PA', 'Jamaica': 'JM', 'Cuba': 'CU', 'Haiti': 'HT', 'The Bahamas': 'BS',
  'Dominican Republic': 'DO', 'Belize': 'BZ', 'Honduras': 'HN', 'Nicaragua': 'NI',
  'Costa Rica': 'CR', 'Galapagos Islands': 'EC', 'El Salvador': 'SV', 'Guatemala': 'GT',
  'Mexico': 'MX', 'Quebec, Canada': 'CA', 'Ontario, Canada': 'CA', 'Nunavut, Canada': 'CA',
  'Manitoba, Canada': 'CA', 'Alberta, Canada': 'CA', 'Saskatchewan, Canada': 'CA',
  'Northwest Territories, Canada': 'CA', 'Yukon Territory, Canada': 'CA',
  'British Columbia, Canada': 'CA',
};

// Country suffixes used by sub-region entries ("Texas, United States", "Wales, United Kingdom").
const SUFFIX_TO_CODE: Record<string, string> = {
  'usa': 'US', 'united states': 'US', 'canada': 'CA', 'united kingdom': 'GB', 'uk': 'GB',
  'australia': 'AU', 'japan': 'JP', 'italy': 'IT', 'india': 'IN', 'china': 'CN',
  'brazil': 'BR', 'france': 'FR', 'germany': 'DE', 'mexico': 'MX', 'russia': 'RU',
  'spain': 'ES', 'portugal': 'PT', 'netherlands': 'NL', 'new zealand': 'NZ',
};

/** ISO 3166-1 alpha-2 country code for a Google Santa route region name. */
export function regionToCountryCode(region?: string | null): string {
  if (!region) return '';
  const raw = region.trim();
  if (REGION_TO_CODE[raw]) return REGION_TO_CODE[raw];

  const upper = raw.toUpperCase();
  if (/^[A-Z]{2}$/.test(upper)) return upper;

  // "Sicily, Italy" / "Texas, United States" → look at each comma part, last first.
  const parts = raw.split(',').map((p) => p.trim()).filter(Boolean);
  for (let i = parts.length - 1; i >= 0; i--) {
    const part = parts[i];
    if (REGION_TO_CODE[part]) return REGION_TO_CODE[part];
    const suffix = SUFFIX_TO_CODE[part.toLowerCase()];
    if (suffix) return suffix;
  }
  return '';
}

/** Regional-indicator flag emoji for an ISO country code. */
export function flagFromCountryCode(code: string): string {
  if (!/^[A-Z]{2}$/.test(code)) return '';
  return String.fromCodePoint(...[...code].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

/** Flag emoji for a route destination region. Falls back to a globe. */
export function flagEmoji(region?: string | null): string {
  const flag = flagFromCountryCode(regionToCountryCode(region));
  return flag || '🌍';
}

/** Cities shown in the world-clock strip (matches the profile panel design). */
export interface WorldClockCity {
  name: string;
  country: string;
  timeZone: string;
}

export const WORLD_CLOCK_CITIES: WorldClockCity[] = [
  { name: 'Los Angeles', country: 'US', timeZone: 'America/Los_Angeles' },
  { name: 'London', country: 'GB', timeZone: 'Europe/London' },
  { name: 'New York', country: 'US', timeZone: 'America/New_York' },
  { name: 'Mumbai', country: 'IN', timeZone: 'Asia/Kolkata' },
  { name: 'Sydney', country: 'AU', timeZone: 'Australia/Sydney' },
  { name: 'Beijing', country: 'CN', timeZone: 'Asia/Shanghai' },
];

/** "Thu 4:48:45 AM" — local time in a time zone. */
export function formatCityTime(timeZone: string, now: number): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
      timeZone,
    }).format(new Date(now));
  } catch {
    return '';
  }
}
