import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { AVATAR_KEYS, isAvatarKey, normalizeAvatar } from "../src/lib/avatars.js"

describe("avatars", () => {
    it("accepts every built-in key", () => {
        for (const key of AVATAR_KEYS) assert.equal(normalizeAvatar(key), key)
    })

    it("treats empty values as 'use the default picture'", () => {
        assert.equal(normalizeAvatar(""), null)
        assert.equal(normalizeAvatar(null), null)
        assert.equal(normalizeAvatar(undefined), null)
    })

    it("rejects anything that is not a built-in key", () => {
        for (const bad of ["nope", "sunrise", "https://evil.example/x.png", "SUNRISE", 5, {}, "sunrise "]) {
            assert.throws(() => normalizeAvatar(bad), RangeError)
        }
        assert.equal(isAvatarKey("avatar-2"), true)
        assert.equal(isAvatarKey("x"), false)
    })
})
