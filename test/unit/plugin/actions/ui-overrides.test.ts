import { describe, expect, it, vi } from 'vitest'
import type { Editor, TLUiActionsContextType } from 'tldraw'
import type TldrawPlugin from 'src/plugin/TldrawPlugin'
import { downloadBlob } from 'src/plugin/actions/file'
import { applyDisabledToolbarTools, uiOverrides } from 'src/plugin/actions/ui-overrides'

vi.mock('src/plugin/actions/file', () => ({
	downloadBlob: vi.fn(async () => undefined),
	getSaveFileCopyAction: vi.fn(() => ({ id: 'save-file-copy' })),
	getSaveFileCopyInVaultAction: vi.fn(() => ({ id: 'save-file-copy-in-vault' })),
	importFileAction: vi.fn(() => ({ id: 'open-file' })),
	OPEN_FILE_ACTION: 'open-file',
	SAVE_FILE_COPY_ACTION: 'save-file-copy',
	SAVE_FILE_COPY_IN_VAULT_ACTION: 'save-file-copy-in-vault',
}))

function buildActions(trackEvent: ReturnType<typeof vi.fn>, shapeIds: string[]) {
	const blob = new Blob(['x'], { type: 'image/png' })
	const editor = {
		getCurrentPageShapeIds: () => new Set(shapeIds),
		toImage: vi.fn(async () => ({ blob })),
	} as unknown as Editor
	const plugin = {} as TldrawPlugin
	const overrides = uiOverrides(plugin, trackEvent as never)
	const actions = overrides.actions!(editor, {} as TLUiActionsContextType, {
		msg: () => 'Untitled',
		addToast: vi.fn(),
		paste: vi.fn(),
	} as never)
	return { actions, editor, blob, plugin }
}

describe('applyDisabledToolbarTools', () => {
	it('removes disabled toolbar tools and keeps the rest', () => {
		const plugin = {
			settingsManager: {
				settings: { tldrawOptions: { disabledToolbarTools: ['text', 'draw'] } },
			},
		} as unknown as TldrawPlugin
		const tools = applyDisabledToolbarTools(plugin, {
			select: { id: 'select' },
			draw: { id: 'draw' },
			text: { id: 'text' },
			'lasso-select': { id: 'lasso-select' },
		})
		expect(tools.select).toBeDefined()
		expect(tools['lasso-select']).toBeDefined()
		expect(tools.draw).toBeUndefined()
		expect(tools.text).toBeUndefined()
	})

	it('keeps all tools when none are disabled', () => {
		const plugin = {
			settingsManager: { settings: { tldrawOptions: {} } },
		} as unknown as TldrawPlugin
		const tools = applyDisabledToolbarTools(plugin, { draw: { id: 'draw' } })
		expect(tools.draw).toBeDefined()
	})
})

describe('uiOverrides export-all-as actions', () => {
	it('reports the export to the provided event handler and downloads the image', async () => {
		const trackEvent = vi.fn()
		const { actions, blob, plugin } = buildActions(trackEvent, ['shape:a'])

		await actions['export-all-as-png'].onSelect('menu')

		expect(trackEvent).toHaveBeenCalledWith('export-all-as', { format: 'png', source: 'menu' })
		expect(downloadBlob).toHaveBeenCalledWith(blob, 'Untitled.png', plugin)
	})

	it('does nothing when the page has no shapes', async () => {
		const trackEvent = vi.fn()
		const { actions } = buildActions(trackEvent, [])

		await actions['export-all-as-svg'].onSelect('menu')

		expect(trackEvent).not.toHaveBeenCalled()
	})
})
