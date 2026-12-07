/**
 * An error caused by what the user entered (too many songs, too many slides, ...).
 * The message is safe and meant to be shown to the user as-is.
 */
export class UserInputError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "UserInputError";
    }
}
