import React, { useCallback } from 'react'
import useSettingsManager from 'src/plugin/app/hooks/useSettingsManager'
import useUserPluginSettings from 'src/plugin/app/hooks/useUserPluginSettings'
import { defaultTldrawOptions } from 'tldraw'
import CameraOptionsSettings from './CameraOptionsSettings'
import { Group, Setting } from '@obsidian-plugin-toolkit/react/components/setting/group'
import { Dropdown, Text, ExtraButton, Toggle } from '@obsidian-plugin-toolkit/react/components'

function TldrawEditorOptionsGroup() {
	const settingsManager = useSettingsManager()
	const settings = useUserPluginSettings(settingsManager)

	const onLaserDelayMsChange = useCallback(
		async (value: string) => {
			const parsedValue = parseInt(value)
			if (Number.isNaN(parsedValue)) return
			await settingsManager.updateLaserDelayMs(parsedValue)
		},
		[settingsManager]
	)

	const resetLaserDelayMs = useCallback(async () => {
		await settingsManager.updateLaserDelayMs(undefined)
	}, [settingsManager])

	const onLaserKeepDelay = useCallback(
		async (value: boolean) => {
			await settingsManager.updateLaserKeepDelayAfterStop(value)
		},
		[settingsManager]
	)

	const resetLaserKeepDelay = useCallback(async () => {
		await settingsManager.updateLaserKeepDelayAfterStop(undefined)
	}, [settingsManager])

	const onForceMobileChange = useCallback(
		async (value: boolean) => {
			await settingsManager.updateForceMobile(value)
		},
		[settingsManager]
	)

	const onStrokeWidthChange = useCallback(
		async (value: string) => {
			const parsedValue = parseFloat(value)
			if (!Number.isFinite(parsedValue) || parsedValue <= 0) return
			await settingsManager.updateStrokeWidth(parsedValue)
		},
		[settingsManager]
	)

	const resetStrokeWidth = useCallback(async () => {
		await settingsManager.updateStrokeWidth(undefined)
	}, [settingsManager])

	return (
		<>
			<Setting
				slots={{
					name: 'Laser delay',
					desc: 'The delay for the laser tool in milliseconds.',
					control: (
						<>
							<Text
								value={`${settings.tldrawOptions?.laserDelayMs ?? ''}`}
								placeholder={`${defaultTldrawOptions.laserDelayMs}`}
								onChange={onLaserDelayMsChange}
							/>
							<ExtraButton icon={'reset'} tooltip={'reset'} onClick={resetLaserDelayMs} />
						</>
					),
				}}
			/>
			<Setting
				slots={{
					name: 'Force compact (mobile) layout',
					desc: 'Use the compact mobile layout on desktop. Useful in narrow panes and sidebars. Applies when a drawing is opened.',
					control: (
						<Toggle
							value={!!settings.tldrawOptions?.forceMobile}
							onChange={onForceMobileChange}
						/>
					),
				}}
			/>
			<Setting
				slots={{
					name: 'Laser keep delay after stop',
					desc: 'Keep the laser delay lingering after stopping the laser tool.',
					control: (
						<>
							<Toggle
								value={!!settings.tldrawOptions?.laserKeepDelayAfterStop}
								onChange={onLaserKeepDelay}
							/>
							<ExtraButton icon={'reset'} tooltip={'reset'} onClick={resetLaserKeepDelay} />
						</>
					),
				}}
			/>
			<Setting
				slots={{
					name: 'Stroke width',
					desc: 'Base stroke width for all shapes. Lower makes every stroke thinner. Leave empty for the tldraw default (2). Clearing the value applies when a drawing is reopened.',
					control: (
						<>
							<Text
								value={`${settings.tldrawOptions?.strokeWidth ?? ''}`}
								placeholder="2"
								onChange={onStrokeWidthChange}
							/>
							<ExtraButton icon={'reset'} tooltip={'reset'} onClick={resetStrokeWidth} />
						</>
					),
				}}
			/>
		</>
	)
}

