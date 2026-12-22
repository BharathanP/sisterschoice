class ApiFeatures {
  constructor(query, queryString) {
    this.query = query;
    this.queryString = queryString;
  }

  search() {
    if (this.queryString.search) {
      const keyword = this.queryString.search.trim();
      this.query = this.query.find({
        $or: [
          { name: { $regex: keyword, $options: 'i' } },
          { tamilName: { $regex: keyword, $options: 'i' } },
          { shortDescription: { $regex: keyword, $options: 'i' } },
          { tags: { $regex: keyword, $options: 'i' } },
        ],
      });
    }
    return this;
  }

  filter() {
    const queryCopy = { ...this.queryString };

    // Remove fields handled separately
    const removeFields = ['search', 'sort', 'page', 'limit', 'fields'];
    removeFields.forEach((key) => delete queryCopy[key]);

    const filterObj = {};

    // Filter by Category
    if (queryCopy.category) {
      filterObj.category = queryCopy.category;
    }

    // Filter by Price range (minPrice / maxPrice)
    if (queryCopy.minPrice || queryCopy.maxPrice) {
      filterObj.price = {};
      if (queryCopy.minPrice) filterObj.price.$gte = Number(queryCopy.minPrice);
      if (queryCopy.maxPrice) filterObj.price.$lte = Number(queryCopy.maxPrice);
    }

    // Filter by Tags (e.g. sugar-free, jaggery-based)
    if (queryCopy.tag) {
      filterObj.tags = queryCopy.tag;
    }

    // Filter by minimum rating
    if (queryCopy.rating) {
      filterObj.rating = { $gte: Number(queryCopy.rating) };
    }

    // Filter by featured status
    if (queryCopy.isFeatured !== undefined) {
      filterObj.isFeatured = queryCopy.isFeatured === 'true';
    }

    // Active products only by default for public
    if (queryCopy.isActive !== undefined) {
      filterObj.isActive = queryCopy.isActive === 'true';
    } else {
      filterObj.isActive = true;
    }

    this.query = this.query.find(filterObj);
    return this;
  }

  sort() {
    if (this.queryString.sort) {
      switch (this.queryString.sort) {
        case 'price-asc':
          this.query = this.query.sort('price');
          break;
        case 'price-desc':
          this.query = this.query.sort('-price');
          break;
        case 'rating':
          this.query = this.query.sort('-rating');
          break;
        case 'newest':
          this.query = this.query.sort('-createdAt');
          break;
        case 'popular':
          this.query = this.query.sort('-numReviews');
          break;
        default:
          this.query = this.query.sort('-createdAt');
      }
    } else {
      this.query = this.query.sort('-createdAt');
    }
    return this;
  }

  paginate(resultsPerPage = 12) {
    const currentPage = Number(this.queryString.page) || 1;
    const limit = Number(this.queryString.limit) || resultsPerPage;
    const skip = limit * (currentPage - 1);

    this.query = this.query.limit(limit).skip(skip);
    return this;
  }
}

module.exports = ApiFeatures;
