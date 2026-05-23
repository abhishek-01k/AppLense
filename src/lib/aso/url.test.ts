import { describe, expect, it } from "vitest"

import { parseAppStoreUrl } from "./url"

describe("parseAppStoreUrl", () => {
  it("extracts the country and track id from a standard App Store URL", () => {
    expect(
      parseAppStoreUrl(
        "https://apps.apple.com/us/app/spotify-music-and-podcasts/id324684580"
      )
    ).toEqual({
      originalUrl:
        "https://apps.apple.com/us/app/spotify-music-and-podcasts/id324684580",
      trackId: "324684580",
      country: "us",
    })
  })

  it("extracts the app URL when users paste extra text around it", () => {
    expect(
      parseAppStoreUrl(
        "https://apps.apple.com/ca/app/instagram/id389801252 Instagram"
      )
    ).toMatchObject({
      trackId: "389801252",
      country: "ca",
    })
  })

  it("falls back to US when the country segment is absent", () => {
    expect(
      parseAppStoreUrl("https://apps.apple.com/app/example/id123456789")
    ).toMatchObject({
      trackId: "123456789",
      country: "us",
    })
  })

  it("rejects non-Apple hosts", () => {
    expect(() =>
      parseAppStoreUrl("https://example.com/us/app/example/id123")
    ).toThrow("apps.apple.com")
  })
})
