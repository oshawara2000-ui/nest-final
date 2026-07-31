import type { UpdateOptions } from "mongodb";
import {
  Model,
  type CreateOptions,
  type ProjectionType,
  type QueryFilter,
  type QueryOptions,
  type UpdateQuery,
} from "mongoose";


abstract class dbrepo<T> {
  constructor( private model:Model<T>) {}

  public async create({
    data,
    options,
  }: {
    data: any;
    options?: CreateOptions;
  }) {
    return await this.model.create(data, options);
  }

  public async findone({
    filter,
    projection,
    options,
  }: {
    filter?: QueryFilter<T>;
    projection?: ProjectionType<T> | null | undefined;
    options?: QueryOptions<T>;
  }) {
    return await this.model.findOne(filter, projection, options);
  }

  public async findoneandupdate({
    filter,
    update,
    options,
  }: {
    filter?: QueryFilter<T>;
    update?: UpdateQuery<T>;
    options?: QueryOptions<T>;
  }) {
    return await this.model.findOneAndUpdate(filter, update, options);
  }

  public async find({
    filter,
    projection,
    options,
  }: {
    filter?: QueryFilter<T>;
    projection?: ProjectionType<T> | null | undefined;
    options?: QueryOptions<T>;
  }) {
    return await this.model.find(filter, projection, options);
  }
  public async updateone({
    filter,
    update,
    options,
  }: {
    filter: QueryFilter<T>;
    update: UpdateQuery<T>;
    options?: UpdateOptions;
  }) {
    return await this.model.updateOne(filter, update, options);
  }

  getDBdoc(data: T) {
    return new this.model(data);
  }

  public async findbyid({
    id,
    projection,
    options,
  }: {
    id: any;
    projection?: ProjectionType<T> | null | undefined;
    options?: QueryOptions<T>;
  }) {
    return await this.model.findById(id, projection, options);
  }

  async paginate({
    filter,
    projection,
    options,
    page = 1,
    limit = 3,
  }: {
    filter?: QueryFilter<T>;
    projection?: ProjectionType<T> | null | undefined;
    options?: QueryOptions<T>;
    page?: number;
    limit?: number;
  }) {
    const docs = await this.model
      .find(filter, projection, options)
      .skip((page - 1) * limit)
      .limit(limit);

    const countdocs = await this.model.countDocuments(filter);
    return {
      docs,
      page,
      totaldocs: countdocs,
      totalpages: Math.ceil(countdocs / limit),
    };
  }
}

export default dbrepo;
