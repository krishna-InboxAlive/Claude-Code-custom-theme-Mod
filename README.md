# Ocean Drizzle — a Claude Code custom theme mod

A theme for the Claude desktop and mobile apps that follows the time of day and turns your weekly usage into rain.

![Ocean Drizzle: rain over the ocean from pale morning mist to deep night, growing heavier](assets/preview.png)

*The backdrop at four times of day and four usage levels, drawn by the theme's own scene code. In the app it is animated and sits behind your chat.*

## Time of day

| Local time | Phase | Background | Main text | Accent |
| --- | --- | --- | --- | --- |
| 06:00–09:00 | Sea mist | `#E8EFF1` | `#263D48` | `#547F90` |
| 09:00–16:00 | Overcast ocean | `#DDE8EC` | `#213744` | `#356F87` |
| 16:00–19:00 | Blue hour | `#253D50` | `#DCE8ED` | `#79B3C6` |
| 19:00–23:00 | Deep ocean | `#101F30` | `#CDDEE8` | `#65A9C2` |
| 23:00–06:00 | Midnight trench | `#09131F` | `#BDCEDB` | `#5595AE` |

## Weekly usage sets the drizzle

As your 7-day usage rises, the accent moves from quiet slate to bright turquoise, and an animated rain backdrop falls harder and faster.

| Weekly usage | Feeling | Day accent | Night accent |
| --- | --- | --- | --- |
| 0–25% | Still water | `#557C8C` | `#7493A8` |
| 26–50% | Light drizzle | `#39758E` | `#69A9C3` |
| 51–75% | Steady rain | `#236D87` | `#4DB9D0` |
| 76–90% | Heavy rain | `#126C7C` | `#36C7D4` |
| 91–100% | Full monsoon | `#006B70` | `#5ADDD2` |

The status line shows the current phase, rain level and weekly percent. Where the app reports no weekly figure, the theme shows a light drizzle with the phase's own accent.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install ocean-drizzle --marketplace krishna-InboxAlive/Claude-Code-custom-theme-Mod
```

Answer `y` to add the marketplace, then press Enter to install at the user scope.

From a shell:

```
claude plugin install ocean-drizzle --marketplace krishna-InboxAlive/Claude-Code-custom-theme-Mod
```

In the desktop app: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `krishna-InboxAlive/Claude-Code-custom-theme-Mod`, then **Add plugin**.

Start a new session to see the theme.

## Notes

- The phases follow your computer's local time and time zone.
- Rain is drawn in the desktop and mobile apps. With reduced motion turned on, the drops stand still.
- Tune the rain (drop count, speed, slant) per usage level in `hooks/rain.js`.

## License

MIT — see [LICENSE](LICENSE).
