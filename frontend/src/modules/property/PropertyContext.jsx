import { createContext, useContext, useReducer } from 'react';
import { propertyAPI } from '../../services/api';

const PropertyContext = createContext();

const initialState = {
  properties: [],
  currentProperty: null,
  filters: {
    page: 1,
    limit: 12,
    search: '',
    price_min: '',
    price_max: '',
    bhk: '',
    sort: 'priority_score',
    order: 'desc',
  },
  pagination: {
    current_page: 1,
    total_pages: 1,
    total_count: 0,
    has_next: false,
    has_prev: false,
  },
  isLoading: false,
  error: null,
  compareList: [],
};

function propertyReducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
        error: null,
      };
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        isLoading: false,
      };
    case 'SET_PROPERTIES':
      return {
        ...state,
        properties: action.payload.properties,
        pagination: action.payload.pagination,
        isLoading: false,
        error: null,
      };
    case 'SET_CURRENT_PROPERTY':
      return {
        ...state,
        currentProperty: action.payload,
        isLoading: false,
        error: null,
      };
    case 'UPDATE_FILTERS':
      return {
        ...state,
        filters: {
          ...state.filters,
          ...action.payload,
          page: action.payload.page || 1, // Reset to page 1 when filters change
        },
      };
    case 'ADD_TO_COMPARE':
      if (state.compareList.length >= 4) {
        return state; // Max 4 properties for comparison
      }
      if (state.compareList.find(p => p.id === action.payload.id)) {
        return state; // Already in compare list
      }
      return {
        ...state,
        compareList: [...state.compareList, action.payload],
      };
    case 'REMOVE_FROM_COMPARE':
      return {
        ...state,
        compareList: state.compareList.filter(p => p.id !== action.payload),
      };
    case 'CLEAR_COMPARE':
      return {
        ...state,
        compareList: [],
      };
    case 'UPDATE_PROPERTY_VIEW_COUNT':
      return {
        ...state,
        properties: state.properties.map(property =>
          property.id === action.payload.id
            ? { ...property, view_count: action.payload.view_count }
            : property
        ),
        currentProperty: state.currentProperty?.id === action.payload.id
          ? { ...state.currentProperty, view_count: action.payload.view_count }
          : state.currentProperty,
      };
    default:
      return state;
  }
}

export function PropertyProvider({ children }) {
  const [state, dispatch] = useReducer(propertyReducer, initialState);

  const fetchProperties = async (customFilters = {}) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });

      const filters = { ...state.filters, ...customFilters };

      // Clean filters: remove empty strings, null, undefined
      const cleanFilters = Object.fromEntries(
        Object.entries(filters).filter(([_, v]) => v !== '' && v !== null && v !== undefined)
      );

      const response = await propertyAPI.getProperties(cleanFilters);

      if (response.success) {
        dispatch({
          type: 'SET_PROPERTIES',
          payload: response.data,
        });
      } else {
        throw new Error('Failed to fetch properties');
      }
    } catch (error) {
      dispatch({
        type: 'SET_ERROR',
        payload: error.message || 'Failed to fetch properties',
      });
    }
  };

  const fetchProperty = async (id) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });

      const response = await propertyAPI.getProperty(id);

      if (response.success) {
        dispatch({
          type: 'SET_CURRENT_PROPERTY',
          payload: response.data,
        });

        // Track view
        try {
          const viewResponse = await propertyAPI.trackView(id);
          if (viewResponse.success) {
            dispatch({
              type: 'UPDATE_PROPERTY_VIEW_COUNT',
              payload: {
                id: parseInt(id),
                view_count: viewResponse.data.new_view_count,
              },
            });
          }
        } catch (viewError) {
          console.warn('Failed to track view:', viewError);
        }
      } else {
        throw new Error('Property not found');
      }
    } catch (error) {
      dispatch({
        type: 'SET_ERROR',
        payload: error.message || 'Failed to fetch property',
      });
    }
  };

  const searchProperties = async (searchTerm) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });

      const response = await propertyAPI.searchProperties({ search: searchTerm });

      if (response.success) {
        dispatch({
          type: 'SET_PROPERTIES',
          payload: {
            properties: response.data.properties,
            pagination: {
              current_page: 1,
              total_pages: 1,
              total_count: response.data.total_count,
              has_next: false,
              has_prev: false,
            },
          },
        });
      } else {
        throw new Error('Search failed');
      }
    } catch (error) {
      dispatch({
        type: 'SET_ERROR',
        payload: error.message || 'Search failed',
      });
    }
  };

  const updateFilters = (newFilters) => {
    dispatch({
      type: 'UPDATE_FILTERS',
      payload: newFilters,
    });
  };

  const addToCompare = (property) => {
    dispatch({
      type: 'ADD_TO_COMPARE',
      payload: property,
    });
  };

  const removeFromCompare = (propertyId) => {
    dispatch({
      type: 'REMOVE_FROM_COMPARE',
      payload: propertyId,
    });
  };

  const clearCompare = () => {
    dispatch({ type: 'CLEAR_COMPARE' });
  };

  const value = {
    ...state,
    fetchProperties,
    fetchProperty,
    searchProperties,
    updateFilters,
    addToCompare,
    removeFromCompare,
    clearCompare,
  };

  return (
    <PropertyContext.Provider value={value}>
      {children}
    </PropertyContext.Provider>
  );
}

export function useProperty() {
  const context = useContext(PropertyContext);
  if (!context) {
    throw new Error('useProperty must be used within a PropertyProvider');
  }
  return context;
}