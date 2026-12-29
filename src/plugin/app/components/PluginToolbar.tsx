import * as React from 'react'
import { useTldrawPlugin } from 'src/plugin/app/contexts/plugin'
import useUserPluginSettings from 'src/plugin/app/hooks/useUserPluginSettings'
import { getVerticalToolbarSizing, TOOLBAR_TOOLS } from 'src/plugin/settings/constants'
import { LassoSelectTool } from 'src/tldraw/tools/lasso-select-tool'
import {
	DefaultToolbar,
	DefaultToolbarContent,
	DefaultToolbarProps,
	TldrawUiMenuItem,
	useIsToolSelected,
	useTools,
} from 'tldraw'

/**
 * The toolbar for main tldraw file views: the lasso select tool followed by
 * tldraw's default toolbar content, in the orientation chosen in settings.
 *
 * Follows https://tldraw.dev/examples/lasso-select-tool,
 * https://tldraw.dev/examples/add-tool-to-toolbar and
 * https://tldraw.dev/examples/vertical-toolbar — if the lasso tool item is
 * not registered, fall back to the default toolbar content only. Disabled
 * tools are removed by the `tools` override in ui-overrides, so they never
 * reach this component.
 */
export default function PluginToolbar(props: DefaultToolbarProps) {
	const plugin = useTldrawPlugin()
	const settings = useUserPluginSettings(plugin.settingsManager)
	const tools = useTools()
	const lassoTool = tools[LassoSelectTool.id]
	const isLassoSelected = useIsToolSelected(lassoTool)
	const orientation = settings.tldrawOptions?.toolbarOrientation ?? 'horizontal'
	// Disabled tools are deleted from the tools context, so counting the
	// registered toolbar tools gives the enabled count. The vertical
	// sizing derived from it prevents a one-item overflow that duplicates
	// the last visible tool (see getVerticalToolbarSizing).
	const enabledToolCount = TOOLBAR_TOOLS.filter((tool) => tools[tool.id]).length
	return (
		<DefaultToolbar
			{...props}
			orientation={orientation}
			{...(orientation === 'vertical' ? getVerticalToolbarSizing(enabledToolCount) : {})}
		>
			{lassoTool && <TldrawUiMenuItem {...lassoTool} isSelected={isLassoSelected} />}
			<DefaultToolbarContent />
		</DefaultToolbar>
	)
}
