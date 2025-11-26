import Tag from '#models/tag'
import User from '#models/user'
import { BaseModel, belongsTo, column, manyToMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, ManyToMany } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'

export default class Document extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare title: string

  @column()
  declare description: string | null

  @column({ columnName: 'mime_type' })
  declare mimeType: string

  @column()
  declare size: number

  @column()
  declare url: string

  @column({ columnName: 'file_path' })
  declare filePath: string

  @column({ columnName: 'created_by' })
  declare createdBy: number

  @column.dateTime({ autoCreate: true, columnName: 'created_at' })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true, columnName: 'updated_at' })
  declare updatedAt: DateTime

  @belongsTo(() => User, {
    foreignKey: 'createdBy',
  })
  declare creator: BelongsTo<typeof User>

  @manyToMany(() => Tag, {
    pivotTable: 'document_tags',
  })
  declare tags: ManyToMany<typeof Tag>
}
