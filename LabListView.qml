pragma ComponentBehavior: Bound

import QtQuick
import qs.Common
import qs.DCommon.Widgets

Item {
    id: root

    property var labModelObj: null
    property string rtMode: ""
    property string sortBy: "score"
    property bool isLoading: false
    property string errorText: ""
    property bool popoutVisible: true
    property bool nominatedExpanded: false
    property bool waitingExpanded: false
    property bool nukedExpanded: false
    readonly property int waitingPreviewCount: 3

    signal buildSelected(string buildId)
    signal rtModeRequested(string nextMode)
    signal sortChanged(string nextSort)
    signal retryRequested
    signal openUrlRequested(string url)

    readonly property bool modelValid: !!labModelObj && labModelObj.valid === true
    readonly property var headline: modelValid && labModelObj.headline ? labModelObj.headline : null
    readonly property var leader: headline && headline.leader ? headline.leader : null
    readonly property var rankedItems: modelValid ? listOf(labModelObj.rankedItems) : []
    readonly property var waitingItems: modelValid ? listOf(labModelObj.waitingItems) : []
    readonly property var nominatedItems: modelValid ? listOf(labModelObj.nominatedItems) : []
    readonly property var nukedItems: labModelObj ? listOf(labModelObj.nukedItems) : []
    readonly property bool hasBuildItems: rankedItems.length + waitingItems.length > 0
    readonly property bool hasAnyItems: rankedItems.length + waitingItems.length + nominatedItems.length + nukedItems.length > 0
    readonly property real chipLineHeight: lineProbe.implicitHeight + Theme.spacingXXS * 2
    readonly property int hiddenWaitingCount: Math.max(0, waitingItems.length - waitingPreviewCount)
    readonly property var shownWaitingItems: {
        const all = waitingItems;
        const limit = waitingExpanded ? all.length : Math.min(all.length, waitingPreviewCount);
        const out = [];
        for (let i = 0; i < limit; i++)
            out.push(all[i]);
        return out;
    }
    readonly property string waitingTitle: modelValid && textOf(labModelObj.waitingTitle).length > 0 ? textOf(labModelObj.waitingTitle) : "Needs more reports to go on the bar"
    readonly property string waitingSub: modelValid ? textOf(labModelObj.waitingSub) : ""
    readonly property string emptyRankedText: labModelObj ? textOf(labModelObj.emptyRankedText) : ""
    readonly property string emptyBarText: labModelObj ? textOf(labModelObj.emptyBarText) : ""
    readonly property string nukedTitle: labModelObj && textOf(labModelObj.nukedTitle).length > 0 ? textOf(labModelObj.nukedTitle) : "Nuked"
    readonly property string nukedSub: labModelObj ? textOf(labModelObj.nukedSub) : ""
    readonly property string sortLabel: sortBy === "testers" ? "Testers" : (sortBy === "fps" ? "FPS" : "Score")

    implicitHeight: layoutCol.implicitHeight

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

    function requestUrl(url) {
        const u = textOf(url);
        if (/^https:\/\//.test(u))
            root.openUrlRequested(u);
    }

    function nextSortKey() {
        if (root.sortBy === "score")
            return "testers";
        if (root.sortBy === "testers")
            return "fps";
        return "score";
    }

    function trackSummaryOf(item) {
        const tracks = listOf(item ? item.tracks : null);
        if (tracks.length === 0)
            return item ? textOf(item.fpsText) : "";
        let anyUnlocked = false;
        const shortNames = { perf: "Perf", render: "Fidelity", memory: "Memory" };
        const fallback = ["Perf", "Fidelity", "Memory"];
        const parts = [];
        for (let i = 0; i < tracks.length; i++) {
            const t = tracks[i] || {};
            if (t.locked !== true)
                anyUnlocked = true;
            const name = shortNames[t.key] || fallback[i] || textOf(t.label);
            parts.push(name + " " + Math.round(Math.max(0, Math.min(1, numberOf(t.fraction))) * 100) + "%");
        }
        return anyUnlocked ? parts.join(" · ") : "";
    }

    function joinTips(a, b) {
        const x = textOf(a);
        const y = textOf(b);
        if (x.length === 0)
            return y;
        return y.length === 0 ? x : x + " " + y;
    }

    StyledText {
        id: lineProbe
        visible: false
        text: "Ag"
        font.pixelSize: Theme.fontSizeSmall
    }

    component RunsChip: Rectangle {
        id: runsChip
        required property var modelData
        property string buildId: ""

        readonly property bool poor: modelData.poor === true

        width: runsLbl.implicitWidth + Theme.spacingS * 2
        height: root.chipLineHeight
        radius: Theme.cornerRadiusS
        color: Theme.chipSurfaceNested
        border.width: Theme.outlineWidth
        border.color: runsChip.poor ? Theme.withAlpha(Theme.error, 0.35) : Theme.outlineVariant

        StateLayer {
            anchors.fill: parent
            tooltipText: root.textOf(runsChip.modelData.tip)
            tooltipMultiline: true
            onClicked: root.buildSelected(runsChip.buildId)
        }

        StyledText {
            id: runsLbl
            anchors.centerIn: parent
            text: root.textOf(runsChip.modelData.label)
            font.pixelSize: Theme.fontSizeSmall
            font.strikeout: runsChip.poor
            color: runsChip.poor ? Theme.withAlpha(Theme.onSurfaceVariant, 0.6) : Theme.onSurfaceVariant
        }
    }

    component PointsPill: StyledRect {
        id: ptsPill
        property string label: ""
        property string tip: ""
        property string buildId: ""

        visible: label.length > 0
        width: visible ? ptsLbl.implicitWidth + Theme.spacingS * 2 : 0
        height: root.chipLineHeight
        radius: Theme.fullRadius(width, height)
        color: Theme.withAlpha(Theme.info, 0.16)

        StateLayer {
            anchors.fill: parent
            tooltipText: ptsPill.tip
            tooltipMultiline: true
            onClicked: root.buildSelected(ptsPill.buildId)
        }

        StyledText {
            id: ptsLbl
            anchors.centerIn: parent
            text: ptsPill.label
            font.pixelSize: Theme.fontSizeSmall
            font.weight: Theme.fontWeightBold
            color: Theme.info
        }
    }

    component NoticeNote: Row {
        id: noticeNote
        property string text: ""

        visible: text.length > 0
        spacing: Theme.spacingXS

        DIcon {
            id: noticeIcon
            name: "warning"
            size: Theme.iconSizeSmall
            color: Theme.warning
        }

        StyledText {
            width: noticeNote.width - noticeIcon.width - Theme.spacingXS
            text: noticeNote.text
            font.pixelSize: Theme.fontSizeSmall
            color: Theme.warning
            wrapMode: Text.WordWrap
        }
    }

    component MeterText: Item {
        id: meterText
        property string text: ""
        property color textColor: Theme.onSurfaceVariant
        property bool bold: false

        width: meterLbl.implicitWidth
        height: root.chipLineHeight

        StyledText {
            id: meterLbl
            anchors.verticalCenter: parent.verticalCenter
            text: meterText.text
            font.pixelSize: Theme.fontSizeSmall
            font.weight: meterText.bold ? Theme.fontWeightBold : Font.Normal
            color: meterText.textColor
        }
    }

    component ModeMeter: StyledRect {
        id: meterBox
        required property var modelData
        property string buildId: ""
        property real maxWidth: 0

        readonly property var meter: modelData || {}
        readonly property bool enough: meter.enough === true
        readonly property bool isNext: meter.isNext === true

        width: Math.min(maxWidth, meterFlow.implicitWidth + Theme.spacingS * 2)
        height: meterFlow.implicitHeight + Theme.spacingXXS * 2
        radius: Theme.cornerRadiusS
        color: meterBox.isNext ? Theme.withAlpha(Theme.info, 0.10) : Theme.chipSurfaceNested
        border.width: meterBox.isNext ? Theme.outlineWidthFocused : Theme.outlineWidth
        border.color: meterBox.isNext ? Theme.withAlpha(Theme.info, 0.75) : Theme.outlineVariant

        StateLayer {
            anchors.fill: parent
            tooltipText: root.joinTips(meterBox.meter.tip, meterBox.meter.toGoTip)
            tooltipMultiline: true
            onClicked: root.buildSelected(meterBox.buildId)
        }

        Flow {
            id: meterFlow
            x: Theme.spacingS
            y: Theme.spacingXXS
            width: Math.max(0, meterBox.maxWidth - Theme.spacingS * 2)
            spacing: Theme.spacingXS

            MeterText {
                text: root.textOf(meterBox.meter.label)
                textColor: Theme.onSurface
                bold: true
            }

            Item {
                visible: !meterBox.enough
                width: Theme.buttonHeightM
                height: root.chipLineHeight

                ProgressBarTrack {
                    anchors.verticalCenter: parent.verticalCenter
                    width: parent.width
                    barHeight: Theme.spacingXS
                    fraction: root.numberOf(meterBox.meter.fraction)
                    fillColor: Theme.info
                }
            }

            MeterText {
                visible: !meterBox.enough
                text: root.textOf(meterBox.meter.countText)
            }

            Item {
                visible: meterBox.enough
                width: Theme.iconSizeSmall
                height: root.chipLineHeight

                DIcon {
                    anchors.verticalCenter: parent.verticalCenter
                    name: "check"
                    size: Theme.iconSizeSmall
                    color: Theme.success
                }
            }

            MeterText {
                visible: meterBox.enough
                text: String(root.numberOf(meterBox.meter.testers))
            }

            Repeater {
                model: meterBox.enough ? root.listOf(meterBox.meter.missing) : []

                delegate: Rectangle {
                    id: partChip
                    required property var modelData

                    width: partRow.implicitWidth + Theme.spacingS
                    height: root.chipLineHeight
                    radius: Theme.cornerRadiusS
                    color: Theme.withAlpha(Theme.warning, 0.16)

                    StateLayer {
                        anchors.fill: parent
                        tooltipText: root.textOf(partChip.modelData.tip)
                        tooltipMultiline: true
                        onClicked: root.buildSelected(meterBox.buildId)
                    }

                    Row {
                        id: partRow
                        anchors.centerIn: parent
                        spacing: Theme.spacingXXS

                        StyledText {
                            text: root.textOf(partChip.modelData.label)
                            font.pixelSize: Theme.fontSizeSmall
                            color: Theme.warning
                        }

                        StyledText {
                            visible: text.length > 0
                            text: root.textOf(partChip.modelData.needText)
                            font.pixelSize: Theme.fontSizeSmall
                            font.weight: Theme.fontWeightBold
                            color: Theme.warning
                        }
                    }
                }
            }

            MeterText {
                visible: text.length > 0
                text: root.textOf(meterBox.meter.toGoText)
                textColor: Theme.info
                bold: true
            }
        }
    }

    component RtChip: Rectangle {
        id: rtChip
        property string label: ""

        visible: label.length > 0
        width: visible ? rtChipLbl.implicitWidth + Theme.spacingS * 2 : 0
        height: rtChipLbl.implicitHeight + Theme.spacingXXS * 2
        radius: Theme.cornerRadiusS
        color: label === "RT on" ? Theme.withAlpha(Theme.tertiary, 0.16) : Theme.chipSurfaceNested

        StyledText {
            id: rtChipLbl
            anchors.centerIn: parent
            text: rtChip.label
            font.pixelSize: Theme.fontSizeSmall
            font.weight: Theme.fontWeightMedium
            color: rtChip.label === "RT on" ? Theme.tertiary : Theme.onSurfaceVariant
        }
    }

    component IconBadge: Rectangle {
        id: badge
        property string iconName: ""
        property string label: ""
        property color fillColor: Theme.secondaryContainer
        property color contentColor: Theme.onSecondaryContainer

        width: badgeRow.implicitWidth + Theme.spacingXS * 2
        height: Math.max(badgeIcon.height, badgeLbl.implicitHeight) + Theme.spacingXS
        radius: Theme.cornerRadiusS
        color: badge.fillColor

        Row {
            id: badgeRow
            anchors.centerIn: parent
            spacing: Theme.spacingXXS

            DIcon {
                id: badgeIcon
                visible: badge.iconName.length > 0
                name: badge.iconName
                size: Theme.iconSizeSmall
                color: badge.contentColor
                anchors.verticalCenter: parent.verticalCenter
            }

            StyledText {
                id: badgeLbl
                visible: badge.label.length > 0
                text: badge.label
                font.pixelSize: Theme.fontSizeSmall
                color: badge.contentColor
                anchors.verticalCenter: parent.verticalCenter
            }
        }
    }

    component SummaryChip: StyledRect {
        id: sumChip
        property string label: ""
        property string value: ""

        height: sumCol.implicitHeight + Theme.spacingXS * 2
        radius: Theme.cornerRadiusS
        color: Theme.chipSurface

        Column {
            id: sumCol
            anchors.left: parent.left
            anchors.right: parent.right
            anchors.verticalCenter: parent.verticalCenter
            anchors.leftMargin: Theme.spacingS
            anchors.rightMargin: Theme.spacingXS

            StyledText {
                width: parent.width
                text: sumChip.label
                font.pixelSize: Theme.fontSizeSmall
                color: Theme.onSurfaceVariant
                elide: Text.ElideRight
            }

            NumericText {
                width: parent.width
                text: sumChip.value.length > 0 ? sumChip.value : "—"
                font.pixelSize: Theme.fontSizeSmall
                font.weight: Theme.fontWeightBold
                color: Theme.onSurface
                elide: Text.ElideRight
            }
        }
    }

    component FilterChip: StyledRect {
        id: chip
        required property var modelData
        readonly property bool selected: root.rtMode === modelData.key

        width: (filterRow.width - sortPill.width - filterRow.spacing * 3) / 3
        height: Theme.buttonHeightXS
        radius: Theme.fullRadius(width, height)
        color: chip.selected ? Theme.selectedContainer : Theme.chipSurface
        border.width: Theme.outlineWidth
        border.color: chip.selected ? Theme.withAlpha(Theme.primary, 0.45) : Theme.outlineVariant

        StateLayer {
            anchors.fill: parent
            onClicked: root.rtModeRequested(chip.modelData.key)
        }

        StyledText {
            anchors.centerIn: parent
            width: Math.min(implicitWidth, parent.width - Theme.spacingS * 2)
            text: chip.modelData.label
            font.pixelSize: Theme.fontSizeSmall
            font.weight: chip.selected ? Theme.fontWeightMedium : Font.Normal
            color: chip.selected ? Theme.onSelectedContainer : Theme.onSurfaceVariant
            elide: Text.ElideRight
            horizontalAlignment: Text.AlignHCenter
        }
    }

    component SectionHeader: Row {
        id: secHeader
        property string iconName: ""
        property string title: ""
        property string countText: ""
        property color accentColor: Theme.primary

        width: listColumn.width
        spacing: Theme.spacingXS

        DIcon {
            id: secIcon
            name: secHeader.iconName
            size: Theme.iconSizeSmall
            color: secHeader.accentColor
            anchors.verticalCenter: parent.verticalCenter
        }

        StyledText {
            width: Math.min(implicitWidth, secHeader.width - secIcon.width - secCount.width - Theme.spacingXS * 2)
            text: secHeader.title
            font.pixelSize: Theme.fontSizeSmall
            font.weight: Theme.fontWeightBold
            color: Theme.onSurfaceVariant
            elide: Text.ElideRight
            anchors.verticalCenter: parent.verticalCenter
        }

        StyledText {
            id: secCount
            text: secHeader.countText
            font.pixelSize: Theme.fontSizeSmall
            color: Theme.onSurfaceVariant
            anchors.verticalCenter: parent.verticalCenter
        }
    }

    component RankedRow: StyledRect {
        id: rowCard
        required property var modelData
        required property int index

        readonly property var build: modelData
        readonly property int rankNum: root.numberOf(build.rank) > 0 ? root.numberOf(build.rank) : index + 1
        readonly property bool isTop: rankNum === 1

        width: listColumn.width
        height: rowInner.implicitHeight + Theme.spacingS * 2 + Theme.spacingXS
        radius: Theme.cornerRadiusM
        color: isTop ? Theme.withAlpha(Theme.primaryContainer, 0.38) : Theme.chipSurface
        border.width: Theme.outlineWidth
        border.color: isTop ? Theme.withAlpha(Theme.primary, 0.35) : Theme.outlineVariant

        StateLayer {
            anchors.fill: parent
            onClicked: root.buildSelected(root.textOf(rowCard.build.id))
        }

        Column {
            id: rowInner
            anchors.left: parent.left
            anchors.right: parent.right
            anchors.top: parent.top
            anchors.leftMargin: Theme.spacingM
            anchors.rightMargin: Theme.spacingS
            anchors.topMargin: Theme.spacingS
            spacing: Theme.spacingXS

            Row {
                width: parent.width
                spacing: Theme.spacingS

                Rectangle {
                    id: rankBox
                    width: Theme.iconSize + Theme.spacingXS
                    height: Theme.iconSize + Theme.spacingXS
                    radius: Theme.cornerRadiusS
                    anchors.verticalCenter: parent.verticalCenter
                    color: rowCard.rankNum <= 3 ? Theme.primaryContainer : Theme.chipSurfaceNested

                    StyledText {
                        anchors.centerIn: parent
                        text: "#" + rowCard.rankNum
                        font.pixelSize: Theme.fontSizeSmall
                        font.weight: Theme.fontWeightBold
                        color: rowCard.rankNum <= 3 ? Theme.onPrimaryContainer : Theme.onSurfaceVariant
                    }
                }

                Column {
                    width: parent.width - rankBox.width - rightStats.width - Theme.spacingS * 2
                    spacing: Theme.spacingXXS
                    anchors.verticalCenter: parent.verticalCenter

                    Row {
                        width: parent.width
                        spacing: Theme.spacingXS

                        StyledText {
                            text: root.textOf(rowCard.build.name)
                            font.pixelSize: Theme.fontSizeMedium
                            font.weight: Theme.fontWeightMedium
                            color: Theme.onSurface
                            elide: Text.ElideRight
                            width: Math.min(implicitWidth, parent.width - nameBadges.width - (nameBadges.width > 0 ? Theme.spacingXS : 0))
                        }

                        Row {
                            id: nameBadges
                            spacing: Theme.spacingXXS
                            anchors.verticalCenter: parent.verticalCenter

                            IconBadge {
                                visible: rowCard.build.isPrivate === true
                                iconName: "lock"
                                label: rowCard.build.isTeamBuild === true ? "Team" : "Private"
                            }

                            IconBadge {
                                visible: rowCard.build.burst === true
                                iconName: "warning"
                                fillColor: Theme.withAlpha(Theme.warning, 0.18)
                                contentColor: Theme.warning
                            }
                        }
                    }

                    Row {
                        width: parent.width
                        spacing: Theme.spacingXS

                        RtChip {
                            id: rankedRt
                            label: root.rtTextOf(rowCard.build)
                            anchors.verticalCenter: parent.verticalCenter
                        }

                        StyledText {
                            width: parent.width - (rankedRt.visible ? rankedRt.width + Theme.spacingXS : 0)
                            text: root.numberOf(rowCard.build.testers) + " testers"
                                + (root.textOf(rowCard.build.worksShareText).length > 0 ? (" · works " + rowCard.build.worksShareText) : "")
                            font.pixelSize: Theme.fontSizeSmall
                            color: Theme.onSurfaceVariant
                            elide: Text.ElideRight
                            anchors.verticalCenter: parent.verticalCenter
                        }
                    }
                }

                Row {
                    id: rightStats
                    spacing: Theme.spacingXS
                    anchors.verticalCenter: parent.verticalCenter

                    Rectangle {
                        visible: root.numberOf(rowCard.build.fps) > 0 && root.textOf(rowCard.build.fpsText).length > 0
                        width: fpsRowText.implicitWidth + Theme.spacingS
                        height: Math.max(Theme.iconSizeMedium, fpsRowText.implicitHeight + Theme.spacingXXS * 2)
                        radius: Theme.cornerRadiusS
                        color: Theme.withAlpha(Theme.primary, 0.14)
                        anchors.verticalCenter: parent.verticalCenter

                        StyledText {
                            id: fpsRowText
                            anchors.centerIn: parent
                            text: root.textOf(rowCard.build.fpsText)
                            font.pixelSize: Theme.fontSizeSmall
                            font.weight: Theme.fontWeightMedium
                            color: Theme.primary
                        }
                    }

                    NumericText {
                        text: root.textOf(rowCard.build.scoreText)
                        font.pixelSize: Theme.fontSizeMedium
                        font.weight: Theme.fontWeightBold
                        color: rowCard.build.playable === true ? Theme.primary : Theme.onSurface
                        anchors.verticalCenter: parent.verticalCenter
                    }

                    DIcon {
                        name: "chevron_right"
                        size: Theme.iconSizeSmall
                        color: Theme.onSurfaceVariant
                        anchors.verticalCenter: parent.verticalCenter
                    }
                }
            }

            ProgressBarTrack {
                width: parent.width
                barHeight: Theme.spacingXS
                fraction: root.numberOf(rowCard.build.score) / 100
                fillColor: rowCard.build.playable === true ? Theme.primary : Theme.secondary
            }

            StyledText {
                visible: text.length > 0
                width: parent.width
                text: root.trackSummaryOf(rowCard.build)
                font.pixelSize: Theme.fontSizeSmall
                color: Theme.onSurfaceVariant
                elide: Text.ElideRight
            }

            Flow {
                width: parent.width
                spacing: Theme.spacingXS

                Repeater {
                    model: root.listOf(rowCard.build.runsOn)

                    delegate: RunsChip {
                        buildId: root.textOf(rowCard.build.id)
                    }
                }

                PointsPill {
                    label: root.textOf(rowCard.build.pointsText)
                    tip: root.textOf(rowCard.build.pointsTip)
                    buildId: root.textOf(rowCard.build.id)
                }
            }

            NoticeNote {
                width: parent.width
                text: root.textOf(rowCard.build.noticeText)
            }
        }
    }

    component WaitingRow: StyledRect {
        id: waitCard
        required property var modelData

        readonly property var build: modelData
        readonly property string buildId: root.textOf(build.id)
        readonly property string reportUrl: root.textOf(build.reportUrl)
        readonly property bool apiOnly: build.apiOnly === true
        readonly property string metaText: {
            if (waitCard.apiOnly)
                return root.textOf(build.statusLine);
            return root.textOf(build.source).length > 0 ? "Build files: see the source note" : "";
        }

        width: listColumn.width
        height: waitInner.implicitHeight + Theme.spacingS * 2
        radius: Theme.cornerRadiusM
        color: Theme.chipSurface
        border.width: Theme.outlineWidth
        border.color: Theme.withAlpha(Theme.info, 0.45)

        StateLayer {
            anchors.fill: parent
            onClicked: root.buildSelected(waitCard.buildId)
        }

        Column {
            id: waitInner
            anchors.left: parent.left
            anchors.right: parent.right
            anchors.top: parent.top
            anchors.leftMargin: Theme.spacingM
            anchors.rightMargin: Theme.spacingS
            anchors.topMargin: Theme.spacingS
            spacing: Theme.spacingXS

            Row {
                width: parent.width
                spacing: Theme.spacingS

                Row {
                    width: parent.width - waitRight.width - Theme.spacingS
                    spacing: Theme.spacingXS
                    anchors.verticalCenter: parent.verticalCenter

                    StyledText {
                        text: root.textOf(waitCard.build.name)
                        font.pixelSize: Theme.fontSizeMedium
                        font.weight: Theme.fontWeightMedium
                        color: Theme.onSurface
                        elide: Text.ElideRight
                        width: Math.min(implicitWidth, parent.width - (waitPrivate.visible ? waitPrivate.width + Theme.spacingXS : 0))
                        anchors.verticalCenter: parent.verticalCenter
                    }

                    IconBadge {
                        id: waitPrivate
                        visible: waitCard.build.isPrivate === true
                        iconName: "lock"
                        label: waitCard.build.isTeamBuild === true ? "Team" : "Private"
                        anchors.verticalCenter: parent.verticalCenter
                    }
                }

                Row {
                    id: waitRight
                    spacing: Theme.spacingXS
                    anchors.verticalCenter: parent.verticalCenter

                    DButton {
                        visible: /^https:\/\//.test(waitCard.reportUrl)
                        text: "Report"
                        variant: "filled"
                        buttonHeight: Theme.buttonHeightXXS
                        anchors.verticalCenter: parent.verticalCenter
                        onClicked: root.requestUrl(waitCard.reportUrl)
                    }

                    DIcon {
                        name: "chevron_right"
                        size: Theme.iconSizeSmall
                        color: Theme.onSurfaceVariant
                        anchors.verticalCenter: parent.verticalCenter
                    }
                }
            }

            Flow {
                width: parent.width
                spacing: Theme.spacingXS

                Repeater {
                    model: root.listOf(waitCard.build.runsOn)

                    delegate: RunsChip {
                        buildId: waitCard.buildId
                    }
                }

                PointsPill {
                    label: root.textOf(waitCard.build.pointsText)
                    tip: root.textOf(waitCard.build.pointsTip)
                    buildId: waitCard.buildId
                }
            }

            Flow {
                id: meterFlowRow
                visible: !waitCard.apiOnly && root.listOf(waitCard.build.meters).length > 0
                width: parent.width
                spacing: Theme.spacingXS

                Repeater {
                    model: waitCard.apiOnly ? [] : root.listOf(waitCard.build.meters)

                    delegate: ModeMeter {
                        buildId: waitCard.buildId
                        maxWidth: meterFlowRow.width
                    }
                }
            }

            StyledText {
                visible: text.length > 0
                width: parent.width
                text: waitCard.metaText
                font.pixelSize: Theme.fontSizeSmall
                color: Theme.onSurfaceVariant
                wrapMode: Text.WordWrap
            }

            NoticeNote {
                width: parent.width
                text: root.textOf(waitCard.build.noticeText)
            }
        }
    }

    component NominatedRow: StyledRect {
        id: nomCard
        required property var modelData

        readonly property var build: modelData
        readonly property string targetUrl: root.textOf(build.statsUrl).length > 0 ? root.textOf(build.statsUrl) : root.textOf(build.openUrl)
        readonly property int needed: root.numberOf(build.endorsementsNeeded) > 0 ? root.numberOf(build.endorsementsNeeded) : 5
        readonly property real points: build.endorsePoints !== undefined && build.endorsePoints !== null ? root.numberOf(build.endorsePoints) : root.numberOf(build.endorsements)

        width: listColumn.width
        height: nomInner.implicitHeight + Theme.spacingS * 2
        radius: Theme.cornerRadiusM
        color: Theme.chipSurface
        border.width: Theme.outlineWidth
        border.color: Theme.outlineVariant

        StateLayer {
            anchors.fill: parent
            disabled: !/^https:\/\//.test(nomCard.targetUrl)
            onClicked: root.requestUrl(nomCard.targetUrl)
        }

        Column {
            id: nomInner
            anchors.left: parent.left
            anchors.right: parent.right
            anchors.top: parent.top
            anchors.leftMargin: Theme.spacingM
            anchors.rightMargin: Theme.spacingS
            anchors.topMargin: Theme.spacingS
            spacing: Theme.spacingXS

            Row {
                width: parent.width
                spacing: Theme.spacingS

                Column {
                    width: parent.width - nomRight.width - Theme.spacingS
                    spacing: Theme.spacingXXS
                    anchors.verticalCenter: parent.verticalCenter

                    StyledText {
                        width: parent.width
                        text: root.textOf(nomCard.build.name)
                        font.pixelSize: Theme.fontSizeMedium
                        font.weight: Theme.fontWeightMedium
                        color: Theme.onSurface
                        elide: Text.ElideRight
                    }

                    StyledText {
                        width: parent.width
                        text: root.textOf(nomCard.build.openUrl).length > 0 && root.textOf(nomCard.build.repo).length > 0
                            ? root.textOf(nomCard.build.repo)
                            : "Private"
                        font.pixelSize: Theme.fontSizeSmall
                        color: Theme.onSurfaceVariant
                        elide: Text.ElideRight
                    }
                }

                Row {
                    id: nomRight
                    spacing: Theme.spacingXS
                    anchors.verticalCenter: parent.verticalCenter

                    NumericText {
                        text: root.textOf(nomCard.build.endorsementsText).length > 0
                            ? root.textOf(nomCard.build.endorsementsText)
                            : (nomCard.points + " / " + nomCard.needed + " endorsement points")
                        font.pixelSize: Theme.fontSizeSmall
                        font.weight: Theme.fontWeightBold
                        color: Theme.onSurface
                        anchors.verticalCenter: parent.verticalCenter
                    }

                    DIcon {
                        name: "open_in_new"
                        size: Theme.iconSizeSmall
                        color: Theme.onSurfaceVariant
                        anchors.verticalCenter: parent.verticalCenter
                    }
                }
            }

            ProgressBarTrack {
                width: parent.width
                barHeight: Theme.spacingXS
                fraction: nomCard.points / nomCard.needed
                fillColor: Theme.tertiary
            }
        }
    }

    component NukedTag: Rectangle {
        id: nukedTag
        property string label: ""
        property string tip: ""
        property string url: ""
        property bool emphasis: false

        readonly property bool linked: /^https:\/\//.test(url)

        visible: label.length > 0
        width: visible ? nukedTagRow.implicitWidth + Theme.spacingS * 2 : 0
        height: root.chipLineHeight
        radius: Theme.cornerRadiusS
        color: nukedTag.emphasis ? Theme.withAlpha(Theme.error, 0.14) : Theme.chipSurfaceNested

        StateLayer {
            anchors.fill: parent
            tooltipText: nukedTag.tip
            tooltipMultiline: true
            disabled: !nukedTag.linked && nukedTag.tip.length === 0
            onClicked: {
                if (nukedTag.linked)
                    root.requestUrl(nukedTag.url);
            }
        }

        Row {
            id: nukedTagRow
            anchors.centerIn: parent
            spacing: Theme.spacingXXS

            StyledText {
                text: nukedTag.label
                font.pixelSize: Theme.fontSizeSmall
                font.weight: nukedTag.emphasis ? Theme.fontWeightMedium : Font.Normal
                color: nukedTag.emphasis ? Theme.error : Theme.onSurfaceVariant
                anchors.verticalCenter: parent.verticalCenter
            }

            DIcon {
                visible: nukedTag.linked
                name: "open_in_new"
                size: Theme.iconSizeSmall
                color: nukedTag.emphasis ? Theme.error : Theme.onSurfaceVariant
                anchors.verticalCenter: parent.verticalCenter
            }
        }
    }

    component NukedRow: StyledRect {
        id: nukedCard
        required property var modelData

        readonly property var item: modelData || {}

        width: listColumn.width
        height: nukedInner.implicitHeight + Theme.spacingS * 2
        radius: Theme.cornerRadiusM
        color: Theme.chipSurface
        border.width: Theme.outlineWidth
        border.color: Theme.withAlpha(Theme.error, 0.35)

        Column {
            id: nukedInner
            anchors.left: parent.left
            anchors.right: parent.right
            anchors.top: parent.top
            anchors.leftMargin: Theme.spacingM
            anchors.rightMargin: Theme.spacingS
            anchors.topMargin: Theme.spacingS
            spacing: Theme.spacingXS

            Row {
                width: parent.width
                spacing: Theme.spacingXS

                DIcon {
                    id: nukedIcon
                    name: "block"
                    size: Theme.iconSizeSmall
                    color: Theme.error
                    anchors.verticalCenter: parent.verticalCenter
                }

                Column {
                    width: parent.width - nukedIcon.width - nukedDate.width - Theme.spacingXS * 2
                    spacing: Theme.spacingXXS
                    anchors.verticalCenter: parent.verticalCenter

                    StyledText {
                        width: parent.width
                        text: root.textOf(nukedCard.item.name)
                        font.pixelSize: Theme.fontSizeMedium
                        font.weight: Theme.fontWeightMedium
                        color: Theme.onSurfaceVariant
                        elide: Text.ElideRight
                    }

                    StyledText {
                        visible: text.length > 0
                        width: parent.width
                        text: root.textOf(nukedCard.item.repo)
                        font.pixelSize: Theme.fontSizeSmall
                        color: Theme.onSurfaceVariant
                        elide: Text.ElideRight
                    }
                }

                StyledText {
                    id: nukedDate
                    text: root.textOf(nukedCard.item.dateText)
                    font.pixelSize: Theme.fontSizeSmall
                    color: Theme.onSurfaceVariant
                    anchors.verticalCenter: parent.verticalCenter
                }
            }

            Flow {
                width: parent.width
                spacing: Theme.spacingXS

                NukedTag {
                    label: root.textOf(nukedCard.item.lastText)
                    tip: root.textOf(nukedCard.item.lastTip)
                }

                NukedTag {
                    label: root.textOf(nukedCard.item.testersText)
                    tip: root.textOf(nukedCard.item.testersTip)
                }

                NukedTag {
                    label: root.textOf(nukedCard.item.causeLabel)
                    tip: root.textOf(nukedCard.item.causeTip)
                    url: root.textOf(nukedCard.item.url)
                    emphasis: true
                }
            }
        }
    }

    Column {
        id: layoutCol
        width: parent.width
        spacing: Theme.spacingS

        StyledRect {
            id: heroCard
            visible: root.leader !== null
            width: parent.width
            height: heroInner.implicitHeight + Theme.spacingM * 2
            radius: Theme.cornerRadiusM
            color: Theme.cardSurface
            border.width: Theme.outlineWidth
            border.color: Theme.withAlpha(Theme.primary, 0.35)

            StateLayer {
                anchors.fill: parent
                tooltipText: "View Lab details for " + (root.leader ? root.textOf(root.leader.name) : "")
                tooltipMultiline: true
                onClicked: {
                    if (root.leader)
                        root.buildSelected(root.textOf(root.leader.id));
                }
            }

            Column {
                id: heroInner
                anchors.left: parent.left
                anchors.right: parent.right
                anchors.top: parent.top
                anchors.margins: Theme.spacingM
                spacing: Theme.spacingS

                Row {
                    width: parent.width
                    spacing: Theme.spacingS

                    Column {
                        width: parent.width - heroScoreCol.width - Theme.spacingS
                        spacing: Theme.spacingXXS
                        anchors.verticalCenter: parent.verticalCenter

                        Row {
                            width: parent.width
                            spacing: Theme.spacingXS

                            StyledText {
                                id: heroTag
                                text: "PORTWATCH LAB"
                                font.pixelSize: Theme.fontSizeSmall
                                font.weight: Theme.fontWeightBold
                                color: Theme.primary
                                anchors.verticalCenter: parent.verticalCenter
                            }

                            StyledText {
                                width: parent.width - heroTag.implicitWidth - Theme.spacingXS
                                text: {
                                    if (!root.leader)
                                        return "";
                                    const bits = [];
                                    const rt = root.rtTextOf(root.leader);
                                    if (rt.length > 0)
                                        bits.push("• " + rt);
                                    if (root.textOf(root.leader.reachedLabel).length > 0)
                                        bits.push("• " + root.leader.reachedLabel);
                                    return bits.join(" ");
                                }
                                font.pixelSize: Theme.fontSizeSmall
                                color: Theme.onSurfaceVariant
                                elide: Text.ElideRight
                                anchors.verticalCenter: parent.verticalCenter
                            }
                        }

                        StyledText {
                            width: parent.width
                            text: root.leader ? root.textOf(root.leader.name) : ""
                            font.pixelSize: Theme.fontSizeLarge
                            font.weight: Theme.fontWeightBold
                            color: Theme.onSurface
                            elide: Text.ElideRight
                        }

                        StyledText {
                            width: parent.width
                            text: {
                                if (!root.leader)
                                    return "";
                                const repoText = root.textOf(root.leader.repo).length > 0 && root.leader.isPrivate !== true
                                    ? root.textOf(root.leader.repo)
                                    : (root.textOf(root.leader.displayRepo).length > 0 ? root.textOf(root.leader.displayRepo) : "No public code");
                                const site = root.textOf(root.leader.siteScoreText);
                                return site.length > 0 ? (repoText + " · Main score: " + site) : repoText;
                            }
                            font.pixelSize: Theme.fontSizeSmall
                            color: Theme.onSurfaceVariant
                            elide: Text.ElideRight
                        }
                    }

                    Column {
                        id: heroScoreCol
                        width: Math.max(heroPct.implicitWidth, heroFpsRow.implicitWidth)
                        spacing: Theme.spacingXXS
                        anchors.verticalCenter: parent.verticalCenter

                        NumericText {
                            id: heroPct
                            anchors.right: parent.right
                            text: root.leader ? root.textOf(root.leader.scoreText) : ""
                            font.pixelSize: Theme.fontSizeXLarge
                            font.weight: Theme.fontWeightBold
                            color: Theme.primary
                        }

                        Row {
                            id: heroFpsRow
                            anchors.right: parent.right
                            spacing: Theme.spacingXS

                            Rectangle {
                                visible: !!root.leader && root.numberOf(root.leader.fps) > 0
                                width: heroFpsLabel.implicitWidth + Theme.spacingS
                                height: heroFpsLabel.implicitHeight + Theme.spacingXS
                                radius: Theme.cornerRadiusS
                                color: Theme.primaryContainer

                                StyledText {
                                    id: heroFpsLabel
                                    anchors.centerIn: parent
                                    text: root.leader ? root.textOf(root.leader.fpsText) : ""
                                    font.pixelSize: Theme.fontSizeSmall
                                    font.weight: Theme.fontWeightMedium
                                    color: Theme.onPrimaryContainer
                                }
                            }

                            DIcon {
                                name: "chevron_right"
                                size: Theme.iconSizeSmall
                                color: Theme.onSurfaceVariant
                                anchors.verticalCenter: parent.verticalCenter
                            }
                        }
                    }
                }

                ProgressBarTrack {
                    width: parent.width
                    barHeight: Theme.spacingXS + Theme.spacingXXS
                    fraction: root.leader ? root.numberOf(root.leader.score) / 100 : 0
                    showPlayableMark: true
                    playableMarkFraction: 0.3
                }

                Row {
                    id: summaryStrip
                    width: parent.width
                    spacing: Theme.spacingXS

                    readonly property real chipW: (width - spacing * 3) / 4

                    SummaryChip {
                        width: summaryStrip.chipW
                        label: "Furthest"
                        value: root.headline ? root.textOf(root.headline.furthestLabel) : ""
                    }

                    SummaryChip {
                        width: summaryStrip.chipW
                        label: "Top-3 avg"
                        value: root.headline ? root.textOf(root.headline.top3AvgText) : ""
                    }

                    SummaryChip {
                        width: summaryStrip.chipW
                        label: "Testers"
                        value: root.headline ? String(root.numberOf(root.headline.totalTesters)) : ""
                    }

                    SummaryChip {
                        width: summaryStrip.chipW
                        label: "Ranked"
                        value: root.headline ? String(root.numberOf(root.headline.rankedCount)) : ""
                    }
                }

                StyledText {
                    width: parent.width
                    text: "1440p → 4K · no frame gen"
                        + (root.modelValid && root.textOf(root.labModelObj.reference).length > 0 ? (" · " + root.labModelObj.reference) : "")
                    font.pixelSize: Theme.fontSizeSmall
                    color: Theme.onSurfaceVariant
                    wrapMode: Text.WordWrap
                    maximumLineCount: 2
                    elide: Text.ElideRight
                }
            }
        }

        StyledRect {
            visible: root.modelValid && root.leader === null
            width: parent.width
            height: collectRow.implicitHeight + Theme.spacingM * 2
            radius: Theme.cornerRadiusM
            color: Theme.cardSurface
            border.width: Theme.outlineWidth
            border.color: Theme.outlineVariant

            Row {
                id: collectRow
                anchors.left: parent.left
                anchors.right: parent.right
                anchors.top: parent.top
                anchors.margins: Theme.spacingM
                spacing: Theme.spacingS

                DIcon {
                    id: collectIcon
                    name: "science"
                    size: Theme.iconSize
                    color: Theme.primary
                }

                Column {
                    width: parent.width - collectIcon.width - Theme.spacingS
                    spacing: Theme.spacingXXS

                    StyledText {
                        width: parent.width
                        text: "Collecting Lab data"
                        font.pixelSize: Theme.fontSizeMedium
                        font.weight: Theme.fontWeightBold
                        color: Theme.onSurface
                        elide: Text.ElideRight
                    }

                    StyledText {
                        width: parent.width
                        text: root.emptyBarText
                        font.pixelSize: Theme.fontSizeSmall
                        color: Theme.onSurfaceVariant
                        wrapMode: Text.WordWrap
                    }
                }
            }
        }

        Row {
            id: filterRow
            width: parent.width
            spacing: Theme.spacingXS

            Repeater {
                model: [
                    { key: "", label: "Best mode" },
                    { key: "on", label: "RT on" },
                    { key: "off", label: "RT off" }
                ]

                delegate: FilterChip {}
            }

            StyledRect {
                id: sortPill
                width: sortRow.implicitWidth + Theme.spacingM * 2
                height: Theme.buttonHeightXS
                radius: Theme.fullRadius(width, height)
                color: Theme.chipSurface
                border.width: Theme.outlineWidth
                border.color: Theme.outlineVariant

                StateLayer {
                    anchors.fill: parent
                    tooltipText: "Sort by score, testers or FPS"
                    onClicked: root.sortChanged(root.nextSortKey())
                }

                Row {
                    id: sortRow
                    anchors.centerIn: parent
                    spacing: Theme.spacingXXS

                    DIcon {
                        name: "sort"
                        size: Theme.iconSizeSmall
                        color: Theme.onSurfaceVariant
                        anchors.verticalCenter: parent.verticalCenter
                    }

                    StyledText {
                        text: root.sortLabel
                        font.pixelSize: Theme.fontSizeSmall
                        font.weight: Theme.fontWeightMedium
                        color: Theme.onSurface
                        anchors.verticalCenter: parent.verticalCenter
                    }
                }
            }
        }

        StyledRect {
            visible: root.errorText.length > 0
            width: parent.width
            height: errRow.implicitHeight + Theme.spacingS * 2
            radius: Theme.cornerRadiusM
            color: Theme.errorContainer

            Row {
                id: errRow
                anchors.left: parent.left
                anchors.right: parent.right
                anchors.verticalCenter: parent.verticalCenter
                anchors.margins: Theme.spacingS
                spacing: Theme.spacingS

                DIcon {
                    name: "warning"
                    size: Theme.iconSizeSmall
                    color: Theme.onErrorContainer
                    anchors.verticalCenter: parent.verticalCenter
                }

                StyledText {
                    width: parent.width - Theme.iconSizeSmall - retryBtn.width - Theme.spacingS * 2
                    text: root.errorText
                    font.pixelSize: Theme.fontSizeSmall
                    color: Theme.onErrorContainer
                    wrapMode: Text.WordWrap
                    anchors.verticalCenter: parent.verticalCenter
                }

                DButton {
                    id: retryBtn
                    text: "Retry"
                    variant: "text"
                    buttonHeight: Theme.buttonHeightXS
                    onClicked: root.retryRequested()
                }
            }
        }

        StyledRect {
            id: loadingCard
            visible: root.isLoading && !root.modelValid
            width: parent.width
            height: Theme.listItemTwoLineHeight * 2
            radius: Theme.cornerRadiusM
            color: Theme.cardSurface

            Column {
                anchors.centerIn: parent
                width: parent.width - Theme.spacingM * 2
                spacing: Theme.spacingS

                DSpinner {
                    anchors.horizontalCenter: parent.horizontalCenter
                    size: Theme.iconSize
                    color: Theme.primary
                    running: loadingCard.visible && root.popoutVisible
                }

                StyledText {
                    width: parent.width
                    text: "Fetching PortWatch Lab scores…"
                    font.pixelSize: Theme.fontSizeSmall
                    color: Theme.onSurfaceVariant
                    horizontalAlignment: Text.AlignHCenter
                    elide: Text.ElideRight
                }
            }
        }

        StyledRect {
            visible: !root.isLoading && root.modelValid && !root.hasAnyItems
            width: parent.width
            height: Theme.menuItemHeight * 2
            radius: Theme.cornerRadiusM
            color: Theme.cardSurface

            StyledText {
                anchors.centerIn: parent
                width: parent.width - Theme.spacingM * 2
                text: "No Lab builds in this view."
                font.pixelSize: Theme.fontSizeSmall
                color: Theme.onSurfaceVariant
                horizontalAlignment: Text.AlignHCenter
                elide: Text.ElideRight
            }
        }

        DFlickable {
            id: listFlick
            visible: root.hasAnyItems
            width: parent.width
            height: Math.min(Theme.buttonHeightM * 5 + Theme.spacingXL, listColumn.implicitHeight)
            contentWidth: width
            contentHeight: listColumn.implicitHeight
            clip: true

            Column {
                id: listColumn
                width: listFlick.width
                spacing: Theme.spacingXS

                SectionHeader {
                    visible: root.hasBuildItems && (root.rankedItems.length > 0 || root.leader !== null)
                    iconName: "leaderboard"
                    title: "Ranked builds"
                    countText: "(" + root.rankedItems.length + ")"
                }

                StyledText {
                    visible: root.hasBuildItems && root.rankedItems.length === 0 && root.leader !== null && text.length > 0
                    width: listColumn.width
                    text: root.emptyRankedText
                    font.pixelSize: Theme.fontSizeSmall
                    color: Theme.onSurfaceVariant
                    wrapMode: Text.WordWrap
                }

                Repeater {
                    model: root.rankedItems

                    delegate: RankedRow {}
                }

                Item {
                    visible: root.waitingItems.length > 0
                    width: listColumn.width
                    height: Theme.spacingXS
                }

                StyledRect {
                    visible: root.waitingItems.length > 0
                    width: listColumn.width
                    height: waitHeadCol.implicitHeight + Theme.spacingS * 2
                    radius: Theme.cornerRadiusM
                    color: Theme.withAlpha(Theme.info, 0.12)
                    border.width: Theme.outlineWidth
                    border.color: Theme.withAlpha(Theme.info, 0.45)

                    Column {
                        id: waitHeadCol
                        anchors.left: parent.left
                        anchors.right: parent.right
                        anchors.top: parent.top
                        anchors.margins: Theme.spacingS
                        spacing: Theme.spacingXXS

                        Row {
                            width: parent.width
                            spacing: Theme.spacingXS

                            DIcon {
                                id: waitHeadIcon
                                name: "group_add"
                                size: Theme.iconSizeSmall
                                color: Theme.info
                                anchors.verticalCenter: parent.verticalCenter
                            }

                            StyledText {
                                width: parent.width - waitHeadIcon.width - Theme.spacingXS
                                text: root.waitingTitle + " (" + root.waitingItems.length + ")"
                                font.pixelSize: Theme.fontSizeSmall
                                font.weight: Theme.fontWeightBold
                                color: Theme.onSurface
                                elide: Text.ElideRight
                                anchors.verticalCenter: parent.verticalCenter
                            }
                        }

                        StyledText {
                            visible: text.length > 0
                            width: parent.width
                            text: root.waitingSub
                            font.pixelSize: Theme.fontSizeSmall
                            color: Theme.onSurfaceVariant
                            wrapMode: Text.WordWrap
                        }
                    }
                }

                Repeater {
                    model: root.shownWaitingItems

                    delegate: WaitingRow {}
                }

                StyledRect {
                    id: waitToggle
                    visible: root.hiddenWaitingCount > 0
                    width: listColumn.width
                    height: Theme.buttonHeightXS
                    radius: Theme.cornerRadiusM
                    color: Theme.cardSurface
                    border.width: Theme.outlineWidth
                    border.color: Theme.withAlpha(Theme.info, 0.45)

                    StateLayer {
                        anchors.fill: parent
                        onClicked: root.waitingExpanded = !root.waitingExpanded
                    }

                    Row {
                        anchors.left: parent.left
                        anchors.right: parent.right
                        anchors.verticalCenter: parent.verticalCenter
                        anchors.leftMargin: Theme.spacingM
                        anchors.rightMargin: Theme.spacingS
                        spacing: Theme.spacingXS

                        DIcon {
                            id: waitToggleIcon
                            name: "group_add"
                            size: Theme.iconSizeSmall
                            color: Theme.info
                            anchors.verticalCenter: parent.verticalCenter
                        }

                        StyledText {
                            width: parent.width - waitToggleIcon.width - waitToggleChevron.width - Theme.spacingXS * 2
                            text: root.waitingExpanded
                                ? "Show fewer"
                                : ("Show " + root.hiddenWaitingCount + " more that " + (root.hiddenWaitingCount === 1 ? "needs" : "need") + " reports")
                            font.pixelSize: Theme.fontSizeSmall
                            font.weight: Theme.fontWeightMedium
                            color: Theme.onSurface
                            elide: Text.ElideRight
                            anchors.verticalCenter: parent.verticalCenter
                        }

                        DIcon {
                            id: waitToggleChevron
                            name: root.waitingExpanded ? "expand_less" : "expand_more"
                            size: Theme.iconSizeSmall
                            color: Theme.onSurfaceVariant
                            anchors.verticalCenter: parent.verticalCenter
                        }
                    }
                }

                Item {
                    visible: root.nominatedItems.length > 0 && root.hasBuildItems
                    width: listColumn.width
                    height: Theme.spacingXS
                }

                StyledRect {
                    id: nomToggle
                    visible: root.nominatedItems.length > 0
                    width: listColumn.width
                    height: Theme.buttonHeightXS
                    radius: Theme.cornerRadiusM
                    color: Theme.cardSurface
                    border.width: Theme.outlineWidth
                    border.color: Theme.outlineVariant

                    StateLayer {
                        anchors.fill: parent
                        onClicked: root.nominatedExpanded = !root.nominatedExpanded
                    }

                    Row {
                        anchors.left: parent.left
                        anchors.right: parent.right
                        anchors.verticalCenter: parent.verticalCenter
                        anchors.leftMargin: Theme.spacingM
                        anchors.rightMargin: Theme.spacingS
                        spacing: Theme.spacingXS

                        DIcon {
                            id: nomIcon
                            name: "how_to_vote"
                            size: Theme.iconSizeSmall
                            color: Theme.tertiary
                            anchors.verticalCenter: parent.verticalCenter
                        }

                        StyledText {
                            width: parent.width - nomIcon.width - nomChevron.width - Theme.spacingXS * 2
                            text: "Nominated builds (" + root.nominatedItems.length + ") · awaiting endorsements"
                            font.pixelSize: Theme.fontSizeSmall
                            font.weight: Theme.fontWeightMedium
                            color: Theme.onSurface
                            elide: Text.ElideRight
                            anchors.verticalCenter: parent.verticalCenter
                        }

                        DIcon {
                            id: nomChevron
                            name: root.nominatedExpanded ? "expand_less" : "expand_more"
                            size: Theme.iconSizeSmall
                            color: Theme.onSurfaceVariant
                            anchors.verticalCenter: parent.verticalCenter
                        }
                    }
                }

                Repeater {
                    model: root.nominatedExpanded ? root.nominatedItems : []

                    delegate: NominatedRow {}
                }

                Item {
                    visible: root.nukedItems.length > 0 && (root.hasBuildItems || root.nominatedItems.length > 0)
                    width: listColumn.width
                    height: Theme.spacingXS
                }

                StyledRect {
                    id: nukedToggle
                    visible: root.nukedItems.length > 0
                    width: listColumn.width
                    height: nukedHeadCol.implicitHeight + Theme.spacingS * 2
                    radius: Theme.cornerRadiusM
                    color: Theme.cardSurface
                    border.width: Theme.outlineWidth
                    border.color: Theme.withAlpha(Theme.error, 0.35)

                    StateLayer {
                        anchors.fill: parent
                        onClicked: root.nukedExpanded = !root.nukedExpanded
                    }

                    Column {
                        id: nukedHeadCol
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

                            DIcon {
                                id: nukedHeadIcon
                                name: "block"
                                size: Theme.iconSizeSmall
                                color: Theme.error
                                anchors.verticalCenter: parent.verticalCenter
                            }

                            StyledText {
                                width: parent.width - nukedHeadIcon.width - nukedChevron.width - Theme.spacingXS * 2
                                text: root.nukedTitle + " (" + root.nukedItems.length + ")"
                                font.pixelSize: Theme.fontSizeSmall
                                font.weight: Theme.fontWeightMedium
                                color: Theme.onSurface
                                elide: Text.ElideRight
                                anchors.verticalCenter: parent.verticalCenter
                            }

                            DIcon {
                                id: nukedChevron
                                name: root.nukedExpanded ? "expand_less" : "expand_more"
                                size: Theme.iconSizeSmall
                                color: Theme.onSurfaceVariant
                                anchors.verticalCenter: parent.verticalCenter
                            }
                        }

                        StyledText {
                            visible: text.length > 0
                            width: parent.width
                            text: root.nukedSub
                            font.pixelSize: Theme.fontSizeSmall
                            color: Theme.onSurfaceVariant
                            wrapMode: Text.WordWrap
                        }
                    }
                }

                Repeater {
                    model: root.nukedExpanded ? root.nukedItems : []

                    delegate: NukedRow {}
                }
            }
        }
    }
}
