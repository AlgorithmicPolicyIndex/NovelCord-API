import {getLoggedInClient} from "./helpers/client.js";

(async () => {
    const client = await getLoggedInClient();

    try {
        /*
        This downloads the objects from the API endpoint, such as stories, storycontent and more
        const object = await client.downloadObjects("stories")

        This downloads the story pairs, stories and storycontent together in one object.
        const storyPairs = await client.downloadStoryObjectPairs();

        Decrypted Story Contents (THIS DOES NOT INCLUDE THE DECODED StoryContent.document
        const decryptedStoryContent = client.downloadDecryptedStoryContents()

        This uses downloadDecryptedStoryContents, and then runs it through decodeEditorStructuredDocument()
        Which returns the Decoded Story Object. In the case of EditorV2, -
        as StoryCotent.document is run through msgpackr and custom extensions. */
        const stories = await client.downloadDecodedStories();

        console.log("Story count:", stories.length);
        // The First Story, is the top story in the list, or at least, if I'm correct, the most recently modified.
        console.log(stories[0])
    } finally {
        client.logout();
    }
})();