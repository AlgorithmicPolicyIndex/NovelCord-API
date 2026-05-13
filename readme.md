# NovelCord API

NovelCord API is a TypeScript library for working with NovelAI-related account, story, and editor document data.

This project is being built as part of a larger effort to modernize and revive the original NovelCord Discord bot. A major focus of this API is supporting newer NovelAI editor document formats, especially Editor V2 documents, which many existing packages either do not support or only partially cover.

## Project Status

This project is currently in early development.

The API is being actively researched, implemented, and tested as support is added for:

- Authentication
- Client session handling
- Story/object downloading
- Story content decryption
- Editor V1 document decoding
- Editor V2 document decoding and manipulation
- Helpers for working with NovelAI story data

Expect breaking changes while the API design is still being refined.

## Why This Exists

NovelCord originally started as a Discord bot project, but rebuilding it required better access to NovelAI story data and editor documents.

While looking for existing packages, most available options were either:

- Focused only on image generation
- Outdated
- Missing support for newer NovelAI editor formats
- Unable to handle Editor V2 documents properly

This project aims to provide a more complete and modern foundation for working with NovelAI story and editor data in TypeScript.

## Related Projects

This project is being developed alongside two other related projects:

### Module Mini Browser Tooling

A companion project focused on helping inspect, understand, and work with Module Mini Browser code.

That research makes it much easier to understand how NovelAI structures its client-side logic, which in turn helps with building this API more accurately.

### NovelCord Discord Bot

The long-term goal of this API is to power a newer version of the original NovelCord Discord bot.

NovelCord API is intended to become the backend library that handles NovelAI login, story retrieval, decoding, and editor document support so the Discord bot can focus on bot features and user interaction.

## Features

Current and planned features include:

- NovelAI client authentication
- Session and keystore handling
- Downloading user objects
- Downloading story and story content pairs
- Decrypting story contents
- Decoding structured editor documents
- Editor V1 support
- Editor V2 support
- TypeScript-first API design

## When Complete
This project currently does not support installing. It's local export for now, which is why I'm abusing the `/test/`  
Once I get a bit further and feel more comfortable to start working on NovelCord, the bot, I will go back through and restructure most if not ALL of this code.  
I want to make sure this project is clean, right now it's not, just check Editor-V2 types.  
But it's all just testing for now, not official.
I'm going to also change the structure of the entire project, so I can separate everything into different folders, auth, editor, document, what not. Just got to find out how I want to handle that later, once I'm actually happy with it's progress later on.