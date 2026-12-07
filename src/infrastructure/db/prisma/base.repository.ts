import { PrismaClient } from '@prisma/client';
import { injectable } from 'inversify';

export interface PrismaModelDelegate<
  TModel = any,
  TCreateInput = any,
  TWhereUniqueInput = { id: string },
> {
  findUnique(args: { where: TWhereUniqueInput }): Promise<TModel | null>;
  create(args: { data: TCreateInput }): Promise<TModel>;
  delete(args: { where: TWhereUniqueInput }): Promise<TModel>;
}

@injectable()
export abstract class BaseRepository<
  TModel = any,
  TCreateInput = any,
  TDelegate extends PrismaModelDelegate<TModel, TCreateInput> =
    PrismaModelDelegate<TModel, TCreateInput>,
> {
  constructor(
    protected readonly prisma: PrismaClient,
    protected readonly model?: TDelegate
  ) {}

  async findById(id: string): Promise<TModel | null> {
    if (!this.model) {
      throw new Error('Model delegate not provided to BaseRepository');
    }
    return this.model.findUnique({ where: { id } });
  }

  async create(data: TCreateInput): Promise<TModel> {
    if (!this.model) {
      throw new Error('Model delegate not provided to BaseRepository');
    }
    return this.model.create({ data });
  }

  async deleteById(id: string): Promise<void> {
    if (!this.model) {
      throw new Error('Model delegate not provided to BaseRepository');
    }
    await this.model.delete({ where: { id } });
  }
}

// import { PrismaClient } from '@prisma/client';
// import { injectable } from 'inversify';

// @injectable()
// export class BaseRepository {
//   constructor(protected readonly prisma: PrismaClient) {}

//   async findById(id: string): Promise<T | null> {}
//   async create(T: T): Promise<T>;
// }
