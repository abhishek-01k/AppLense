export type AppleLookupResponse = {
  resultCount: number
  results: AppleSoftwareResult[]
}

export type AppleSoftwareResult = {
  trackId?: number
  trackName?: string
  artistName?: string
  sellerName?: string
  artworkUrl60?: string
  artworkUrl100?: string
  artworkUrl512?: string
  primaryGenreName?: string
  genres?: string[]
  trackViewUrl?: string
  averageUserRating?: number
  userRatingCount?: number
  averageUserRatingForCurrentVersion?: number
  userRatingCountForCurrentVersion?: number
  description?: string
  releaseNotes?: string
  version?: string
  price?: number
  currency?: string
  screenshotUrls?: string[]
  ipadScreenshotUrls?: string[]
  appletvScreenshotUrls?: string[]
  supportedDevices?: string[]
  languageCodesISO2A?: string[]
  contentAdvisoryRating?: string
  minimumOsVersion?: string
  currentVersionReleaseDate?: string
}
