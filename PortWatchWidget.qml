pragma ComponentBehavior: Bound

import QtQuick
import Quickshell
import qs.Common
import qs.Services
import qs.Widgets
import qs.DCommon.Widgets
import qs.Modules.Plugins
import "PortWatchModel.js" as Model

PluginComponent {
    id: root

    property var popoutService: null

    readonly property string trackerDataUrl: "https://portwatch-vi.xyz/data/tracker.json"
    readonly property string communityDataUrl: "https://portwatch-vi.xyz/data/community.json"
    readonly property string pinnedDataUrl: "https://portwatch-vi.xyz/data/pinned.json"
    readonly property string labApiUrl: "https://portwatch-vi.xyz/api/lab/builds"
    readonly property string siteUrl: "https://portwatch-vi.xyz/"
    readonly property string labPageUrl: "https://portwatch-vi.xyz/lab/"

    readonly property string topBarSource: pluginData.topBarSource === "tracker" ? "tracker" : "lab"
    readonly property string defaultTab: (pluginData.defaultTab === "tracker" || pluginData.defaultTab === "activity")
        ? pluginData.defaultTab
        : "lab"
    readonly property string barDisplayMode: pluginData.barDisplayMode || "nameAndPct"
    readonly property bool showBarFps: pluginData.showBarFps === true
    readonly property bool includePrivateInTop: pluginData.includePrivateInTop === true
    readonly property int refreshIntervalMinutes: {
        const mins = parseInt(pluginData.refreshIntervalMinutes, 10);
        return (Number.isFinite(mins) && mins >= 1) ? Math.min(1440, mins) : 15;
    }

    readonly property string instanceId: Math.random().toString(36).substring(2)
    property var _fetchSerials: ({ tracker: 0, community: 0, labApi: 0, pinned: 0 })
    property bool _inFlightTracker: false
    property bool _inFlightCommunity: false
    property int _relativeTick: 0
    property bool _popoutVisible: false

    PluginGlobalVar {
        id: globalRawData
        varName: "rawData"
        defaultValue: null
    }

    PluginGlobalVar {
        id: globalCommunityData
        varName: "communityData"
        defaultValue: null
    }

    PluginGlobalVar {
        id: globalLabApiData
        varName: "labApiData"
        defaultValue: null
    }

    PluginGlobalVar {
        id: globalPinnedData
        varName: "pinnedData"
        defaultValue: null
    }

    PluginGlobalVar {
        id: globalFetchingTracker
        varName: "isFetchingTracker"
        defaultValue: false
    }

    PluginGlobalVar {
        id: globalFetchingCommunity
        varName: "isFetchingCommunity"
        defaultValue: false
    }

    PluginGlobalVar {
        id: globalLastErrorTracker
        varName: "lastErrorTracker"
        defaultValue: ""
    }

    PluginGlobalVar {
        id: globalLastErrorCommunity
        varName: "lastErrorCommunity"
        defaultValue: ""
    }

    PluginGlobalVar {
        id: globalLastFetchedAt
        varName: "lastFetchedAt"
        defaultValue: 0
    }

    PluginGlobalVar {
        id: globalLastLabApiAt
        varName: "lastLabApiAt"
        defaultValue: 0
    }

    PluginGlobalVar {
        id: globalOwnerId
        varName: "ownerId"
        defaultValue: ""
    }

    PluginGlobalVar {
        id: globalActiveTab
        varName: "activeTab"
        defaultValue: ""
    }

    PluginGlobalVar {
        id: globalActiveFilter
        varName: "activeFilter"
        defaultValue: "race"
    }

    PluginGlobalVar {
        id: globalTrackerGpu
        varName: "trackerGpu"
        defaultValue: ""
    }

    PluginGlobalVar {
        id: globalTrackerSort
        varName: "trackerSort"
        defaultValue: "score"
    }

    PluginGlobalVar {
        id: globalLabRtMode
        varName: "labRtMode"
        defaultValue: ""
    }

    PluginGlobalVar {
        id: globalLabSort
        varName: "labSort"
        defaultValue: "score"
    }

    readonly property bool isFetchingTracker: globalFetchingTracker.value === true
    readonly property bool isFetchingCommunity: globalFetchingCommunity.value === true
    readonly property bool isFetchingAny: isFetchingTracker || isFetchingCommunity
    readonly property string trackerError: globalLastErrorTracker.value || ""
    readonly property string labError: globalLastErrorCommunity.value || ""
    readonly property string currentError: effectiveTab === "lab"
        ? (labError || trackerError)
        : (trackerError || labError)
    readonly property string effectiveTab: {
        const stored = globalActiveTab.value;
        if (stored === "lab" || stored === "tracker" || stored === "activity")
            return stored;
        return root.defaultTab;
    }

    readonly property var dashboard: {
        void root._relativeTick;
        return Model.buildDashboardModel(
            globalRawData.value,
            globalCommunityData.value,
            globalLabApiData.value,
            {
                topBarSource: root.topBarSource,
                includePrivateInTop: root.includePrivateInTop,
                gpuFilter: globalTrackerGpu.value || "",
                trackerSort: globalTrackerSort.value || "score",
                labRtMode: globalLabRtMode.value || "",
                labSort: globalLabSort.value || "score",
                pinned: globalPinnedData.value
            },
            Date.now()
        );
    }

    readonly property var model: dashboard.tracker
    readonly property var labModel: dashboard.lab
    readonly property var activityModel: dashboard.activity
    readonly property var barLeader: dashboard.barLeader
    readonly property bool hasData: dashboard.valid && barLeader !== null

    readonly property color pillIconAccent: {
        if (!hasData && currentError.length > 0)
            return Theme.error;
        if (hasData && barLeader.playable)
            return Theme.primary;
        return Theme.widgetIconColor;
    }

    readonly property string horizontalRepoLabel: {
        if (!hasData)
            return currentError.length > 0 ? "PortWatch !" : "PortWatch";
        if (barDisplayMode === "pctOnly")
            return "";
        if (barDisplayMode === "compact")
            return "VI";
        return barLeader.name;
    }

    readonly property string horizontalPctLabel: {
        if (!hasData)
            return isFetchingAny ? "…" : "";
        let text = barLeader.scoreText;
        if (showBarFps && barLeader.hasFps && barLeader.fpsShort)
            text += " • " + barLeader.fpsShort;
        return text;
    }

    readonly property string verticalPillText: {
        if (!hasData)
            return isFetchingAny ? "…" : "VI";
        return Math.round(barLeader.score) + "%";
    }

    function openExternalUrl(url) {
        if (!url || !/^https:\/\//.test(url))
            return;
        if (!Qt.openUrlExternally(url))
            Quickshell.execDetached(["xdg-open", url]);
    }

    function setActiveTab(nextTab) {
        if (nextTab === "lab" || nextTab === "tracker" || nextTab === "activity")
            globalActiveTab.set(nextTab);
    }

    function findEffortById(effortId) {
        return Model.findTrackerItem(model, effortId);
    }

    function findLabBuildById(buildId, tab) {
        return Model.findLabItem(labModel, buildId, tab || "");
    }

    function fetchJson(key, procId, url, validateFn, onSuccess, onFailure, onFinally) {
        const serial = (_fetchSerials[key] || 0) + 1;
        _fetchSerials[key] = serial;
        const cacheUrl = url + (url.indexOf("?") === -1 ? "?ts=" : "&ts=") + Math.floor(Date.now() / 60000);

        Proc.runCommand(
            procId,
            [Proc.dmsBin, "dl", "--connect-timeout", "8", "--timeout", "15", cacheUrl],
            (stdout, exitCode) => {
                if (_fetchSerials[key] !== serial)
                    return;
                if (onFinally)
                    onFinally();

                if (exitCode === 0 && stdout && stdout.trim().length > 0) {
                    try {
                        const parsed = JSON.parse(stdout);
                        if (validateFn(parsed)) {
                            onSuccess(parsed);
                            return;
                        }
                        if (onFailure)
                            onFailure("Invalid data shape.");
                        return;
                    } catch (e) {
                        if (onFailure)
                            onFailure("Invalid JSON response.");
                        return;
                    }
                }
                if (onFailure)
                    onFailure("Network request failed.");
            },
            50,
            20000,
            root
        );
    }

    function compactTrackerCache(parsed) {
        return Model.compactTrackerData(parsed);
    }

    function fetchTrackerData(force) {
        if (!force && isFetchingTracker)
            return;
        _inFlightTracker = true;
        globalFetchingTracker.set(true);
        if (force)
            globalLastErrorTracker.set("");

        fetchJson(
            "tracker",
            "portwatchVi.fetch." + root.instanceId,
            trackerDataUrl,
            parsed => parsed && Array.isArray(parsed.efforts),
            parsed => {
                globalRawData.set(parsed);
                globalLastErrorTracker.set("");
                globalLastFetchedAt.set(Date.now());
                if (pluginService)
                    pluginService.savePluginState("portwatchVi", "cachedTracker", compactTrackerCache(parsed));
            },
            err => {
                globalLastErrorTracker.set(err === "Network request failed."
                    ? "Could not reach portwatch-vi.xyz."
                    : "Invalid tracker JSON from portwatch-vi.xyz.");
            },
            () => {
                _inFlightTracker = false;
                globalFetchingTracker.set(false);
            }
        );
    }

    function fetchCommunityData(force) {
        if (!force && isFetchingCommunity)
            return;
        _inFlightCommunity = true;
        globalFetchingCommunity.set(true);
        if (force)
            globalLastErrorCommunity.set("");

        fetchJson(
            "community",
            "portwatchVi.fetchCommunity." + root.instanceId,
            communityDataUrl,
            parsed => Model.isLabCommunity(parsed),
            parsed => {
                const compact = Model.labCommunityCache(parsed);
                globalCommunityData.set(compact);
                globalLastErrorCommunity.set("");
                globalLastFetchedAt.set(Date.now());
                if (pluginService)
                    pluginService.savePluginState("portwatchVi", "cachedCommunity", JSON.stringify(compact));
            },
            err => {
                globalLastErrorCommunity.set(err === "Network request failed."
                    ? "Could not reach PortWatch Lab data on portwatch-vi.xyz."
                    : "Invalid Lab JSON from portwatch-vi.xyz.");
            },
            () => {
                _inFlightCommunity = false;
                globalFetchingCommunity.set(false);
            }
        );
    }

    function fetchLabApiData(force) {
        const staleMs = 3 * 60 * 1000;
        if (!force && globalLastLabApiAt.value > 0 && (Date.now() - globalLastLabApiAt.value) < staleMs)
            return;

        fetchJson(
            "labApi",
            "portwatchVi.fetchLabApi." + root.instanceId,
            labApiUrl,
            parsed => parsed && (Array.isArray(parsed) || Array.isArray(parsed.builds)),
            parsed => {
                globalLabApiData.set(parsed);
                globalLastLabApiAt.set(Date.now());
                if (pluginService)
                    pluginService.savePluginState("portwatchVi", "cachedLabApi", parsed);
            },
            null,
            null
        );
    }

    function compactPinnedCache(parsed) {
        return {
            show: parsed.show !== false,
            name: typeof parsed.name === "string" ? parsed.name.trim().slice(0, Model.PINNED_NAME_MAX) : "",
            text: Model.pinnedTextOf(parsed.text),
            cta: Model.pinnedCtaCacheOf(parsed.cta),
            updated: typeof parsed.updated === "string" ? parsed.updated : ""
        };
    }

    function fetchPinnedData() {
        fetchJson(
            "pinned",
            "portwatchVi.fetchPinned." + root.instanceId,
            pinnedDataUrl,
            parsed => !!parsed && typeof parsed === "object" && !Model.isList(parsed),
            parsed => {
                const compact = compactPinnedCache(parsed);
                globalPinnedData.set(compact);
                if (pluginService)
                    pluginService.savePluginState("portwatchVi", "cachedPinned", compact);
            },
            null,
            null
        );
    }

    function fetchAllData(force, includeLabApi) {
        if (!force && globalLastFetchedAt.value > 0 && (Date.now() - globalLastFetchedAt.value) < 60000) {
            if (includeLabApi)
                fetchLabApiData(false);
            return;
        }
        fetchTrackerData(force);
        fetchPinnedData();
        fetchCommunityData(force);
        if (force || includeLabApi || _popoutVisible)
            fetchLabApiData(force);
        if (force)
            fetchModsData(true);
    }

    function maybeBackgroundRefresh() {
        const staleMs = 3 * 60 * 1000;
        const needPrimary = globalLastFetchedAt.value === 0 || (Date.now() - globalLastFetchedAt.value) >= staleMs;
        if (needPrimary)
            fetchAllData(false, true);
        else
            fetchLabApiData(false);
    }

    readonly property string modsDataUrl: "https://portwatch-vi.xyz/data/mods.json"
    readonly property int modsMinGapMs: 30 * 60 * 1000
    property bool _inFlightMods: false
    readonly property bool isFetchingMods: globalFetchingMods.value === true
    readonly property string modsError: globalLastErrorMods.value || ""
    readonly property string modsErrorText: Model.modsErrorNote(modsModel.valid === true, globalLastErrorModsKind.value || "", modsError)
    readonly property var modsModel: {
        void root._relativeTick;
        return Model.buildModsModel(globalModsData.value, Date.now());
    }

    PluginGlobalVar {
        id: globalModsData
        varName: "modsData"
        defaultValue: null
    }

    PluginGlobalVar {
        id: globalFetchingMods
        varName: "isFetchingMods"
        defaultValue: false
    }

    PluginGlobalVar {
        id: globalLastErrorMods
        varName: "lastErrorMods"
        defaultValue: ""
    }

    PluginGlobalVar {
        id: globalLastErrorModsKind
        varName: "lastErrorModsKind"
        defaultValue: ""
    }

    PluginGlobalVar {
        id: globalModsAttemptAt
        varName: "modsAttemptAt"
        defaultValue: 0
    }

    function fetchModsData(force) {
        if (isFetchingMods)
            return;
        const lastAttempt = Number(globalModsAttemptAt.value) || 0;
        if (!force && lastAttempt > 0 && (Date.now() - lastAttempt) < modsMinGapMs)
            return;
        _inFlightMods = true;
        globalFetchingMods.set(true);
        globalModsAttemptAt.set(Date.now());
        if (force) {
            globalLastErrorMods.set("");
            globalLastErrorModsKind.set("");
        }

        fetchJson(
            "mods",
            "portwatchVi.fetchMods." + root.instanceId,
            modsDataUrl,
            parsed => parsed && Model.isList(parsed.mods),
            parsed => {
                const compact = Model.compactModsCache(parsed);
                globalModsData.set(compact);
                globalLastErrorMods.set("");
                globalLastErrorModsKind.set("");
                if (pluginService)
                    pluginService.savePluginState("portwatchVi", "cachedMods", compact);
            },
            err => {
                const network = err === "Network request failed.";
                globalLastErrorModsKind.set(network ? "network" : "invalid");
                globalLastErrorMods.set(network ? "Could not reach portwatch-vi.xyz." : "Invalid mods JSON from portwatch-vi.xyz.");
            },
            () => {
                _inFlightMods = false;
                globalFetchingMods.set(false);
            }
        );
    }

    function maybeFetchMods() {
        if (root._popoutVisible && root.effectiveTab === "activity")
            fetchModsData(false);
    }

    onEffectiveTabChanged: Qt.callLater(root.maybeFetchMods)

    function ensureOwner() {
        if (root.surfaceLive && !globalOwnerId.value)
            globalOwnerId.set(root.instanceId);
    }

    function _bootstrapState() {
        if (pluginService) {
            if (globalRawData.value === null) {
                const cachedTracker = pluginService.loadPluginState("portwatchVi", "cachedTracker", null);
                if (cachedTracker && Model.isList(cachedTracker.efforts))
                    globalRawData.set(cachedTracker);
            }
            if (globalCommunityData.value === null) {
                const cachedCommunity = Model.labCommunityFromCache(pluginService.loadPluginState("portwatchVi", "cachedCommunity", null));
                if (cachedCommunity)
                    globalCommunityData.set(cachedCommunity);
            }
            if (globalPinnedData.value === null) {
                const cachedPinned = pluginService.loadPluginState("portwatchVi", "cachedPinned", null);
                if (cachedPinned && typeof cachedPinned === "object" && !Model.isList(cachedPinned))
                    globalPinnedData.set(cachedPinned);
            }
            if (globalModsData.value === null) {
                const cachedMods = pluginService.loadPluginState("portwatchVi", "cachedMods", null);
                if (cachedMods && Model.isList(cachedMods.mods))
                    globalModsData.set(cachedMods);
            }
            if (globalLabApiData.value === null) {
                const cachedApi = pluginService.loadPluginState("portwatchVi", "cachedLabApi", null);
                if (cachedApi && (Model.isList(cachedApi) || Model.isList(cachedApi.builds)))
                    globalLabApiData.set(cachedApi);
            }
        }
        ensureOwner();
    }

    function _releaseOwnerState() {
        Proc.release("portwatchVi.fetch." + root.instanceId);
        Proc.release("portwatchVi.fetchCommunity." + root.instanceId);
        Proc.release("portwatchVi.fetchLabApi." + root.instanceId);
        Proc.release("portwatchVi.fetchPinned." + root.instanceId);
        Proc.release("portwatchVi.fetchMods." + root.instanceId);
        if (_inFlightMods) {
            _inFlightMods = false;
            globalFetchingMods.set(false);
        }
        if (_inFlightTracker) {
            _inFlightTracker = false;
            globalFetchingTracker.set(false);
        }
        if (_inFlightCommunity) {
            _inFlightCommunity = false;
            globalFetchingCommunity.set(false);
        }
        if (globalOwnerId.value === root.instanceId)
            globalOwnerId.set("");
    }

    onPluginServiceChanged: _bootstrapState()

    onSurfaceLiveChanged: {
        if (root.surfaceLive) {
            ensureOwner();
            if (globalOwnerId.value === root.instanceId && globalLastFetchedAt.value > 0
                    && (Date.now() - globalLastFetchedAt.value) >= root.refreshIntervalMinutes * 60 * 1000) {
                fetchAllData(false, root._popoutVisible);
            }
        } else {
            _releaseOwnerState();
        }
    }

    Component.onCompleted: {
        _bootstrapState();
        initFetchTimer.start();
    }

    Component.onDestruction: {
        ownerClaimTimer.stop();
        initFetchTimer.stop();
        _releaseOwnerState();
    }

    Connections {
        target: globalOwnerId
        function onValueChanged() {
            if (root.surfaceLive && !globalOwnerId.value)
                ownerClaimTimer.restart();
        }
    }

    Timer {
        id: ownerClaimTimer
        interval: 0
        repeat: false
        onTriggered: root.ensureOwner()
    }

    Timer {
        id: initFetchTimer
        interval: 250
        repeat: false
        onTriggered: {
            root.ensureOwner();
            if (globalOwnerId.value === root.instanceId)
                root.fetchAllData(false, root._popoutVisible);
        }
    }

    Timer {
        id: refreshTimer
        interval: root.refreshIntervalMinutes * 60 * 1000
        repeat: true
        running: root.surfaceLive && globalOwnerId.value === root.instanceId
        onTriggered: root.fetchAllData(false, root._popoutVisible)
    }

    pillRightClickAction: () => {
        root.fetchAllData(true, true);
        if (typeof ToastService !== "undefined")
            ToastService.showInfo("PortWatch VI: refreshing Lab & tracker scores…");
    }

    horizontalBarPill: Component {
        Row {
            spacing: Theme.spacingXS

            DIcon {
                name: "sports_esports"
                size: root.iconSize
                color: root.pillIconAccent
                anchors.verticalCenter: parent.verticalCenter
            }

            StyledText {
                visible: root.horizontalRepoLabel.length > 0
                text: root.horizontalRepoLabel
                width: Math.min(implicitWidth, Theme.buttonHeightM * 3)
                elide: Text.ElideRight
                font.pixelSize: root.textSize
                font.weight: Font.Medium
                color: Theme.widgetTextColor
                wrapMode: Text.NoWrap
                anchors.verticalCenter: parent.verticalCenter
            }

            NumericText {
                visible: root.horizontalPctLabel.length > 0
                text: root.horizontalPctLabel
                font.pixelSize: root.textSize
                font.weight: Font.Bold
                color: (root.hasData && root.barLeader && root.barLeader.playable) ? Theme.primary : Theme.widgetTextColor
                anchors.verticalCenter: parent.verticalCenter
            }
        }
    }

    verticalBarPill: Component {
        Column {
            spacing: Theme.spacingXXS

            DIcon {
                name: "sports_esports"
                size: root.iconSize
                color: root.pillIconAccent
                anchors.horizontalCenter: parent.horizontalCenter
            }

            NumericText {
                text: root.verticalPillText
                font.pixelSize: root.textSize
                font.weight: Font.Medium
                color: (root.hasData && root.barLeader && root.barLeader.playable) ? Theme.primary : Theme.widgetTextColor
                anchors.horizontalCenter: parent.horizontalCenter
            }
        }
    }

    popoutWidth: Theme.buttonHeightM * 9

    popoutContent: Component {
        PopoutComponent {
            id: popout

            property string selectedEffortId: ""
            property string selectedLabId: ""
            property string selectedLabTab: ""
            readonly property var selectedEffort: root.findEffortById(selectedEffortId)
            readonly property var selectedLabBuild: root.findLabBuildById(selectedLabId, selectedLabTab)
            readonly property bool inDetail: selectedEffort !== null || selectedLabBuild !== null

            headerText: "PortWatch VI"
            detailsText: {
                if (root.isFetchingAny && !root.hasData)
                    return "Loading GTA VI PC port tracker…";
                const parts = [];
                if (root.labModel && root.labModel.updatedAgo)
                    parts.push("Lab " + root.labModel.updatedAgo);
                if (root.model && root.model.updatedAgo)
                    parts.push("Tracker " + root.model.updatedAgo);
                parts.push("portwatch-vi.xyz");
                return parts.join(" • ");
            }

            headerActions: Component {
                Row {
                    spacing: Theme.spacingXXS

                    DActionButton {
                        iconName: "refresh"
                        iconColor: root.isFetchingAny ? Theme.primary : Theme.onSurfaceVariant
                        tooltipText: "Refresh data"
                        enabled: !root.isFetchingAny
                        onClicked: root.fetchAllData(true, true)
                    }

                    DActionButton {
                        iconName: "science"
                        iconColor: Theme.onSurfaceVariant
                        tooltipText: "Open PortWatch Lab"
                        onClicked: root.openExternalUrl(root.labPageUrl)
                    }

                    DActionButton {
                        iconName: "public"
                        iconColor: Theme.onSurfaceVariant
                        tooltipText: "Open portwatch-vi.xyz"
                        onClicked: root.openExternalUrl(root.siteUrl)
                    }
                }
            }

            Connections {
                target: popout.parentPopout
                enabled: popout.parentPopout !== null
                function onShouldBeVisibleChanged() {
                    root._popoutVisible = popout.parentPopout.shouldBeVisible;
                    if (popout.parentPopout.shouldBeVisible) {
                        popout.selectedEffortId = "";
                        popout.selectedLabId = "";
                        globalActiveTab.set(root.defaultTab);
                        root._relativeTick++;
                        root.maybeBackgroundRefresh();
                        root.maybeFetchMods();
                    }
                }
            }

            Timer {
                id: relativeTimeTimer
                interval: 60 * 1000
                repeat: true
                running: root.hasData && popout.parentPopout !== null && popout.parentPopout.shouldBeVisible
                onTriggered: root._relativeTick++
            }

            component TabChip: StyledRect {
                id: tabChip
                required property var modelData
                readonly property bool selected: root.effectiveTab === modelData.key && !popout.inDetail

                width: (tabRow.width - tabRow.spacing * 2) / 3
                height: Theme.buttonHeightXS
                radius: Theme.fullRadius(width, height)
                color: tabChip.selected ? Theme.selectedContainer : Theme.chipSurface
                border.width: Theme.outlineWidth
                border.color: tabChip.selected ? Theme.withAlpha(Theme.primary, 0.45) : Theme.outlineVariant

                StateLayer {
                    anchors.fill: parent
                    onClicked: {
                        popout.selectedEffortId = "";
                        popout.selectedLabId = "";
                        root.setActiveTab(tabChip.modelData.key);
                    }
                }

                StyledText {
                    anchors.centerIn: parent
                    width: Math.min(implicitWidth, parent.width - Theme.spacingS * 2)
                    text: tabChip.modelData.label
                    font.pixelSize: Theme.fontSizeSmall
                    font.weight: tabChip.selected ? Theme.fontWeightMedium : Font.Normal
                    color: tabChip.selected ? Theme.onSelectedContainer : Theme.onSurfaceVariant
                    horizontalAlignment: Text.AlignHCenter
                    elide: Text.ElideRight
                }
            }

            Column {
                width: parent.width
                spacing: Theme.spacingS

                Row {
                    id: tabRow
                    width: parent.width
                    spacing: Theme.spacingXS

                    Repeater {
                        model: [
                            { key: "lab", label: "PortWatch Lab" },
                            { key: "tracker", label: "Repos" },
                            { key: "activity", label: "Teams & News" }
                        ]

                        delegate: TabChip {}
                    }
                }

                LabListView {
                    id: labListView
                    visible: root.effectiveTab === "lab" && !popout.inDetail
                    width: parent.width
                    labModelObj: root.labModel
                    rtMode: globalLabRtMode.value || ""
                    sortBy: globalLabSort.value || "score"
                    isLoading: root.isFetchingCommunity
                    errorText: root.labError
                    popoutVisible: popout.parentPopout === null || popout.parentPopout.shouldBeVisible

                    onBuildSelected: (buildId, tab) => {
                        popout.selectedEffortId = "";
                        popout.selectedLabTab = tab || "";
                        popout.selectedLabId = buildId;
                        Qt.callLater(() => labDetailView.resetScroll());
                    }

                    onRtModeRequested: nextMode => globalLabRtMode.set(nextMode)
                    onSortChanged: nextSort => globalLabSort.set(nextSort)
                    onRetryRequested: root.fetchAllData(true, true)
                    onOpenUrlRequested: url => root.openExternalUrl(url)
                }

                LabDetailView {
                    id: labDetailView
                    visible: popout.selectedLabBuild !== null
                    width: parent.width
                    build: popout.selectedLabBuild
                    modsModel: root.modsModel
                    openUrlFn: url => root.openExternalUrl(url)

                    onBackRequested: popout.selectedLabId = ""
                    onOpenUrlRequested: url => root.openExternalUrl(url)
                }

                RepoListView {
                    id: listView
                    visible: root.effectiveTab === "tracker" && !popout.inDetail
                    width: parent.width
                    modelDataObj: root.model
                    activeFilter: globalActiveFilter.value || "race"
                    activeGpu: globalTrackerGpu.value || ""
                    activeSort: globalTrackerSort.value || "score"
                    isLoading: root.isFetchingTracker
                    errorText: root.trackerError
                    popoutVisible: popout.parentPopout === null || popout.parentPopout.shouldBeVisible

                    onEffortSelected: effortId => {
                        popout.selectedLabId = "";
                        popout.selectedEffortId = effortId;
                        Qt.callLater(() => detailView.resetScroll());
                    }

                    onFilterChanged: nextFilter => globalActiveFilter.set(nextFilter)
                    onGpuChanged: nextGpu => globalTrackerGpu.set(nextGpu)
                    onSortChanged: nextSort => globalTrackerSort.set(nextSort)
                    onRetryRequested: root.fetchAllData(true, false)
                }

                RepoDetailView {
                    id: detailView
                    visible: popout.selectedEffort !== null
                    width: parent.width
                    effort: popout.selectedEffort
                    openUrlFn: url => root.openExternalUrl(url)

                    onBackRequested: popout.selectedEffortId = ""
                    onLabBuildSelected: buildId => {
                        popout.selectedEffortId = "";
                        root.setActiveTab("lab");
                        popout.selectedLabTab = "";
                        popout.selectedLabId = buildId;
                        Qt.callLater(() => labDetailView.resetScroll());
                    }
                }

                ActivityView {
                    id: activityView
                    visible: root.effectiveTab === "activity" && !popout.inDetail
                    width: parent.width
                    activityObj: root.activityModel
                    modsObj: root.modsModel
                    modsLoading: root.isFetchingMods
                    modsError: root.modsError
                    modsErrorText: root.modsErrorText

                    onOpenUrlRequested: url => root.openExternalUrl(url)
                    onModsRetryRequested: root.fetchModsData(true)
                    onLabBuildSelected: buildId => {
                        root.setActiveTab("lab");
                        popout.selectedLabTab = "";
                        popout.selectedLabId = buildId;
                        Qt.callLater(() => labDetailView.resetScroll());
                    }
                }
            }
        }
    }
}
