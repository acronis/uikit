---
'@acronis-platform/ui-react': patch
---

Keep InputSelect and Select popups within the available horizontal space. Popups match their anchor width by default, so long labels truncate and wrapping option content stays inside the list. Hovering a truncated plain label shows the full text in a tooltip. Consumers can set an explicit popup width through `className`.
