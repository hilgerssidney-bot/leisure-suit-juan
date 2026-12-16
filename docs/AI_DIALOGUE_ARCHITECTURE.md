# Optional AI dialogue foundation

## Decision
The first release is fully playable offline. AI dialogue is a later optional enhancement, not a dependency and not part of the current runtime experience.

## What is prepared
- Dialogue logic lives in a separate engine module rather than inside scene scripts.
- Characters use structured profiles for personality, background, motivations, permitted knowledge, speech style and boundaries.
- The request builder can package only relevant game context: current scene, inventory, selected story facts and a short recent conversation history.
- Character memory is represented as compact keyed facts and can be included in save data.
- The response contract is text-first. Any future game action must be a separate, validated request handled by the game engine.

## Hard game-state boundary
An AI provider must never directly edit inventory, score, puzzle flags, scene transitions, object states or save files. It may only return dialogue and, in a later explicitly designed version, propose a whitelisted action. The local game engine validates any proposal against authored puzzle rules.

## Future provider adapter
A future adapter will call a server-side endpoint, not a browser-held API key. The endpoint will enforce timeouts, response-size limits, rate limits and allowed model/provider configuration. The browser will receive only the final validated response.

## Offline behaviour
When AI is disabled, unavailable, slow or returns an invalid response, authored dialogue is used. No essential clue, puzzle solution, quest progression or score award may exist only in AI-generated text.

## Performance and privacy
- AI is invoked only after an explicit player choice to use free-text conversation.
- Send only the minimum context needed for that character and turn.
- Keep a short rolling conversation history and store only useful story facts, not an unlimited transcript.
- Cache suitable non-sensitive responses where practical.
- Provide a visible fallback if the service times out or is unavailable.

## Current status
Foundation only. No provider, API key, server endpoint, AI request or AI-generated NPC dialogue is active.
