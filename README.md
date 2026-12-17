# YouTube Focus

A Firefox extension for watching and searching without the home feed, sidebar, autocomplete suggestions, related videos and end cards. It clicks the autoplay switch off when enabled. YouTube may remember the switch setting.

In Firefox 142 or later, open about:debugging, choose **This Firefox**, then **Load Temporary Add-on** and select manifest.json. Reload the YouTube tab. Temporary installations end on browser restart. This repository contains unsigned source.

The script runs on www.youtube.com and watches new elements and open shadow roots. It neither sends nor stores browsing data. YouTube layout changes may require selector updates.
