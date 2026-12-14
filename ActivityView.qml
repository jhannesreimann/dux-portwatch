pragma ComponentBehavior: Bound

import QtQuick
import qs.Common
import qs.DCommon.Widgets

Item {
    id: root

    property var activityObj: null
    property string feedFilter: "news"
    property var modsObj: null
    property bool modsLoading: false
    property string modsError: ""
    property string modsErrorText: ""

    signal labBuildSelected(string buildId)
    signal openUrlRequested(string url)
    signal modsRetryRequested

    readonly property bool modsValid: !!modsObj && modsObj.valid === true
    readonly property var modsPick: modsValid && modsObj.pick && typeof modsObj.pick === "object" ? modsObj.pick : null
    readonly property var modsMore: modsValid ? listOf(modsObj.more) : []
    readonly property var modsCategories: modsValid ? listOf(modsObj.categories) : []
    readonly property var pinnedCta: pinnedObj && pinnedObj.cta && typeof pinnedObj.cta === "object" ? pinnedObj.cta : null

    readonly property var teamBars: activityObj ? listOf(activityObj.teamBars) : []
    readonly property var teamBuilds: activityObj ? listOf(activityObj.teamBuilds) : []
    readonly property var exeObj: activityObj && activityObj.exe && typeof activityObj.exe === "object" ? activityObj.exe : null
    readonly property var newsItems: activityObj ? listOf(activityObj.news) : []
    readonly property var changeItems: activityObj ? listOf(activityObj.changes) : []
    readonly property bool hasFeed: newsItems.length + changeItems.length > 0
    readonly property bool trackerValid: !!activityObj && activityObj.valid !== false
    readonly property var pinnedObj: activityObj && activityObj.pinned && typeof activityObj.pinned === "object" ? activityObj.pinned : null

    implicitHeight: activityFlick.height

    function textOf(v) {
        return v === undefined || v === null ? "" : String(v);
    }

    function numberOf(v) {
        const n = Number(v);
        return isFinite(n) ? n : 0;
    }

    function listOf(v) {
        return v && typeof v === "object" && typeof v.length === "number" ? v : [];
    }

    function isSafeUrl(url) {
        return /^https:\/\//.test(textOf(url));
    }

    function requestUrl(url) {
        const u = textOf(url);
        if (isSafeUrl(u))
            root.openUrlRequested(u);
    }

    function rtTextOf(item) {
        if (!item)
            return "";
        if (textOf(item.rtLabel).length > 0)
            return textOf(item.rtLabel);
        if (item.rt === "on")
            return "RT on";
        if (item.rt === "off")
            return "RT off";
        return "";
    }

    function teamBuildScoreText(item) {
        if (!item || item.qualified !== true || item.hasScore !== true)
            return "";
        return textOf(item.scoreText);
    }

    function teamBuildLine(item) {
        if (!item)
            return "";
        if (item.qualified !== true)
            return textOf(item.statusShort).length > 0 ? textOf(item.statusShort) : (numberOf(item.testers) + " testers");
        const bits = [numberOf(item.testers) + " testers"];
        const fps = textOf(item.fpsText);
        if (fps.length > 0 && fps !== "—")
            bits.push(fps);
        bits.push("ranked");
        return bits.join(" · ");
    }

    function weightText(part) {
        if (!part || part.weightPct === undefined || part.weightPct === null)
            return "";
        return Math.round(numberOf(part.weightPct)) + "% weight";
    }

    component CardTitle: Row {
        id: cardTitle
        property string iconName: ""
        property string title: ""
        property string trailing: ""
        property color accentColor: Theme.primary

        spacing: Theme.spacingXS

        DIcon {
            id: cardTitleIcon
            name: cardTitle.iconName
            size: Theme.iconSizeMedium
            color: cardTitle.accentColor
            anchors.verticalCenter: parent.verticalCenter
        }

        StyledText {
            width: cardTitle.width - cardTitleIcon.width - cardTrailing.width - Theme.spacingXS * 2
            text: cardTitle.title
            font.pixelSize: Theme.fontSizeMedium
            font.weight: Theme.fontWeightBold
            color: Theme.onSurface
            elide: Text.ElideRight
            anchors.verticalCenter: parent.verticalCenter
        }

        NumericText {
            id: cardTrailing
            text: cardTitle.trailing
            font.pixelSize: Theme.fontSizeLarge
            font.weight: Theme.fontWeightBold
            color: cardTitle.accentColor
            anchors.verticalCenter: parent.verticalCenter
        }
    }

    component CautionNote: StyledRect {
        id: caution
        property string title: ""
        property string body: ""

        visible: body.length > 0
        height: cautionCol.implicitHeight + Theme.spacingS * 2
        radius: Theme.cornerRadiusS
        color: Theme.withAlpha(Theme.warning, 0.12)
        border.width: Theme.outlineWidth
        border.color: Theme.withAlpha(Theme.warning, 0.45)

        Column {
            id: cautionCol
            anchors.left: parent.left
            anchors.right: parent.right
            anchors.top: parent.top
            anchors.margins: Theme.spacingS
            spacing: Theme.spacingXXS

            Row {
                width: parent.width
                spacing: Theme.spacingXS

                DIcon {
                    id: cautionIcon
                    name: "warning"
                    size: Theme.iconSizeSmall
                    color: Theme.warning
                    anchors.verticalCenter: parent.verticalCenter
                }

                StyledText {
                    width: parent.width - cautionIcon.width - Theme.spacingXS
                    text: caution.title
                    font.pixelSize: Theme.fontSizeSmall
                    font.weight: Theme.fontWeightBold
                    color: Theme.warning
                    elide: Text.ElideRight
                    anchors.verticalCenter: parent.verticalCenter
                }
            }

            StyledText {
                width: parent.width
                text: caution.body
                font.pixelSize: Theme.fontSizeSmall
                color: Theme.onSurface
                wrapMode: Text.WordWrap
            }
        }
    }

    component TeamBarCard: StyledRect {
        id: teamCard
        required property var modelData

        readonly property var bar: modelData || {}

        width: activityCol.width
        height: teamCol.implicitHeight + Theme.spacingM * 2
        radius: Theme.cornerRadiusM
        color: Theme.cardSurface
        border.width: Theme.outlineWidth
        border.color: Theme.withAlpha(Theme.tertiary, 0.35)

        Column {
            id: teamCol
            anchors.left: parent.left
            anchors.right: parent.right
            anchors.top: parent.top
            anchors.margins: Theme.spacingM
            spacing: Theme.spacingS

            CardTitle {
                width: parent.width
                iconName: "groups"
                title: root.textOf(teamCard.bar.name)
                trailing: root.textOf(teamCard.bar.scoreText)
                accentColor: Theme.tertiary
            }

            StyledText {
                visible: text.length > 0
                width: parent.width
                text: root.textOf(teamCard.bar.summary)
                font.pixelSize: Theme.fontSizeSmall
                color: Theme.onSurfaceVariant
                wrapMode: Text.WordWrap
            }

            ProgressBarTrack {
                width: parent.width
                barHeight: Theme.spacingXS + Theme.spacingXXS
                fraction: root.numberOf(teamCard.bar.score) / 100
                fillColor: Theme.tertiary
            }

            StyledText {
                width: parent.width
                text: "Team-defined goal scale, separate from the PortWatch ladder"
                    + (root.textOf(teamCard.bar.updatedAt).length > 0 ? (" · updated " + teamCard.bar.updatedAt) : "")
                font.pixelSize: Theme.fontSizeSmall
                color: Theme.onSurfaceVariant
                wrapMode: Text.WordWrap
            }

            Repeater {
                model: root.listOf(teamCard.bar.parts)

                delegate: Column {
                    id: partCol
                    required property var modelData
                    width: teamCol.width
                    spacing: Theme.spacingXXS

                    Row {
                        width: parent.width
                        spacing: Theme.spacingXS

                        StyledText {
                            width: parent.width * 0.45
                            text: root.textOf(partCol.modelData.label)
                            font.pixelSize: Theme.fontSizeSmall
                            color: Theme.onSurface
                            elide: Text.ElideRight
                        }

                        StyledText {
                            width: parent.width * 0.55 - Theme.spacingXS
                            text: {
                                const shown = root.textOf(partCol.modelData.shownValue);
                                const w = root.weightText(partCol.modelData);
                                return shown.length > 0 && w.length > 0 ? (shown + " · " + w) : (shown + w);
                            }
                            font.pixelSize: Theme.fontSizeSmall
                            color: Theme.onSurfaceVariant
                            horizontalAlignment: Text.AlignRight
                            elide: Text.ElideRight
                        }
                    }

                    ProgressBarTrack {
                        width: parent.width
                        barHeight: Theme.spacingXS
                        fraction: root.numberOf(partCol.modelData.fraction)
                        fillColor: Theme.tertiary
                    }

                    StyledText {
                        visible: text.length > 0
                        width: parent.width
                        text: root.textOf(partCol.modelData.note)
                        font.pixelSize: Theme.fontSizeSmall
                        color: Theme.onSurfaceVariant
                        wrapMode: Text.WordWrap
                    }
                }
            }

            StyledText {
                visible: root.listOf(teamCard.bar.goals).length > 0
                width: parent.width
                text: "Goals"
                font.pixelSize: Theme.fontSizeSmall
                font.weight: Theme.fontWeightBold
                color: Theme.onSurfaceVariant
                elide: Text.ElideRight
            }

            Repeater {
                model: root.listOf(teamCard.bar.goals)

                delegate: Row {
                    id: goalRow
                    required property var modelData
                    width: teamCol.width
                    spacing: Theme.spacingS

                    Rectangle {
                        id: goalDot
                        width: Theme.spacingXS + Theme.spacingXXS
                        height: width
                        radius: width / 2
                        color: Theme.tertiary
                        y: Theme.spacingXS + Theme.spacingXXS
                    }

                    StyledText {
                        width: teamCol.width - goalDot.width - Theme.spacingS
                        text: root.textOf(goalRow.modelData)
                        font.pixelSize: Theme.fontSizeSmall
                        color: Theme.onSurface
                        wrapMode: Text.WordWrap
                    }
                }
            }

            StyledText {
                visible: root.textOf(teamCard.bar.later).length > 0
                width: parent.width
                text: "Later: " + root.textOf(teamCard.bar.later)
                font.pixelSize: Theme.fontSizeSmall
                color: Theme.onSurfaceVariant
                wrapMode: Text.WordWrap
            }

            CautionNote {
                width: parent.width
                title: "Access"
                body: root.textOf(teamCard.bar.access)
            }
        }
    }

    component TeamBuildRow: StyledRect {
        id: tbCard
        required property var modelData

        readonly property var item: modelData || {}
        readonly property string scorePart: root.teamBuildScoreText(item)

        width: teamBuildsCol.width
        height: tbCol.implicitHeight + Theme.spacingS * 2
        radius: Theme.cornerRadiusM
        color: Theme.chipSurface
        border.width: Theme.outlineWidth
        border.color: Theme.outlineVariant

        StateLayer {
            anchors.fill: parent
            onClicked: root.labBuildSelected(root.textOf(tbCard.item.id))
        }

        Column {
            id: tbCol
            anchors.left: parent.left
            anchors.right: parent.right
            anchors.top: parent.top
            anchors.leftMargin: Theme.spacingM
            anchors.rightMargin: Theme.spacingS
            anchors.topMargin: Theme.spacingS
            spacing: Theme.spacingXXS

            Row {
                width: parent.width
                spacing: Theme.spacingXS

                StyledText {
                    width: parent.width - tbRt.width - tbScore.width - tbChevron.width - Theme.spacingXS * 3
                    text: root.textOf(tbCard.item.name)
                    font.pixelSize: Theme.fontSizeMedium
                    font.weight: Theme.fontWeightMedium
                    color: Theme.onSurface
                    elide: Text.ElideRight
                    anchors.verticalCenter: parent.verticalCenter
                }

                Rectangle {
                    id: tbRt
                    readonly property string label: root.rtTextOf(tbCard.item)
                    visible: label.length > 0
                    width: visible ? tbRtLbl.implicitWidth + Theme.spacingS * 2 : 0
                    height: tbRtLbl.implicitHeight + Theme.spacingXXS * 2
                    radius: Theme.cornerRadiusS
                    color: tbRt.label === "RT on" ? Theme.withAlpha(Theme.tertiary, 0.16) : Theme.chipSurfaceNested
                    anchors.verticalCenter: parent.verticalCenter

                    StyledText {
                        id: tbRtLbl
                        anchors.centerIn: parent
                        text: tbRt.label
                        font.pixelSize: Theme.fontSizeSmall
                        font.weight: Theme.fontWeightMedium
                        color: tbRt.label === "RT on" ? Theme.tertiary : Theme.onSurfaceVariant
                    }
                }

                NumericText {
                    id: tbScore
                    text: tbCard.scorePart
                    font.pixelSize: Theme.fontSizeMedium
                    font.weight: Theme.fontWeightBold
                    color: Theme.primary
                    anchors.verticalCenter: parent.verticalCenter
                }

                DIcon {
                    id: tbChevron
                    name: "chevron_right"
                    size: Theme.iconSizeSmall
                    color: Theme.onSurfaceVariant
                    anchors.verticalCenter: parent.verticalCenter
                }
            }

            StyledText {
                width: parent.width
                text: root.teamBuildLine(tbCard.item)
                font.pixelSize: Theme.fontSizeSmall
                color: Theme.onSurfaceVariant
                elide: Text.ElideRight
            }

            StyledText {
                visible: text.length > 0
                width: parent.width
                text: root.textOf(tbCard.item.source)
                font.pixelSize: Theme.fontSizeSmall
                color: Theme.warning
                wrapMode: Text.WordWrap
            }
        }
    }

    component ModRow: StyledRect {
        id: modRow
        required property var modelData
        property bool isPick: false
        readonly property var mod: modelData

        width: parent ? parent.width : 0
        height: modRowCol.implicitHeight + Theme.spacingS * 2
        radius: Theme.cornerRadiusS
        color: modRow.isPick ? Theme.withAlpha(Theme.primaryContainer, 0.38) : Theme.chipSurface
        border.width: Theme.outlineWidth
        border.color: modRow.isPick ? Theme.withAlpha(Theme.primary, 0.35) : Theme.outlineVariant
        opacity: modRow.mod && modRow.mod.stale ? 0.72 : 1.0

        StateLayer {
            anchors.fill: parent
            tooltipText: "Open " + root.textOf(modRow.mod ? modRow.mod.name : "") + " on portwatch-vi.xyz"
            onClicked: root.requestUrl(modRow.mod ? modRow.mod.url : "")
        }

        Column {
            id: modRowCol
            anchors.left: parent.left
            anchors.right: parent.right
            anchors.top: parent.top
            anchors.margins: Theme.spacingS
            spacing: Theme.spacingXXS

            Row {
                width: parent.width
                spacing: Theme.spacingXS

                DIcon {
                    id: modIcon
                    name: modRow.mod ? root.textOf(modRow.mod.icon) : "apps"
                    size: Theme.iconSizeSmall
                    color: Theme.primary
                    anchors.verticalCenter: parent.verticalCenter
                }

                StyledText {
                    width: parent.width - modIcon.width - modChevron.width - Theme.spacingXS * 2
                    text: modRow.mod ? root.textOf(modRow.mod.name) : ""
                    font.pixelSize: Theme.fontSizeSmall
                    font.weight: Theme.fontWeightBold
                    color: Theme.onSurface
                    elide: Text.ElideRight
                    anchors.verticalCenter: parent.verticalCenter
                }

                DIcon {
                    id: modChevron
                    name: "open_in_new"
                    size: Theme.iconSizeSmall
                    color: Theme.onSurfaceVariant
                    anchors.verticalCenter: parent.verticalCenter
                }
            }

            StyledText {
                width: parent.width
                text: modRow.mod ? root.textOf(modRow.mod.metaText) : ""
                font.pixelSize: Theme.fontSizeSmall
                color: Theme.onSurfaceVariant
                elide: Text.ElideRight
            }

            StyledText {
                visible: text.length > 0
                width: parent.width
                text: modRow.mod ? root.textOf(modRow.mod.blurb) : ""
                font.pixelSize: Theme.fontSizeSmall
                color: Theme.onSurface
                wrapMode: Text.WordWrap
                maximumLineCount: 2
                elide: Text.ElideRight
            }
        }
    }

    component ModCatChip: StyledRect {
        id: modCatChip
        required property var modelData

        width: modCatRow.implicitWidth + Theme.spacingS * 2
        height: Math.max(Theme.buttonHeightXS, modCatRow.implicitHeight + Theme.spacingXXS * 2)
        radius: Theme.fullRadius(width, height)
        color: Theme.chipSurfaceNested

        StateLayer {
            anchors.fill: parent
            tooltipText: "Open " + root.textOf(modCatChip.modelData.label) + " mods on portwatch-vi.xyz"
            onClicked: root.requestUrl(modCatChip.modelData.url)
        }

        Row {
            id: modCatRow
            anchors.centerIn: parent
            spacing: Theme.spacingXXS

            DIcon {
                name: root.textOf(modCatChip.modelData.icon)
                size: Theme.iconSizeSmall
                color: Theme.onSurfaceVariant
                anchors.verticalCenter: parent.verticalCenter
            }

            StyledText {
                text: root.textOf(modCatChip.modelData.label) + " " + root.numberOf(modCatChip.modelData.count)
                font.pixelSize: Theme.fontSizeSmall
                color: Theme.onSurfaceVariant
                anchors.verticalCenter: parent.verticalCenter
            }
        }
    }

    component FeedChip: StyledRect {
        id: feedChip
        required property var modelData
        readonly property bool selected: root.feedFilter === modelData.key

        width: (feedRow.width - feedRow.spacing) / 2
        height: Theme.buttonHeightXS
        radius: Theme.fullRadius(width, height)
        color: feedChip.selected ? Theme.selectedContainer : Theme.chipSurface
        border.width: Theme.outlineWidth
        border.color: feedChip.selected ? Theme.withAlpha(Theme.primary, 0.45) : Theme.outlineVariant

        StateLayer {
            anchors.fill: parent
            onClicked: root.feedFilter = feedChip.modelData.key
        }

        StyledText {
            anchors.centerIn: parent
            width: Math.min(implicitWidth, parent.width - Theme.spacingS * 2)
            text: feedChip.modelData.label
            font.pixelSize: Theme.fontSizeSmall
            font.weight: feedChip.selected ? Theme.fontWeightMedium : Font.Normal
            color: feedChip.selected ? Theme.onSelectedContainer : Theme.onSurfaceVariant
            horizontalAlignment: Text.AlignHCenter
            elide: Text.ElideRight
        }
    }

    component NewsCard: StyledRect {
        id: newsCard
        required property var modelData

        readonly property var news: modelData || {}
        readonly property bool linkable: root.isSafeUrl(news.openUrl)
        readonly property string whenText: root.textOf(news.whenText).length > 0 ? root.textOf(news.whenText) : root.textOf(news.date)

        width: activityCol.width
        height: newsCol.implicitHeight + Theme.spacingS * 2
        radius: Theme.cornerRadiusM
        color: Theme.chipSurface
        border.width: Theme.outlineWidth
        border.color: Theme.outlineVariant

        StateLayer {
            anchors.fill: parent
            disabled: !newsCard.linkable
            onClicked: root.requestUrl(newsCard.news.openUrl)
        }

        Column {
            id: newsCol
            anchors.left: parent.left
            anchors.right: parent.right
            anchors.top: parent.top
            anchors.leftMargin: Theme.spacingM
            anchors.rightMargin: Theme.spacingS
            anchors.topMargin: Theme.spacingS
            spacing: Theme.spacingXXS

            Row {
                width: parent.width
                spacing: Theme.spacingXS

                Rectangle {
                    id: catChip
                    visible: root.textOf(newsCard.news.category).length > 0
                    width: visible ? Math.min(catLbl.implicitWidth + Theme.spacingS * 2, parent.width / 2) : 0
                    height: catLbl.implicitHeight + Theme.spacingXXS * 2
                    radius: Theme.cornerRadiusS
                    color: Theme.withAlpha(Theme.primary, 0.14)
                    anchors.verticalCenter: parent.verticalCenter

                    StyledText {
                        id: catLbl
                        anchors.centerIn: parent
                        width: Math.min(implicitWidth, catChip.width - Theme.spacingS * 2)
                        text: root.textOf(newsCard.news.category)
                        font.pixelSize: Theme.fontSizeSmall
                        font.weight: Theme.fontWeightMedium
                        color: Theme.primary
                        elide: Text.ElideRight
                    }
                }

                StyledText {
                    width: parent.width - (catChip.visible ? catChip.width + Theme.spacingXS : 0) - newsIcon.width - Theme.spacingXS
                    text: newsCard.whenText
                    font.pixelSize: Theme.fontSizeSmall
                    color: Theme.onSurfaceVariant
                    elide: Text.ElideRight
                    anchors.verticalCenter: parent.verticalCenter
                }

                DIcon {
                    id: newsIcon
                    name: "open_in_new"
                    size: Theme.iconSizeSmall
                    color: Theme.onSurfaceVariant
                    opacity: newsCard.linkable ? 1 : 0
                    anchors.verticalCenter: parent.verticalCenter
                }
            }

            StyledText {
                width: parent.width
                text: root.textOf(newsCard.news.title)
                font.pixelSize: Theme.fontSizeSmall
                font.weight: Theme.fontWeightMedium
                color: Theme.onSurface
                wrapMode: Text.WordWrap
                maximumLineCount: 2
                elide: Text.ElideRight
            }
        }
    }

    component ChangeRow: Row {
        id: changeRow
        required property var modelData

        width: changesCol.width
        spacing: Theme.spacingS

        Rectangle {
            id: changeDot
            width: Theme.spacingXS + Theme.spacingXXS
            height: width
            radius: width / 2
            color: Theme.secondary
            y: Theme.spacingXS + Theme.spacingXXS
        }

        Column {
            width: changeRow.width - changeDot.width - Theme.spacingS

            StyledText {
                visible: text.length > 0
                width: parent.width
                text: root.textOf(changeRow.modelData ? changeRow.modelData.date : "")
                font.pixelSize: Theme.fontSizeSmall
                font.weight: Theme.fontWeightBold
                color: Theme.onSurfaceVariant
                elide: Text.ElideRight
            }

            StyledText {
                width: parent.width
                text: root.textOf(changeRow.modelData ? changeRow.modelData.text : "")
                font.pixelSize: Theme.fontSizeSmall
                color: Theme.onSurface
                wrapMode: Text.WordWrap
            }
        }
    }

    DFlickable {
        id: activityFlick
        width: parent.width
        height: Math.min(Theme.listItemTwoLineHeight * 6 + Theme.buttonHeightXS, activityCol.implicitHeight)
        contentWidth: width
        contentHeight: activityCol.implicitHeight
        clip: true

        Column {
            id: activityCol
            width: activityFlick.width
            spacing: Theme.spacingS

            StyledRect {
                visible: root.pinnedObj !== null
                width: parent.width
                height: pinnedCol.implicitHeight + Theme.spacingM * 2
                radius: Theme.cornerRadiusM
                color: Theme.cardSurface
                border.width: Theme.outlineWidth
                border.color: Theme.withAlpha(Theme.primary, 0.35)

                Column {
                    id: pinnedCol
                    anchors.left: parent.left
                    anchors.right: parent.right
                    anchors.top: parent.top
                    anchors.margins: Theme.spacingM
                    spacing: Theme.spacingS

                    Row {
                        width: parent.width
                        spacing: Theme.spacingS

                        StyledRect {
                            id: pinnedAvatar
                            width: Theme.iconSizeLarge
                            height: width
                            radius: Theme.fullRadius(width, height)
                            color: Theme.primaryContainer
                            anchors.verticalCenter: parent.verticalCenter

                            StyledText {
                                anchors.centerIn: parent
                                text: root.pinnedObj ? root.textOf(root.pinnedObj.initial) : ""
                                font.pixelSize: Theme.fontSizeMedium
                                font.weight: Theme.fontWeightBold
                                color: Theme.onPrimaryContainer
                                horizontalAlignment: Text.AlignHCenter
                            }
                        }

                        Column {
                            width: parent.width - pinnedAvatar.width - Theme.spacingS
                            anchors.verticalCenter: parent.verticalCenter

                            StyledText {
                                width: parent.width
                                text: root.pinnedObj ? root.textOf(root.pinnedObj.name) : ""
                                font.pixelSize: Theme.fontSizeMedium
                                font.weight: Theme.fontWeightBold
                                color: Theme.onSurface
                                wrapMode: Text.NoWrap
                                elide: Text.ElideRight
                            }

                            Row {
                                width: parent.width
                                spacing: Theme.spacingXS

                                DIcon {
                                    id: pinnedIcon
                                    name: "push_pin"
                                    size: Theme.iconSizeSmall
                                    color: Theme.primary
                                    anchors.verticalCenter: parent.verticalCenter
                                }

                                StyledText {
                                    width: parent.width - pinnedIcon.width - Theme.spacingXS
                                    text: {
                                        const ago = root.pinnedObj ? root.textOf(root.pinnedObj.updatedAgo) : "";
                                        return ago.length > 0 ? ("Pinned · " + ago) : "Pinned";
                                    }
                                    font.pixelSize: Theme.fontSizeSmall
                                    color: Theme.onSurfaceVariant
                                    wrapMode: Text.NoWrap
                                    elide: Text.ElideRight
                                    anchors.verticalCenter: parent.verticalCenter
                                }
                            }
                        }
                    }

                    StyledText {
                        id: pinnedMessage
                        visible: text.length > 0
                        width: parent.width
                        text: root.pinnedObj ? root.textOf(root.pinnedObj.richText) : ""
                        textFormat: Text.StyledText
                        font.pixelSize: Theme.fontSizeSmall
                        color: Theme.onSurface
                        linkColor: Theme.primary
                        wrapMode: Text.Wrap
                        elide: Text.ElideNone
                        onLinkActivated: link => root.requestUrl(link)

                        HoverHandler {
                            cursorShape: pinnedMessage.hoveredLink.length > 0 ? Qt.PointingHandCursor : Qt.ArrowCursor
                        }
                    }

                    StyledRect {
                        id: pinnedCtaBox
                        visible: root.pinnedCta !== null
                        width: parent.width
                        height: pinnedCtaCol.implicitHeight + Theme.spacingS * 2
                        radius: Theme.cornerRadiusS
                        color: Theme.withAlpha(Theme.primaryContainer, 0.38)
                        border.width: Theme.outlineWidth
                        border.color: Theme.withAlpha(Theme.primary, 0.35)

                        Column {
                            id: pinnedCtaCol
                            anchors.left: parent.left
                            anchors.right: parent.right
                            anchors.top: parent.top
                            anchors.margins: Theme.spacingS
                            spacing: Theme.spacingXS

                            StyledText {
                                visible: text.length > 0
                                width: parent.width
                                text: root.pinnedCta ? root.textOf(root.pinnedCta.title) : ""
                                font.pixelSize: Theme.fontSizeSmall
                                font.weight: Theme.fontWeightBold
                                color: Theme.onSurface
                                elide: Text.ElideRight
                            }

                            StyledText {
                                id: pinnedCtaText
                                visible: text.length > 0
                                width: parent.width
                                text: root.pinnedCta ? root.textOf(root.pinnedCta.richText) : ""
                                textFormat: Text.StyledText
                                font.pixelSize: Theme.fontSizeSmall
                                color: Theme.onSurface
                                linkColor: Theme.primary
                                wrapMode: Text.Wrap
                                elide: Text.ElideNone
                                onLinkActivated: link => root.requestUrl(link)

                                HoverHandler {
                                    cursorShape: pinnedCtaText.hoveredLink.length > 0 ? Qt.PointingHandCursor : Qt.ArrowCursor
                                }
                            }

                            DButton {
                                visible: !!root.pinnedCta && root.pinnedCta.hasButton === true && root.isSafeUrl(root.pinnedCta.url)
                                text: root.pinnedCta ? root.textOf(root.pinnedCta.label) : ""
                                iconName: "open_in_new"
                                variant: "tonal"
                                buttonHeight: Theme.buttonHeightXS
                                onClicked: root.requestUrl(root.pinnedCta ? root.pinnedCta.url : "")
                            }
                        }
                    }
                }
            }

            StyledRect {
                visible: !root.trackerValid
                width: parent.width
                height: Theme.menuItemHeight * 2
                radius: Theme.cornerRadiusM
                color: Theme.cardSurface

                StyledText {
                    anchors.centerIn: parent
                    width: parent.width - Theme.spacingM * 2
                    text: "No activity data yet."
                    font.pixelSize: Theme.fontSizeSmall
                    color: Theme.onSurfaceVariant
                    horizontalAlignment: Text.AlignHCenter
                    elide: Text.ElideRight
                }
            }

            Repeater {
                model: root.teamBars

                delegate: TeamBarCard {}
            }

            StyledRect {
                visible: root.teamBuilds.length > 0
                width: parent.width
                height: teamBuildsCol.implicitHeight + Theme.spacingM * 2
                radius: Theme.cornerRadiusM
                color: Theme.cardSurface
                border.width: Theme.outlineWidth
                border.color: Theme.outlineVariant

                Column {
                    id: teamBuildsCol
                    anchors.left: parent.left
                    anchors.right: parent.right
                    anchors.top: parent.top
                    anchors.margins: Theme.spacingM
                    spacing: Theme.spacingS

                    CardTitle {
                        width: parent.width
                        iconName: "lock"
                        title: "No-Repo Team Builds"
                        accentColor: Theme.secondary
                    }

                    StyledText {
                        width: parent.width
                        text: "These builds have no public repository and are scored by PortWatch Lab testers."
                        font.pixelSize: Theme.fontSizeSmall
                        color: Theme.onSurfaceVariant
                        wrapMode: Text.WordWrap
                    }

                    Repeater {
                        model: root.teamBuilds

                        delegate: TeamBuildRow {}
                    }
                }
            }

            StyledRect {
                visible: root.trackerValid && root.teamBars.length === 0 && root.teamBuilds.length === 0
                width: parent.width
                height: noTeamLbl.implicitHeight + Theme.spacingS * 2
                radius: Theme.cornerRadiusM
                color: Theme.cardSurface

                StyledText {
                    id: noTeamLbl
                    anchors.left: parent.left
                    anchors.right: parent.right
                    anchors.verticalCenter: parent.verticalCenter
                    anchors.margins: Theme.spacingM
                    text: "No no-repo team builds in testing right now."
                    font.pixelSize: Theme.fontSizeSmall
                    color: Theme.onSurfaceVariant
                    wrapMode: Text.WordWrap
                }
            }

            StyledRect {
                id: modsCard
                width: parent.width
                height: modsCol.implicitHeight + Theme.spacingM * 2
                radius: Theme.cornerRadiusM
                color: Theme.cardSurface
                border.width: Theme.outlineWidth
                border.color: Theme.outlineVariant

                Column {
                    id: modsCol
                    anchors.left: parent.left
                    anchors.right: parent.right
                    anchors.top: parent.top
                    anchors.margins: Theme.spacingM
                    spacing: Theme.spacingS

                    CardTitle {
                        width: parent.width
                        iconName: "extension"
                        title: "Mods"
                        accentColor: Theme.primary
                    }

                    StyledText {
                        width: parent.width
                        text: {
                            const bits = ["PortWatch's mod catalogue, nominated by Lab testers"];
                            if (root.modsValid && root.numberOf(root.modsObj.shown) > 0)
                                bits.push(root.numberOf(root.modsObj.shown) + " listed");
                            if (root.modsValid && root.textOf(root.modsObj.updatedAgo).length > 0)
                                bits.push("updated " + root.modsObj.updatedAgo);
                            return bits.join(" · ");
                        }
                        font.pixelSize: Theme.fontSizeSmall
                        color: Theme.onSurfaceVariant
                        wrapMode: Text.WordWrap
                    }

                    Row {
                        visible: !root.modsValid && root.modsLoading
                        spacing: Theme.spacingS

                        DSpinner {
                            size: Theme.iconSizeSmall
                            color: Theme.primary
                            running: parent.visible
                            anchors.verticalCenter: parent.verticalCenter
                        }

                        StyledText {
                            text: "Loading mods from portwatch-vi.xyz…"
                            font.pixelSize: Theme.fontSizeSmall
                            color: Theme.onSurfaceVariant
                            anchors.verticalCenter: parent.verticalCenter
                        }
                    }

                    Row {
                        visible: !root.modsLoading && root.modsError.length > 0
                        width: parent.width
                        spacing: Theme.spacingS

                        DIcon {
                            id: modsErrIcon
                            name: "cloud_off"
                            size: Theme.iconSizeSmall
                            color: root.modsValid ? Theme.onSurfaceVariant : Theme.error
                            anchors.verticalCenter: parent.verticalCenter
                        }

                        StyledText {
                            width: parent.width - modsErrIcon.width - modsRetryBtn.width - Theme.spacingS * 2
                            text: root.modsErrorText.length > 0
                                ? root.modsErrorText
                                : ((root.modsValid ? "Showing saved mods. " : "Could not load mods. ") + root.modsError)
                            font.pixelSize: Theme.fontSizeSmall
                            color: root.modsValid ? Theme.onSurfaceVariant : Theme.error
                            wrapMode: Text.WordWrap
                            anchors.verticalCenter: parent.verticalCenter
                        }

                        DButton {
                            id: modsRetryBtn
                            text: "Retry"
                            iconName: "refresh"
                            variant: "outlined"
                            buttonHeight: Theme.buttonHeightXS
                            anchors.verticalCenter: parent.verticalCenter
                            onClicked: root.modsRetryRequested()
                        }
                    }

                    StyledText {
                        visible: !root.modsValid && !root.modsLoading && root.modsError.length === 0
                        width: parent.width
                        text: "Mods load when this tab is open."
                        font.pixelSize: Theme.fontSizeSmall
                        color: Theme.onSurfaceVariant
                        wrapMode: Text.WordWrap
                    }

                    StyledText {
                        visible: root.modsValid && root.modsPick === null && root.modsMore.length === 0
                        width: parent.width
                        text: "No mods listed right now."
                        font.pixelSize: Theme.fontSizeSmall
                        color: Theme.onSurfaceVariant
                        wrapMode: Text.WordWrap
                    }

                    Row {
                        visible: root.modsPick !== null
                        spacing: Theme.spacingXS

                        DIcon {
                            name: "trending_up"
                            size: Theme.iconSizeSmall
                            color: Theme.primary
                            anchors.verticalCenter: parent.verticalCenter
                        }

                        StyledText {
                            text: "Pick of the day"
                            font.pixelSize: Theme.fontSizeSmall
                            font.weight: Theme.fontWeightBold
                            color: Theme.primary
                            anchors.verticalCenter: parent.verticalCenter
                        }
                    }

                    Repeater {
                        model: root.modsPick !== null ? [root.modsPick] : []

                        delegate: ModRow {
                            isPick: true
                        }
                    }

                    StyledText {
                        visible: root.modsMore.length > 0
                        text: "Trending"
                        font.pixelSize: Theme.fontSizeSmall
                        font.weight: Theme.fontWeightBold
                        color: Theme.onSurfaceVariant
                    }

                    Repeater {
                        model: root.modsMore

                        delegate: ModRow {}
                    }

                    Flow {
                        visible: root.modsCategories.length > 0
                        width: parent.width
                        spacing: Theme.spacingXS

                        Repeater {
                            model: root.modsCategories

                            delegate: ModCatChip {}
                        }
                    }
                }
            }

            StyledRect {
                visible: root.exeObj !== null
                width: parent.width
                height: exeCol.implicitHeight + Theme.spacingM * 2
                radius: Theme.cornerRadiusM
                color: Theme.cardSurface
                border.width: Theme.outlineWidth
                border.color: Theme.outlineVariant

                Column {
                    id: exeCol
                    anchors.left: parent.left
                    anchors.right: parent.right
                    anchors.top: parent.top
                    anchors.margins: Theme.spacingM
                    spacing: Theme.spacingXS

                    Row {
                        width: parent.width
                        spacing: Theme.spacingS

                        DIcon {
                            id: exeIcon
                            name: "memory"
                            size: Theme.iconSizeMedium
                            color: Theme.primary
                            anchors.verticalCenter: parent.verticalCenter
                        }

                        Column {
                            width: parent.width - exeIcon.width - exeSourceBtn.width - Theme.spacingS * 2
                            anchors.verticalCenter: parent.verticalCenter

                            StyledText {
                                width: parent.width
                                text: "Leaked Xbox executable"
                                font.pixelSize: Theme.fontSizeMedium
                                font.weight: Theme.fontWeightBold
                                color: Theme.onSurface
                                elide: Text.ElideRight
                            }

                            StyledText {
                                width: parent.width
                                text: {
                                    if (!root.exeObj)
                                        return "";
                                    const bits = [];
                                    const status = root.textOf(root.exeObj.statusLabel).length > 0
                                        ? root.textOf(root.exeObj.statusLabel)
                                        : root.textOf(root.exeObj.status);
                                    if (status.length > 0)
                                        bits.push(status);
                                    if (root.textOf(root.exeObj.releasedAgo).length > 0)
                                        bits.push(root.exeObj.releasedAgo);
                                    if (root.textOf(root.exeObj.by).length > 0)
                                        bits.push("by " + root.exeObj.by);
                                    return bits.join(" · ");
                                }
                                font.pixelSize: Theme.fontSizeSmall
                                color: Theme.onSurfaceVariant
                                elide: Text.ElideRight
                            }
                        }

                        DButton {
                            id: exeSourceBtn
                            visible: !!root.exeObj && root.isSafeUrl(root.exeObj.sourceUrl)
                            text: "Source"
                            iconName: "open_in_new"
                            variant: "tonal"
                            buttonHeight: Theme.buttonHeightXS
                            anchors.verticalCenter: parent.verticalCenter
                            onClicked: root.requestUrl(root.exeObj.sourceUrl)
                        }
                    }

                    StyledText {
                        visible: !!root.exeObj && !root.isSafeUrl(root.exeObj.sourceUrl) && root.textOf(root.exeObj.sourceHost).length > 0
                        width: parent.width
                        text: root.exeObj ? ("Source: " + root.textOf(root.exeObj.sourceHost)) : ""
                        font.pixelSize: Theme.fontSizeSmall
                        color: Theme.onSurfaceVariant
                        elide: Text.ElideRight
                    }

                    StyledText {
                        visible: text.length > 0
                        width: parent.width
                        text: root.exeObj ? root.textOf(root.exeObj.note) : ""
                        font.pixelSize: Theme.fontSizeSmall
                        color: Theme.onSurfaceVariant
                        wrapMode: Text.WordWrap
                    }
                }
            }

            Row {
                id: feedRow
                visible: root.hasFeed
                width: parent.width
                spacing: Theme.spacingXS

                Repeater {
                    model: [
                        { key: "news", label: "News (" + root.newsItems.length + ")" },
                        { key: "changes", label: "What changed (" + root.changeItems.length + ")" }
                    ]

                    delegate: FeedChip {}
                }
            }

            Repeater {
                model: root.feedFilter === "news" ? root.newsItems : []

                delegate: NewsCard {}
            }

            StyledText {
                visible: root.hasFeed && root.feedFilter === "news" && root.newsItems.length === 0
                width: parent.width
                text: "No news right now."
                font.pixelSize: Theme.fontSizeSmall
                color: Theme.onSurfaceVariant
                elide: Text.ElideRight
            }

            StyledRect {
                visible: root.feedFilter === "changes" && root.changeItems.length > 0
                width: parent.width
                height: changesCol.implicitHeight + Theme.spacingM * 2
                radius: Theme.cornerRadiusM
                color: Theme.cardSurface
                border.width: Theme.outlineWidth
                border.color: Theme.outlineVariant

                Column {
                    id: changesCol
                    anchors.left: parent.left
                    anchors.right: parent.right
                    anchors.top: parent.top
                    anchors.margins: Theme.spacingM
                    spacing: Theme.spacingS

                    Repeater {
                        model: root.feedFilter === "changes" ? root.changeItems : []

                        delegate: ChangeRow {}
                    }
                }
            }

            StyledText {
                visible: root.hasFeed && root.feedFilter === "changes" && root.changeItems.length === 0
                width: parent.width
                text: "No recent changes."
                font.pixelSize: Theme.fontSizeSmall
                color: Theme.onSurfaceVariant
                elide: Text.ElideRight
            }
        }
    }
}
