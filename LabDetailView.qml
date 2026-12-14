pragma ComponentBehavior: Bound

import QtQuick
import qs.Common
import qs.DCommon.Widgets
import "PortWatchModel.js" as Model

Item {
    id: root

    property var build: null
    property var modsModel: null
    property var openUrlFn: null

    signal backRequested
    signal openUrlRequested(string url)

    readonly property bool hasBuild: !!build
    readonly property bool isQualified: hasBuild && build.qualified === true
    readonly property bool isWaiting: hasBuild && build.qualified !== true
    readonly property bool isApiOnly: hasBuild && build.apiOnly === true
    readonly property bool isRetired: hasBuild && build.retired === true
    readonly property bool canReport: hasBuild && build.canReport !== false && isSafeUrl(build.reportUrl)
    readonly property string codeLabel: hasBuild && textOf(build.codeHostLabel).length > 0 ? textOf(build.codeHostLabel) : "GitHub"
    readonly property string nextMode: hasBuild ? textOf(build.nextMode) : ""
    readonly property string modsText: hasBuild ? Model.labModsText(modsModel, build) : ""
    readonly property bool hasStatsLink: hasBuild && isSafeUrl(build.statsUrl)
    readonly property bool hasFpsLink: hasBuild && isSafeUrl(build.fpsUrl)
    readonly property bool hasCodeLink: hasBuild && isSafeUrl(build.openUrl)
    readonly property int minTesters: hasBuild && numberOf(build.minTesters) > 0 ? numberOf(build.minTesters) : 25
    readonly property string statusLine: hasBuild && !isQualified ? textOf(build.statusLine) : ""
    readonly property string sourceText: hasBuild ? textOf(build.source) : ""
    readonly property string noticeText: hasBuild ? textOf(build.noticeText) : ""
    readonly property string displayScoreText: {
        if (!hasBuild)
            return "—";
        if (!isQualified)
            return textOf(build.scoreSoFarText).length > 0 ? textOf(build.scoreSoFarText) : "—";
        if (build.hasScore === false || textOf(build.scoreText).length === 0)
            return "—";
        return textOf(build.scoreText);
    }
    readonly property real displayFraction: {
        if (!hasBuild)
            return 0;
        return Math.max(0, Math.min(1, numberOf(isQualified ? build.score : build.scoreSoFar) / 100));
    }
    readonly property var modeItems: hasBuild ? listOf(build.modes) : []
    readonly property var runsOnItems: hasBuild ? listOf(build.runsOn) : []
    readonly property var trackItems: hasBuild ? listOf(build.tracks) : []
    readonly property var featureItems: hasBuild ? listOf(build.features) : []
    readonly property var ladderItems: {
        const steps = [
            { key: "loads", label: "Exe runs" },
            { key: "boots", label: "First frame" },
            { key: "menu", label: "Main menu" },
            { key: "world", label: "In the world" },
            { key: "playable", label: "Playable" }
        ];
        if (!hasBuild)
            return [];
        const gta = build.gta && typeof build.gta === "object" ? build.gta : null;
        const furthest = textOf(build.furthestStep);
        let furthestIdx = -1;
        for (let i = 0; i < steps.length; i++) {
            if (steps[i].key === furthest)
                furthestIdx = i;
        }
        const out = [];
        for (let j = 0; j < steps.length; j++) {
            let state = "pending";
            if (gta && gta[steps[j].key] !== undefined && gta[steps[j].key] !== null) {
                const raw = gta[steps[j].key];
                const v = raw === true ? 1 : (raw === false ? 0 : numberOf(raw));
                state = v >= 1 ? "reached" : (v > 0 ? "partial" : "pending");
            } else if (j <= furthestIdx) {
                state = "reached";
            }
            out.push({ key: steps[j].key, label: steps[j].label, state: state });
        }
        return out;
    }
    readonly property var tagItems: {
        if (!hasBuild)
            return [];
        const tags = [];
        const rt = rtTextOf(build);
        if (rt.length > 0)
            tags.push({ text: rt, tone: "rt" });
        if (build.retired === true)
            tags.push({ text: "Retired", tone: "neutral" });
        if (build.isTeamBuild === true)
            tags.push({ text: "Team build · no public repo", tone: "neutral" });
        if (build.crashesPerHour !== null && build.crashesPerHour !== undefined && textOf(build.crashesText).length > 0)
            tags.push({ text: textOf(build.crashesText), tone: "neutral" });
        if (textOf(build.siteScoreText).length > 0)
            tags.push({ text: "Tracker " + build.siteScoreText, tone: "primary" });
        if (build.burst === true)
            tags.push({ text: "Report burst from new accounts", tone: "warning" });
        return tags;
    }

    implicitHeight: detailOuterCol.implicitHeight

    function resetScroll() {
        detailFlick.contentY = 0;
    }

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

    function isSafeUrl(url) {
        return /^https:\/\//.test(textOf(url));
    }

    function openLink(url) {
        const u = textOf(url);
        if (!isSafeUrl(u))
            return;
        if (typeof root.openUrlFn === "function")
            root.openUrlFn(u);
        else
            root.openUrlRequested(u);
    }

    function fpsRangeText() {
        if (!hasBuild)
            return "";
        if (textOf(build.fpsRangeText).length > 0)
            return textOf(build.fpsRangeText);
        const r = listOf(build.fpsRange);
        if (r.length === 2 && numberOf(r[1]) > 0)
            return Math.round(numberOf(r[0]) * 10) / 10 + "–" + Math.round(numberOf(r[1]) * 10) / 10;
        return "";
    }

    function featureFraction(f) {
        if (!f)
            return 0;
        if (f.fraction !== undefined && f.fraction !== null)
            return Math.max(0, Math.min(1, numberOf(f.fraction)));
        const s = numberOf(f.score);
        return Math.max(0, Math.min(1, s > 1 ? s / 100 : s));
    }

    function featureText(f) {
        if (!f)
            return "—";
        if (textOf(f.scoreText).length > 0)
            return textOf(f.scoreText);
        if (f.score === undefined || f.score === null)
            return "—";
        return Math.round(featureFraction(f) * 100) + "%";
    }

    component MetricTile: StyledRect {
        id: tile
        property string label: ""
        property string value: ""
        property color tileColor: Theme.chipSurface
        property color valueColor: Theme.onSurface

        height: tileCol.implicitHeight + Theme.spacingS * 2
        radius: Theme.cornerRadiusS
        color: tile.tileColor

        Column {
            id: tileCol
            anchors.left: parent.left
            anchors.right: parent.right
            anchors.verticalCenter: parent.verticalCenter
            anchors.margins: Theme.spacingS
            spacing: Theme.spacingXXS

            StyledText {
                width: parent.width
                text: tile.label
                font.pixelSize: Theme.fontSizeSmall
                color: Theme.onSurfaceVariant
                elide: Text.ElideRight
            }

            StyledText {
                width: parent.width
                text: tile.value.length > 0 ? tile.value : "—"
                font.pixelSize: Theme.fontSizeSmall
                font.weight: Theme.fontWeightBold
                color: tile.valueColor
                elide: Text.ElideRight
            }
        }
    }

    component CardTitle: Row {
        id: cardTitle
        property string iconName: ""
        property string title: ""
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
            width: Math.min(implicitWidth, cardTitle.width - cardTitleIcon.width - Theme.spacingXS)
            text: cardTitle.title
            font.pixelSize: Theme.fontSizeMedium
            font.weight: Theme.fontWeightBold
            color: Theme.onSurface
            elide: Text.ElideRight
            anchors.verticalCenter: parent.verticalCenter
        }
    }

    component ModeLine: Row {
        id: modeLine
        property string label: ""
        property string value: ""
        property color valueColor: Theme.onSurface

        spacing: Theme.spacingXS

        StyledText {
            id: modeLineLbl
            width: Math.min(implicitWidth, modeLine.width / 2)
            text: modeLine.label
            font.pixelSize: Theme.fontSizeSmall
            color: Theme.onSurfaceVariant
            elide: Text.ElideRight
        }

        StyledText {
            width: modeLine.width - modeLineLbl.width - Theme.spacingXS
            text: modeLine.value.length > 0 ? modeLine.value : "—"
            font.pixelSize: Theme.fontSizeSmall
            font.weight: Theme.fontWeightMedium
            color: modeLine.valueColor
            horizontalAlignment: Text.AlignRight
            elide: Text.ElideRight
        }
    }

    component ModeCard: StyledRect {
        id: modeCard
        required property var modelData

        readonly property var mode: modelData || {}
        readonly property string modeKey: root.textOf(mode.mode || mode.key || mode.rt)
        readonly property string modeLabel: {
            const l = root.textOf(mode.label || mode.rtLabel);
            if (l.length > 0)
                return l;
            return modeKey === "on" ? "RT on" : (modeKey === "off" ? "RT off" : modeKey);
        }
        readonly property bool hasData: mode.hasData !== false && root.numberOf(mode.testers) > 0
        readonly property bool counts: mode.counts === true
        readonly property bool isCurrent: root.hasBuild && modeKey.length > 0 && modeKey === root.textOf(root.build.rt)
        readonly property bool isNext: modeKey.length > 0 && modeKey === root.nextMode

        width: (modeRow.width - modeRow.spacing) / 2
        height: modeCol.implicitHeight + Theme.spacingS * 2
        radius: Theme.cornerRadiusS
        color: isNext ? Theme.withAlpha(Theme.info, 0.10) : (isCurrent ? Theme.withAlpha(Theme.primaryContainer, 0.38) : Theme.chipSurface)
        border.width: isNext ? Theme.outlineWidthFocused : Theme.outlineWidth
        border.color: isNext ? Theme.withAlpha(Theme.info, 0.75) : (isCurrent ? Theme.withAlpha(Theme.primary, 0.35) : Theme.outlineVariant)

        Column {
            id: modeCol
            anchors.left: parent.left
            anchors.right: parent.right
            anchors.top: parent.top
            anchors.margins: Theme.spacingS
            spacing: Theme.spacingXXS

            Row {
                width: parent.width
                spacing: Theme.spacingXS

                StyledText {
                    width: parent.width - modeBadge.width - Theme.spacingXS
                    text: modeCard.modeLabel
                    font.pixelSize: Theme.fontSizeSmall
                    font.weight: Theme.fontWeightBold
                    color: Theme.onSurface
                    elide: Text.ElideRight
                    anchors.verticalCenter: parent.verticalCenter
                }

                Rectangle {
                    id: modeBadge
                    width: modeBadgeLbl.implicitWidth + Theme.spacingS
                    height: modeBadgeLbl.implicitHeight + Theme.spacingXXS * 2
                    radius: Theme.cornerRadiusS
                    color: modeCard.counts ? Theme.withAlpha(Theme.success, 0.18) : Theme.chipSurfaceNested
                    anchors.verticalCenter: parent.verticalCenter

                    StyledText {
                        id: modeBadgeLbl
                        anchors.centerIn: parent
                        text: modeCard.counts ? "Ranked" : (modeCard.hasData ? "Waiting" : "No data")
                        font.pixelSize: Theme.fontSizeSmall
                        color: modeCard.counts ? Theme.success : Theme.onSurfaceVariant
                    }
                }
            }

            NumericText {
                width: parent.width
                text: modeCard.hasData && root.textOf(modeCard.mode.scoreText).length > 0 ? root.textOf(modeCard.mode.scoreText) : "—"
                font.pixelSize: Theme.fontSizeLarge
                font.weight: Theme.fontWeightBold
                color: modeCard.counts ? Theme.primary : Theme.onSurfaceVariant
                elide: Text.ElideRight
            }

            ModeLine {
                width: parent.width
                label: "Testers"
                value: modeCard.hasData
                    ? (root.numberOf(modeCard.mode.testers) >= root.minTesters ? String(root.numberOf(modeCard.mode.testers)) : (root.numberOf(modeCard.mode.testers) + " / " + root.minTesters))
                    : "0"
            }

            ModeLine {
                width: parent.width
                label: "FPS"
                value: modeCard.hasData ? root.textOf(modeCard.mode.fpsText) : ""
            }

            ModeLine {
                width: parent.width
                label: "Works on"
                value: modeCard.hasData ? root.textOf(modeCard.mode.worksShareText) : ""
            }

            ModeLine {
                width: parent.width
                label: "Crashes"
                value: modeCard.hasData ? root.textOf(modeCard.mode.crashesText) : ""
            }

            StyledText {
                visible: text.length > 0
                width: parent.width
                text: modeCard.counts ? "" : root.textOf(modeCard.mode.missingText)
                font.pixelSize: Theme.fontSizeSmall
                color: Theme.warning
                wrapMode: Text.WordWrap
            }

            Item {
                visible: !modeCard.counts && root.textOf(modeCard.mode.toGoText).length > 0
                width: parent.width
                height: modeToGo.height

                StateLayer {
                    anchors.fill: parent
                    tooltipText: root.textOf(modeCard.mode.toGoTip)
                    tooltipMultiline: true
                }

                ModeLine {
                    id: modeToGo
                    width: parent.width
                    label: root.textOf(modeCard.mode.toGoLabel).length > 0 ? root.textOf(modeCard.mode.toGoLabel) : "On the bar"
                    value: root.textOf(modeCard.mode.toGoText)
                    valueColor: Theme.info
                }
            }

            Item {
                visible: root.textOf(modeCard.mode.pointsText).length > 0
                width: parent.width
                height: modePoints.height

                StateLayer {
                    anchors.fill: parent
                    tooltipText: root.textOf(modeCard.mode.pointsTip)
                    tooltipMultiline: true
                }

                ModeLine {
                    id: modePoints
                    width: parent.width
                    label: "A report earns"
                    value: root.textOf(modeCard.mode.pointsText)
                    valueColor: Theme.info
                }
            }
        }
    }

    component LadderPill: Rectangle {
        id: ladderPill
        required property var modelData

        readonly property string stepState: root.textOf(modelData.state)
        readonly property color pillColor: stepState === "reached"
            ? Theme.withAlpha(Theme.primary, 0.16)
            : (stepState === "partial" ? Theme.withAlpha(Theme.secondary, 0.16) : Theme.chipSurfaceNested)
        readonly property color inkColor: stepState === "reached"
            ? Theme.primary
            : (stepState === "partial" ? Theme.secondary : Theme.onSurfaceVariant)

        width: Math.min(ladderRow.implicitWidth + Theme.spacingS * 2, ladderFlow.width)
        height: Math.max(Theme.iconSizeMedium, ladderLbl.implicitHeight + Theme.spacingXXS * 2)
        radius: Theme.cornerRadiusS
        color: ladderPill.pillColor

        Row {
            id: ladderRow
            anchors.centerIn: parent
            spacing: Theme.spacingXXS

            DIcon {
                id: ladderIcon
                name: ladderPill.stepState === "reached"
                    ? "check_circle"
                    : (ladderPill.stepState === "partial" ? "timelapse" : "radio_button_unchecked")
                size: Theme.iconSizeSmall
                color: ladderPill.inkColor
                anchors.verticalCenter: parent.verticalCenter
            }

            StyledText {
                id: ladderLbl
                width: Math.min(implicitWidth, ladderFlow.width - ladderIcon.width - Theme.spacingS * 2 - Theme.spacingXXS)
                text: ladderPill.modelData.label + (ladderPill.modelData.key === "playable" ? " · 30%" : "")
                font.pixelSize: Theme.fontSizeSmall
                font.weight: ladderPill.stepState === "pending" ? Font.Normal : Theme.fontWeightMedium
                color: ladderPill.inkColor
                elide: Text.ElideRight
                anchors.verticalCenter: parent.verticalCenter
            }
        }
    }

    component TrackRow: Column {
        id: trackRow
        required property var modelData
        required property int index

        readonly property var track: modelData || {}
        readonly property var fallbackLabels: ["Frame rate / 30 FPS", "Graphical fidelity", "Memory use"]

        width: tracksCol.width
        spacing: Theme.spacingXXS

        Row {
            width: parent.width

            StyledText {
                width: parent.width * 0.45
                text: root.textOf(trackRow.track.label).length > 0
                    ? (trackRow.track.key === "perf" ? (trackRow.track.label + " / 30 FPS") : root.textOf(trackRow.track.label))
                    : (trackRow.fallbackLabels[trackRow.index] || "")
                font.pixelSize: Theme.fontSizeSmall
                color: Theme.onSurface
                elide: Text.ElideRight
            }

            StyledText {
                width: parent.width * 0.55
                text: root.textOf(trackRow.track.valueText).length > 0 ? root.textOf(trackRow.track.valueText) : "—"
                font.pixelSize: Theme.fontSizeSmall
                color: Theme.onSurfaceVariant
                horizontalAlignment: Text.AlignRight
                elide: Text.ElideRight
            }
        }

        ProgressBarTrack {
            width: parent.width
            barHeight: Theme.spacingXS
            fraction: root.numberOf(trackRow.track.fraction)
            fillColor: Theme.primary
        }

        StyledText {
            visible: text.length > 0
            width: parent.width
            text: root.textOf(trackRow.track.subText)
            font.pixelSize: Theme.fontSizeSmall
            color: Theme.onSurfaceVariant
            wrapMode: Text.WordWrap
        }

        StyledText {
            visible: text.length > 0
            width: parent.width
            text: root.textOf(trackRow.track.needText)
            font.pixelSize: Theme.fontSizeSmall
            color: Theme.warning
            wrapMode: Text.WordWrap
        }
    }

    component FeatureCell: Column {
        id: featureCell
        required property var modelData

        width: (featureFlow.width - featureFlow.spacing) / 2
        spacing: Theme.spacingXXS

        Row {
            width: parent.width
            spacing: Theme.spacingXS

            StyledText {
                width: parent.width - featurePct.width - Theme.spacingXS
                text: root.textOf(featureCell.modelData.label)
                font.pixelSize: Theme.fontSizeSmall
                color: Theme.onSurface
                elide: Text.ElideRight
            }

            NumericText {
                id: featurePct
                text: root.featureText(featureCell.modelData)
                font.pixelSize: Theme.fontSizeSmall
                font.weight: Theme.fontWeightMedium
                color: Theme.onSurfaceVariant
            }
        }

        ProgressBarTrack {
            width: parent.width
            barHeight: Theme.spacingXS
            fraction: root.featureFraction(featureCell.modelData)
            fillColor: Theme.tertiary
        }
    }

    Column {
        id: detailOuterCol
        width: parent.width
        spacing: Theme.spacingS

        Row {
            id: topBar
            width: parent.width
            spacing: Theme.spacingXS

            readonly property real actionMaxW: Math.max(0, width - backBtn.width - spacing * 2)

            StyledRect {
                id: backBtn
                width: backRow.implicitWidth + Theme.spacingM * 2
                height: Theme.buttonHeightXS
                radius: Theme.fullRadius(width, height)
                color: Theme.chipSurface
                border.width: Theme.outlineWidth
                border.color: Theme.outlineVariant

                StateLayer {
                    anchors.fill: parent
                    onClicked: root.backRequested()
                }

                Row {
                    id: backRow
                    anchors.centerIn: parent
                    spacing: Theme.spacingXS

                    DIcon {
                        name: "arrow_back"
                        size: Theme.iconSizeSmall
                        color: Theme.onSurface
                        anchors.verticalCenter: parent.verticalCenter
                    }

                    StyledText {
                        text: "Back"
                        font.pixelSize: Theme.fontSizeSmall
                        font.weight: Theme.fontWeightMedium
                        color: Theme.onSurface
                        anchors.verticalCenter: parent.verticalCenter
                    }
                }
            }

            Item {
                width: Math.max(0, topBar.width - backBtn.width - actionRow.width - topBar.spacing * 2)
                height: Theme.outlineWidth
            }

            Row {
                id: actionRow
                spacing: Theme.spacingXS

                DButton {
                    id: reportBtn
                    visible: root.canReport
                    text: "Report"
                    variant: root.isWaiting ? "filled" : "outlined"
                    buttonHeight: Theme.buttonHeightXS
                    maximumWidth: topBar.actionMaxW
                    onClicked: root.openLink(root.build.reportUrl)
                }
            }
        }

        Row {
            id: linkRow
            visible: root.hasBuild && linkCount > 0
            width: parent.width
            spacing: Theme.spacingXS

            readonly property int linkCount: (root.hasStatsLink ? 1 : 0) + (root.hasFpsLink ? 1 : 0) + (root.hasCodeLink ? 1 : 0)
            readonly property real linkMaxW: linkCount > 0 ? (width - spacing * (linkCount - 1)) / linkCount : width

            DButton {
                id: statsBtn
                visible: root.hasStatsLink
                text: "Lab Stats"
                variant: "tonal"
                buttonHeight: Theme.buttonHeightXS
                maximumWidth: linkRow.linkMaxW
                onClicked: root.openLink(root.build.statsUrl)
            }

            DButton {
                id: fpsBtn
                visible: root.hasFpsLink
                text: "Estimate FPS"
                iconName: "speed"
                variant: "tonal"
                buttonHeight: Theme.buttonHeightXS
                maximumWidth: linkRow.linkMaxW
                tooltipText: "How this build runs on your PC, from testers with PCs like yours"
                onClicked: root.openLink(root.build.fpsUrl)
            }

            DButton {
                id: codeBtn
                visible: root.hasCodeLink
                text: root.codeLabel
                iconName: "open_in_new"
                variant: "tonal"
                buttonHeight: Theme.buttonHeightXS
                maximumWidth: linkRow.linkMaxW
                onClicked: root.openLink(root.build.openUrl)
            }
        }

        DFlickable {
            id: detailFlick
            visible: root.hasBuild
            width: parent.width
            height: Math.min(Theme.listItemTwoLineHeight * 6, detailContentCol.implicitHeight)
            contentWidth: width
            contentHeight: detailContentCol.implicitHeight
            clip: true

            Column {
                id: detailContentCol
                width: detailFlick.width
                spacing: Theme.spacingS

                StyledRect {
                    visible: root.isWaiting && root.statusLine.length > 0
                    width: parent.width
                    height: pointsRow.implicitHeight + Theme.spacingS * 2
                    radius: Theme.cornerRadiusM
                    color: root.isRetired ? Theme.withAlpha(Theme.surfaceVariant, 0.45) : Theme.withAlpha(Theme.info, 0.10)
                    border.width: root.isRetired ? Theme.outlineWidth : Theme.outlineWidthFocused
                    border.color: root.isRetired ? Theme.outlineVariant : Theme.withAlpha(Theme.info, 0.75)

                    Row {
                        id: pointsRow
                        anchors.left: parent.left
                        anchors.right: parent.right
                        anchors.top: parent.top
                        anchors.margins: Theme.spacingS
                        spacing: Theme.spacingS

                        StyledRect {
                            id: detailPointsPill
                            visible: detailPointsLbl.text.length > 0
                            width: visible ? detailPointsLbl.implicitWidth + Theme.spacingS * 2 : 0
                            height: detailPointsLbl.implicitHeight + Theme.spacingXXS * 2
                            radius: Theme.fullRadius(width, height)
                            color: Theme.withAlpha(Theme.info, 0.18)

                            StateLayer {
                                anchors.fill: parent
                                tooltipText: root.hasBuild ? root.textOf(root.build.pointsTip) : ""
                                tooltipMultiline: true
                                disabled: !root.canReport
                                onClicked: root.openLink(root.build.reportUrl)
                            }

                            StyledText {
                                id: detailPointsLbl
                                anchors.centerIn: parent
                                text: root.hasBuild ? root.textOf(root.build.pointsText) : ""
                                font.pixelSize: Theme.fontSizeSmall
                                font.weight: Theme.fontWeightBold
                                color: Theme.info
                            }
                        }

                        StyledText {
                            width: detailPointsPill.visible ? pointsRow.width - detailPointsPill.width - pointsRow.spacing : pointsRow.width
                            text: root.statusLine
                            font.pixelSize: Theme.fontSizeSmall
                            color: Theme.onSurface
                            wrapMode: Text.WordWrap
                        }
                    }
                }

                StyledRect {
                    width: parent.width
                    height: overviewCol.implicitHeight + Theme.spacingM * 2
                    radius: Theme.cornerRadiusM
                    color: Theme.cardSurface
                    border.width: Theme.outlineWidth
                    border.color: Theme.outlineVariant

                    Column {
                        id: overviewCol
                        anchors.left: parent.left
                        anchors.right: parent.right
                        anchors.top: parent.top
                        anchors.margins: Theme.spacingM
                        spacing: Theme.spacingS

                        Row {
                            width: parent.width
                            spacing: Theme.spacingS

                            Column {
                                width: parent.width - detailScoreCol.width - Theme.spacingS
                                spacing: Theme.spacingXXS
                                anchors.verticalCenter: parent.verticalCenter

                                StyledText {
                                    width: parent.width
                                    text: root.hasBuild ? root.textOf(root.build.name) : ""
                                    font.pixelSize: Theme.fontSizeLarge
                                    font.weight: Theme.fontWeightBold
                                    color: Theme.onSurface
                                    elide: Text.ElideRight
                                }

                                StyledText {
                                    width: parent.width
                                    text: root.hasBuild && root.isSafeUrl(root.build.openUrl) && root.textOf(root.build.repo).length > 0
                                        ? root.textOf(root.build.repo)
                                        : (root.hasBuild && root.build.offGitHub === true ? root.textOf(root.build.displayRepo) : "No public repository")
                                    font.pixelSize: Theme.fontSizeSmall
                                    color: Theme.onSurfaceVariant
                                    wrapMode: Text.WordWrap
                                }

                                StyledText {
                                    visible: text.length > 0
                                    width: parent.width
                                    text: root.hasBuild && root.textOf(root.build.effortName).length > 0
                                        ? ("Tracker entry: " + root.build.effortName)
                                        : ""
                                    font.pixelSize: Theme.fontSizeSmall
                                    color: Theme.primary
                                    elide: Text.ElideRight
                                }
                            }

                            Column {
                                id: detailScoreCol
                                width: Math.max(detailPct.implicitWidth, detailStage.implicitWidth)
                                spacing: Theme.spacingXXS
                                anchors.verticalCenter: parent.verticalCenter

                                NumericText {
                                    id: detailPct
                                    anchors.right: parent.right
                                    text: root.displayScoreText
                                    font.pixelSize: Theme.fontSizeXLarge
                                    font.weight: root.isQualified ? Theme.fontWeightBold : Theme.fontWeightMedium
                                    color: root.isQualified ? Theme.primary : Theme.onSurfaceVariant

                                    StateLayer {
                                        anchors.fill: parent
                                        disabled: root.isQualified || !root.hasBuild
                                        tooltipText: root.hasBuild && !root.isQualified ? root.textOf(root.build.scoreSoFarTip) : ""
                                        tooltipMultiline: true
                                    }
                                }

                                StyledText {
                                    id: detailStage
                                    anchors.right: parent.right
                                    text: root.hasBuild ? root.textOf(root.build.reachedLabel) : ""
                                    font.pixelSize: Theme.fontSizeSmall
                                    font.weight: Theme.fontWeightMedium
                                    color: Theme.onSurfaceVariant
                                }
                            }
                        }

                        ProgressBarTrack {
                            width: parent.width
                            barHeight: Theme.spacingXS + Theme.spacingXXS
                            fraction: root.displayFraction
                            fillColor: root.isQualified ? Theme.primary : Theme.withAlpha(Theme.secondary, 0.6)
                            showPlayableMark: true
                            playableMarkFraction: 0.3
                        }

                        Row {
                            visible: root.noticeText.length > 0
                            width: parent.width
                            spacing: Theme.spacingXS

                            DIcon {
                                id: detailNoticeIcon
                                name: "warning"
                                size: Theme.iconSizeSmall
                                color: Theme.warning
                            }

                            StyledText {
                                width: parent.width - detailNoticeIcon.width - Theme.spacingXS
                                text: root.noticeText
                                font.pixelSize: Theme.fontSizeSmall
                                color: Theme.warning
                                wrapMode: Text.WordWrap
                            }
                        }

                        StyledRect {
                            visible: root.sourceText.length > 0
                            width: parent.width
                            height: sourceCol.implicitHeight + Theme.spacingS * 2
                            radius: Theme.cornerRadiusS
                            color: Theme.withAlpha(Theme.warning, 0.12)
                            border.width: Theme.outlineWidth
                            border.color: Theme.withAlpha(Theme.warning, 0.45)

                            Column {
                                id: sourceCol
                                anchors.left: parent.left
                                anchors.right: parent.right
                                anchors.top: parent.top
                                anchors.margins: Theme.spacingS
                                spacing: Theme.spacingXXS

                                Row {
                                    width: parent.width
                                    spacing: Theme.spacingXS

                                    DIcon {
                                        id: sourceIcon
                                        name: "warning"
                                        size: Theme.iconSizeSmall
                                        color: Theme.warning
                                        anchors.verticalCenter: parent.verticalCenter
                                    }

                                    StyledText {
                                        width: parent.width - sourceIcon.width - Theme.spacingXS
                                        text: "Where the build files come from"
                                        font.pixelSize: Theme.fontSizeSmall
                                        font.weight: Theme.fontWeightBold
                                        color: Theme.warning
                                        elide: Text.ElideRight
                                        anchors.verticalCenter: parent.verticalCenter
                                    }
                                }

                                StyledText {
                                    width: parent.width
                                    text: root.sourceText
                                    font.pixelSize: Theme.fontSizeSmall
                                    color: Theme.onSurface
                                    wrapMode: Text.WordWrap
                                }
                            }
                        }

                        Row {
                            id: metricRow
                            width: parent.width
                            spacing: Theme.spacingXS

                            readonly property real tileW: (width - spacing * 2) / 3

                            MetricTile {
                                width: metricRow.tileW
                                label: root.fpsRangeText().length > 0 ? ("FPS · " + root.fpsRangeText()) : "FPS"
                                value: root.hasBuild && root.numberOf(root.build.fps) > 0 ? root.textOf(root.build.fpsText) : "—"
                                tileColor: root.hasBuild && root.numberOf(root.build.fps) > 0
                                    ? Theme.withAlpha(Theme.primaryContainer, 0.65)
                                    : Theme.chipSurface
                                valueColor: root.hasBuild && root.numberOf(root.build.fps) > 0 ? Theme.primary : Theme.onSurface
                            }

                            MetricTile {
                                width: metricRow.tileW
                                label: "Works on"
                                value: root.hasBuild ? root.textOf(root.build.worksShareText) : ""
                            }

                            MetricTile {
                                width: metricRow.tileW
                                label: "Testers"
                                value: !root.hasBuild
                                    ? ""
                                    : (root.isApiOnly
                                        ? (root.numberOf(root.build.liveTesters) + " so far")
                                        : (root.numberOf(root.build.testers) + " (" + root.numberOf(root.build.reports) + " rep)"))
                            }
                        }

                        Column {
                            id: runsOnBlock
                            visible: root.runsOnItems.length > 0
                            width: parent.width
                            spacing: Theme.spacingXXS

                            StyledText {
                                width: parent.width
                                text: "Runs on"
                                font.pixelSize: Theme.fontSizeSmall
                                font.weight: Theme.fontWeightMedium
                                color: Theme.onSurfaceVariant
                            }

                            Flow {
                                id: runsFlow
                                width: parent.width
                                spacing: Theme.spacingXS

                                Repeater {
                                    model: root.runsOnItems

                                    delegate: Rectangle {
                                        id: runsTag
                                        required property var modelData
                                        readonly property bool poor: modelData.poor === true
                                        readonly property bool claimed: modelData.claimed === true

                                        width: Math.min(runsTagLbl.implicitWidth + Theme.spacingS * 2, runsFlow.width)
                                        height: Math.max(Theme.iconSizeMedium, runsTagLbl.implicitHeight + Theme.spacingXXS * 2)
                                        radius: Theme.cornerRadiusS
                                        color: runsTag.poor
                                            ? Theme.withAlpha(Theme.error, 0.10)
                                            : (runsTag.claimed ? Theme.withAlpha(Theme.success, 0) : Theme.withAlpha(Theme.success, 0.12))
                                        border.width: runsTag.claimed ? Theme.outlineWidth : 0
                                        border.color: Theme.outline

                                        StateLayer {
                                            anchors.fill: parent
                                            tooltipText: root.textOf(runsTag.modelData.tip)
                                            tooltipMultiline: true
                                        }

                                        StyledText {
                                            id: runsTagLbl
                                            anchors.centerIn: parent
                                            width: Math.min(implicitWidth, runsFlow.width - Theme.spacingS * 2)
                                            text: root.textOf(runsTag.modelData.detailLabel)
                                            font.pixelSize: Theme.fontSizeSmall
                                            font.strikeout: runsTag.poor
                                            font.italic: runsTag.claimed
                                            color: runsTag.poor ? Theme.withAlpha(Theme.onSurfaceVariant, 0.7) : Theme.onSurface
                                            elide: Text.ElideRight
                                        }
                                    }
                                }
                            }
                        }

                        StyledText {
                            id: modsLine
                            visible: root.modsText.length > 0
                            width: parent.width
                            text: root.modsText
                            font.pixelSize: Theme.fontSizeSmall
                            color: Theme.onSurfaceVariant
                            wrapMode: Text.WordWrap
                        }

                        Flow {
                            id: tagFlow
                            visible: root.tagItems.length > 0
                            width: parent.width
                            spacing: Theme.spacingXS

                            Repeater {
                                model: root.tagItems

                                delegate: Rectangle {
                                    id: tagChip
                                    required property var modelData
                                    readonly property string tone: root.textOf(modelData.tone)

                                    width: Math.min(tagLbl.implicitWidth + Theme.spacingS * 2, tagFlow.width)
                                    height: Math.max(Theme.iconSizeMedium, tagLbl.implicitHeight + Theme.spacingXXS * 2)
                                    radius: Theme.cornerRadiusS
                                    color: tagChip.tone === "warning"
                                        ? Theme.withAlpha(Theme.warning, 0.18)
                                        : (tagChip.tone === "primary"
                                            ? Theme.withAlpha(Theme.primary, 0.14)
                                            : (tagChip.tone === "rt" ? Theme.withAlpha(Theme.tertiary, 0.16) : Theme.chipSurfaceNested))

                                    StyledText {
                                        id: tagLbl
                                        anchors.centerIn: parent
                                        width: Math.min(implicitWidth, tagFlow.width - Theme.spacingS * 2)
                                        text: root.textOf(tagChip.modelData.text)
                                        font.pixelSize: Theme.fontSizeSmall
                                        color: tagChip.tone === "warning"
                                            ? Theme.warning
                                            : (tagChip.tone === "primary"
                                                ? Theme.primary
                                                : (tagChip.tone === "rt" ? Theme.tertiary : Theme.onSurfaceVariant))
                                        elide: Text.ElideRight
                                    }
                                }
                            }
                        }
                    }
                }

                StyledRect {
                    visible: root.modeItems.length > 0
                    width: parent.width
                    height: modesCol.implicitHeight + Theme.spacingM * 2
                    radius: Theme.cornerRadiusM
                    color: Theme.cardSurface
                    border.width: Theme.outlineWidth
                    border.color: Theme.outlineVariant

                    Column {
                        id: modesCol
                        anchors.left: parent.left
                        anchors.right: parent.right
                        anchors.top: parent.top
                        anchors.margins: Theme.spacingM
                        spacing: Theme.spacingS

                        CardTitle {
                            width: parent.width
                            iconName: "compare_arrows"
                            title: "RT on vs RT off"
                            accentColor: Theme.tertiary
                        }

                        StyledText {
                            width: parent.width
                            text: "Each RT mode is scored on its own. A mode goes on the bar once " + root.minTesters
                                + " people have tested it and its frame rate, fidelity and memory use are all measured."
                            font.pixelSize: Theme.fontSizeSmall
                            color: Theme.onSurfaceVariant
                            wrapMode: Text.WordWrap
                        }

                        Row {
                            id: modeRow
                            width: parent.width
                            spacing: Theme.spacingXS

                            Repeater {
                                model: root.modeItems

                                delegate: ModeCard {}
                            }
                        }
                    }
                }

                StyledRect {
                    width: parent.width
                    height: ladderCardCol.implicitHeight + Theme.spacingM * 2
                    radius: Theme.cornerRadiusM
                    color: Theme.cardSurface
                    border.width: Theme.outlineWidth
                    border.color: Theme.outlineVariant

                    Column {
                        id: ladderCardCol
                        anchors.left: parent.left
                        anchors.right: parent.right
                        anchors.top: parent.top
                        anchors.margins: Theme.spacingM
                        spacing: Theme.spacingS

                        CardTitle {
                            width: parent.width
                            iconName: "stairs"
                            title: "Lab ladder & three tracks"
                        }

                        StyledText {
                            width: parent.width
                            text: "Ladder steps fill the bar up to Playable at 30%. After that, frame rate, fidelity and memory decide the rest."
                            font.pixelSize: Theme.fontSizeSmall
                            color: Theme.onSurfaceVariant
                            wrapMode: Text.WordWrap
                        }

                        Flow {
                            id: ladderFlow
                            width: parent.width
                            spacing: Theme.spacingXS

                            Repeater {
                                model: root.ladderItems

                                delegate: LadderPill {}
                            }
                        }

                        Rectangle {
                            width: parent.width
                            height: Theme.outlineWidth
                            color: Theme.outlineVariant
                        }

                        StyledText {
                            visible: root.trackItems.length === 0
                            width: parent.width
                            text: "Track scores appear once enough testers reach Playable."
                            font.pixelSize: Theme.fontSizeSmall
                            color: Theme.onSurfaceVariant
                            wrapMode: Text.WordWrap
                        }

                        Column {
                            id: tracksCol
                            visible: root.trackItems.length > 0
                            width: parent.width
                            spacing: Theme.spacingS

                            Repeater {
                                model: root.trackItems

                                delegate: TrackRow {}
                            }
                        }
                    }
                }

                StyledRect {
                    visible: root.featureItems.length > 0
                    width: parent.width
                    height: featuresCol.implicitHeight + Theme.spacingM * 2
                    radius: Theme.cornerRadiusM
                    color: Theme.cardSurface
                    border.width: Theme.outlineWidth
                    border.color: Theme.outlineVariant

                    Column {
                        id: featuresCol
                        anchors.left: parent.left
                        anchors.right: parent.right
                        anchors.top: parent.top
                        anchors.margins: Theme.spacingM
                        spacing: Theme.spacingS

                        CardTitle {
                            width: parent.width
                            iconName: "palette"
                            title: "Visual features"
                            accentColor: Theme.tertiary
                        }

                        StyledText {
                            width: parent.width
                            text: "How close testers rate each feature to Xbox Series X."
                            font.pixelSize: Theme.fontSizeSmall
                            color: Theme.onSurfaceVariant
                            wrapMode: Text.WordWrap
                        }

                        Flow {
                            id: featureFlow
                            width: parent.width
                            spacing: Theme.spacingS

                            Repeater {
                                model: root.featureItems

                                delegate: FeatureCell {}
                            }
                        }
                    }
                }
            }
        }
    }
}
