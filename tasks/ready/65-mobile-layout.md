# 65: Mobile layout: joystick, whip and interact buttons, debug

Status and dependencies: [`TODO.md`](../../TODO.md).

## Ticket

- **Joystick.** An on-screen joystick moves the player.
- **Whip button.** A button that whips on tap. Holding it charges the whirl, as the whip's hold action does on the keyboard.
- **Interact button.** A button for interacting (Jayson, the drum kit, and the other interactables).
- **Both orientations.** The layout works in landscape and in portrait.
- **Orientation debug switch.** A debug switch to flip between horizontal and vertical layout, for testing.
- **Mobile debug button.** A small debug button on mobile that opens the debug switch.
- No fullscreen button.

## Current state

- No touch controls exist yet. Keyboard and mouse input lives in `src/input`.
- The HUD is laid out for a desktop window (`src/ui`, `src/index.css`).
- The debug menu is in `src/ui/DebugMenu.tsx`.

## Missing

- **Whip hold.** Hold to charge, release to fire, as on the keyboard? This depends on the whirl rework in #64, so the ticket cannot start until #64 is done.
- **Interact button.** Which interactions it covers, and whether the tutorial cards need a touch version.
- **Joystick.** Fixed or floating, its size, and its look (placeholder shapes only, per the project rules).
- **Debug switch.** Working assumption: it lives in the debug menu and the mobile debug button opens that menu. Confirm, or name a different place.

## Module

`input` (touch input), `ui` (buttons, joystick overlay, layout, debug switch and button), `engine` (only if orientation needs it).

## Done when

- The joystick moves the player with the same speed and direction rules as the keyboard.
- The whip and interact buttons do what their keys do. The whip hold charges the whirl.
- The layout works in landscape and portrait on a phone screen, and HUD text stays readable in both.
- The debug switch flips the layout between horizontal and vertical, and the small mobile debug button opens it.
- Input mapping for touch is tested in `input`.
