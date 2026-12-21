// True from the moment someone clicks "Sign out" until the home page has loaded. While it is set, a page
// behind the sign-in gate stays blank instead of flashing the sign-in dialog during the move to "/".
let signingOut = false

export const isSigningOut = () => signingOut
export const setSigningOut = (value: boolean) => {
    signingOut = value
}
