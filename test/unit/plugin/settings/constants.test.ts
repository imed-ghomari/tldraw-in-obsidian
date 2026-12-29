import { describe, expect, it } from 'vitest'
import {
	getVerticalToolbarSizing,
	TOOLBAR_ITEM_PX,
	TOOLBAR_TOOLS,
} from 'src/plugin/settings/constants'

describe('TOOLBAR_TOOLS', () => {
	it('has unique ids', () => {
		const ids = TOOLBAR_TOOLS.map((tool) => tool.id)
		expect(new Set(ids).size).toBe(ids.length)
	})
})

describe('getVerticalToolbarSizing', () => {
	it('returns no sizing override when no tools are enabled', () => {
		expect(getVerticalToolbarSizing(0)).toEqual({})
	})

	it('scales the item range to the enabled tool count at one item per TOOLBAR_ITEM_PX', () => {
		expect(getVerticalToolbarSizing(8)).toEqual({
			minItems: 1,
			maxItems: 8,
			minSizePx: TOOLBAR_ITEM_PX,
			maxSizePx: TOOLBAR_ITEM_PX * 8,
		})
		expect(getVerticalToolbarSizing(30).maxSizePx).toBe(TOOLBAR_ITEM_PX * 30)
	})
})