function ClipboardOptionsGroup() {
	const settingsManager = useSettingsManager()
	const settings = useUserPluginSettings(settingsManager)
	const onPasteAtCursor = useCallback(
		async (value: boolean) => {
			await settingsManager.updatePasteAtCursor(value)
		},
		[settingsManager]
	)

	const resetPasteAtCursor = useCallback(async () => {
		await settingsManager.updatePasteAtCursor(undefined)
	}, [settingsManager])
	return (
		<>
			<Setting
				slots={{
					name: 'Paste at cursor',
					desc: (
						<>
							This can be accessed in the editor by navigating the menu:
							<br />
							<code>{'Menu > Preferences > Paste at cursor'}</code>
						</>
					),
					control: (
						<>
							<Toggle
								value={!!settings.clipboard?.pasteAtCursor}
								onChange={onPasteAtCursor}
							/>
							<ExtraButton icon={'reset'} tooltip={'reset'} onClick={resetPasteAtCursor} />
						</>
					),
				}}
			/>
		</>
	)
}

const TOOLBAR_TOOLS = [
	{ id: 'select', label: 'Select' },
	{ id: 'hand', label: 'Hand' },
	{ id: 'draw', label: 'Draw' },
	{ id: 'eraser', label: 'Eraser' },
	{ id: 'arrow', label: 'Arrow' },
	{ id: 'text', label: 'Text' },
	{ id: 'note', label: 'Note' },
	{ id: 'asset', label: 'Asset' },
	{ id: 'rectangle', label: 'Rectangle' },
	{ id: 'ellipse', label: 'Ellipse' },
	{ id: 'triangle', label: 'Triangle' },
	{ id: 'diamond', label: 'Diamond' },
	{ id: 'hexagon', label: 'Hexagon' },
	{ id: 'oval', label: 'Oval' },
	{ id: 'rhombus', label: 'Rhombus' },
	{ id: 'star', label: 'Star' },
	{ id: 'cloud', label: 'Cloud' },
	{ id: 'heart', label: 'Heart' },
	{ id: 'x-box', label: 'X-box' },
	{ id: 'check-box', label: 'Check-box' },
	{ id: 'arrow-left', label: 'Arrow left' },
	{ id: 'arrow-up', label: 'Arrow up' },
	{ id: 'arrow-down', label: 'Arrow down' },
	{ id: 'arrow-right', label: 'Arrow right' },
	{ id: 'line', label: 'Line' },
	{ id: 'highlight', label: 'Highlight' },
	{ id: 'laser', label: 'Laser' },
	{ id: 'frame', label: 'Frame' },
	{ id: 'lasso-select', label: 'Lasso select' },
] as const

function ToolbarOptionsGroup() {
	const settingsManager = useSettingsManager()
	const settings = useUserPluginSettings(settingsManager)
	const disabledToolbarTools = settings.tldrawOptions?.disabledToolbarTools ?? []

	const onToolbarOrientationChange = useCallback(
		async (value: string) => {
			if (value !== 'horizontal' && value !== 'vertical') return
			await settingsManager.updateToolbarOrientation(value)
		},
		[settingsManager]
	)

	const onToolEnabledChange = useCallback(
		(toolId: string) =>
			async (enabled: boolean) => {
				await settingsManager.updateToolbarToolEnabled(toolId, enabled)
			},
		[settingsManager]
	)

	return (
		<>
			<Setting
				slots={{
					name: 'Toolbar orientation',
					desc: 'Whether the toolbar is horizontal or vertical. Changes to which tools are shown apply when a drawing is opened.',
					control: (
						<Dropdown
							options={{ horizontal: 'Horizontal', vertical: 'Vertical' }}
							value={settings.tldrawOptions?.toolbarOrientation ?? 'horizontal'}
							onChange={onToolbarOrientationChange}
						/>
					),
				}}
			/>
			{TOOLBAR_TOOLS.map((tool) => (
				<Setting
					key={tool.id}
					slots={{
						name: tool.label,
						control: (
							<Toggle
								value={!disabledToolbarTools.includes(tool.id)}
								onChange={onToolEnabledChange(tool.id)}
							/>
						),
					}}
				/>
			))}
		</>
	)
}

export default function TldrawEditorOptions() {
	return (
		<>
			<Group heading='Clipboard options'>
				<ClipboardOptionsGroup />
			</Group>
			<Group heading='Pointer options'>
				<TldrawEditorOptionsGroup />
			</Group>
			<Group heading='Toolbar options'>
				<ToolbarOptionsGroup />
			</Group>
			<Group heading='Camera options'>
				<CameraOptionsSettings />
			</Group>
		</>
	)
}
