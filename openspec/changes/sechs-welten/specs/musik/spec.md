# Spec Delta

## Purpose

Beschreibt die Musik auf der Karte und in den Leveln.

## ADDED Requirements

### Requirement: Playlist je Ort
Jede Welt SHALL mindestens drei eigene Lieder haben, die Karte mindestens zwei. Beim Wechsel des Ortes MUST die Musik mitwechseln.

#### Scenario: Level beginnt
- **WHEN** ein Level betreten wird
- **THEN** beginnt ein Lied seiner Welt

#### Scenario: Lied überspringen
- **WHEN** in der Pause „Nächstes Lied“ gedrückt wird
- **THEN** steht dort der Titel des nächsten Liedes, und es spielt beim Weiterspielen
