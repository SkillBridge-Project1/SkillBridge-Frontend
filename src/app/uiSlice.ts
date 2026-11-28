import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface UiState {
  isMobileMenuOpen: boolean;
  lastExploreSearch: string;
}

const initialState: UiState = {
  isMobileMenuOpen: false,
  lastExploreSearch: '',
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setMobileMenuOpen(state, action: PayloadAction<boolean>) {
      state.isMobileMenuOpen = action.payload;
    },
    toggleMobileMenu(state) {
      state.isMobileMenuOpen = !state.isMobileMenuOpen;
    },
    setLastExploreSearch(state, action: PayloadAction<string>) {
      state.lastExploreSearch = action.payload;
    },
  },
});

export const { setMobileMenuOpen, toggleMobileMenu, setLastExploreSearch } = uiSlice.actions;
export default uiSlice.reducer;
