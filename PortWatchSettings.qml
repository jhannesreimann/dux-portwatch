pragma ComponentBehavior: Bound

import QtQuick
import qs.Common
import qs.DCommon.Widgets
import qs.Modules.Plugins

PluginSettings {
    id: root
    pluginId: "portwatchVi"

    property var popoutService: null

    StyledText {
        width: parent.width
        text: "PortWatch VI"
        font.pixelSize: Theme.fontSizeLarge
        font.weight: Font.Bold
        color: Theme.surfaceText
    }

    StyledText {
        width: parent.width
        text: "Tracks GTA VI PC port progress and PortWatch Lab scores from portwatch-vi.xyz."
        font.pixelSize: Theme.fontSizeSmall
        color: Theme.surfaceVariantText
        wrapMode: Text.WordWrap
    }

    StyledRect {
        width: parent.width
        height: displayCol.implicitHeight + Theme.spacingL * 2
        radius: Theme.cornerRadius
        color: Theme.chipSurface

        Column {
            id: displayCol
            anchors.fill: parent
            anchors.margins: Theme.spacingL
            spacing: Theme.spacingM

            StyledText {
                text: "Bar Display"
                font.pixelSize: Theme.fontSizeMedium
                font.weight: Theme.fontWeightMedium
                color: Theme.surfaceText
            }

            SelectionSetting {
                settingKey: "topBarSource"
                label: "Top Bar Score Source"
                description: "Choose whether the DankBar pill follows PortWatch Lab community scores (site default) or the Repos tab, which lists the tracker.json efforts. Their scores are PortWatch's editorial estimates from project READMEs and commits, streams and news reports (many assessed automatically from READMEs), not Lab test results. The site stopped showing this list on 2026-12-06."
                options: [
                    { label: "PortWatch Lab (Community-tested)", value: "lab" },
                    { label: "Repo Tracker (editorial estimates, not Lab tests)", value: "tracker" }
                ]
                defaultValue: "lab"
            }

            SelectionSetting {
                settingKey: "defaultTab"
                label: "Default Popout Tab"
                description: "Which tab opens first when clicking the PortWatch VI pill"
                options: [
                    { label: "PortWatch Lab", value: "lab" },
                    { label: "Repo Tracker", value: "tracker" },
                    { label: "Teams & News", value: "activity" }
                ]
                defaultValue: "lab"
            }

            SelectionSetting {
                settingKey: "barDisplayMode"
                label: "Bar Label Style"
                description: "Choose what appears next to the icon in the top bar"
                options: [
                    { label: "Repo + Percentage (e.g. ZETTROX 64.2%)", value: "nameAndPct" },
                    { label: "Short Tag + Percentage (e.g. VI 64.2%)", value: "compact" },
                    { label: "Percentage Only (e.g. 64.2%)", value: "pctOnly" }
                ]
                defaultValue: "nameAndPct"
            }

            ToggleSetting {
                settingKey: "showBarFps"
                label: "Show FPS in Top Bar"
                description: "Append the active leader's reported FPS in the bar pill when above 0"
                defaultValue: false
            }

            ToggleSetting {
                settingKey: "includePrivateInTop"
                label: "Include Private Builds in Top Bar"
                description: "In Repo Tracker mode, allow unlinked private builds to claim the #1 bar slot if they score highest"
                defaultValue: false
            }
        }
    }

    StyledRect {
        width: parent.width
        height: sourceCol.implicitHeight + Theme.spacingL * 2
        radius: Theme.cornerRadius
        color: Theme.chipSurface

        Column {
            id: sourceCol
            anchors.fill: parent
            anchors.margins: Theme.spacingL
            spacing: Theme.spacingM

            StyledText {
                text: "Data & Sync"
                font.pixelSize: Theme.fontSizeMedium
                font.weight: Theme.fontWeightMedium
                color: Theme.surfaceText
            }

            SliderSetting {
                settingKey: "refreshIntervalMinutes"
                label: "Refresh Interval"
                description: "How often to refresh tracker and PortWatch Lab data from portwatch-vi.xyz (Lab scores update about every 15 minutes)"
                defaultValue: 15
                minimum: 5
                maximum: 180
                unit: " min"
            }
        }
    }
}
