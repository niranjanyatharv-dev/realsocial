class SearchService {
  async processNaturalLanguage(query) {
    const rawQuery = query;
    query = query.toLowerCase();
    
    // Structured Filters Object supporting Multi-Asset (Real Estate & Vehicles)
    const filters = {
      assetCategory: 'property', // 'property' | 'car' | 'bike' | 'ev'
      city: null,
      locality: null,
      budget: null,
      configuration: null,
      propertyType: 'Any',
      vehicleType: null,
      fuelType: null,
      transmission: null,
      modelName: null,
      isBulkBuy: query.includes('bulk') || query.includes('group') || query.includes('pool')
    };

    // Detect if this is a Vehicle query
    const vehicleKeywords = ['car', 'bike', 'scooter', 'ev', 'suv', 'sedan', 'thar', 'curvv', 'hunter', 'creta', 'bullet', 'nexon', 'electric bike', 'electric scooter'];
    const isVehicleQuery = vehicleKeywords.some(keyword => query.includes(keyword));

    if (isVehicleQuery) {
      if (query.includes('bike') || query.includes('scooter') || query.includes('hunter') || query.includes('bullet') || query.includes('ola')) {
        filters.assetCategory = 'bike';
        filters.vehicleType = query.includes('scooter') ? 'Electric Scooter' : 'Motorcycle';
      } else {
        filters.assetCategory = 'car';
        filters.vehicleType = query.includes('suv') || query.includes('thar') || query.includes('creta') ? 'SUV' : 'Car';
      }

      // Fuel Type
      if (query.includes('electric') || query.includes('ev')) filters.fuelType = 'Electric (EV)';
      else if (query.includes('diesel')) filters.fuelType = 'Diesel';
      else if (query.includes('petrol')) filters.fuelType = 'Petrol';
      else if (query.includes('hybrid')) filters.fuelType = 'Hybrid';

      // Specific models
      if (query.includes('thar')) filters.modelName = 'Mahindra Thar Roxx';
      else if (query.includes('curvv')) filters.modelName = 'Tata Curvv EV';
      else if (query.includes('hunter')) filters.modelName = 'Royal Enfield Hunter 350';
      else if (query.includes('creta')) filters.modelName = 'Hyundai Creta';
      else if (query.includes('ola')) filters.modelName = 'Ola S1 Pro';

      // Vehicle Budgets
      if (query.includes('under 1.5 l') || query.includes('under 1.5 lakh')) {
        filters.budget = { max: 150000, label: 'Under ₹1.5 Lakh' };
      } else if (query.includes('under 2 l') || query.includes('under 2 lakh')) {
        filters.budget = { max: 200000, label: 'Under ₹2 Lakh' };
      } else if (query.includes('under 15 l') || query.includes('under 15 lakh')) {
        filters.budget = { max: 1500000, label: 'Under ₹15 Lakh' };
      } else if (query.includes('under 20 l') || query.includes('under 20 lakh')) {
        filters.budget = { max: 2000000, label: 'Under ₹20 Lakh' };
      }
    } else {
      // Real Estate Configuration (e.g., "3 BHK")
      const bhkMatch = query.match(/(\d+)\s*bhk/);
      if (bhkMatch) filters.configuration = `${bhkMatch[1]} BHK`;

      // Property Type
      if (query.includes('villa')) filters.propertyType = 'Villa';
      else if (query.includes('plot')) filters.propertyType = 'Plot';
      else if (query.includes('commercial')) filters.propertyType = 'Commercial';
      else filters.propertyType = 'Apartment';
    }

    // Extract City
    const cities = ['pune', 'mumbai', 'bangalore', 'delhi', 'noida'];
    for (const city of cities) {
      if (query.includes(city)) {
        filters.city = city.charAt(0).toUpperCase() + city.slice(1);
        break;
      }
    }

    // Extract Locality
    const localities = ['hinjewadi', 'wakad', 'baner', 'andheri', 'whitefield'];
    for (const loc of localities) {
      if (query.includes(loc)) {
        filters.locality = loc.charAt(0).toUpperCase() + loc.slice(1);
        break;
      }
    }

    // Property Budget
    if (!filters.budget) {
      if (query.includes('under 1 cr') || query.includes('under 1 crore')) {
        filters.budget = { max: 10000000, label: 'Under ₹1 Cr' };
      } else if (query.includes('50 l') || query.includes('50 lakh')) {
        filters.budget = { max: 5000000, label: 'Under ₹50 L' };
      }
    }

    return filters;
  }

  async getAll(filters = {}) {
    return [];
  }

  async create(data) {
    return { id: 'mock-id', ...data };
  }

  async getById(id) {
    return { id };
  }
}

module.exports = new SearchService();
