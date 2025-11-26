import Document from '#models/document'
import { cuid } from '@adonisjs/core/helpers'
import type { HttpContext } from '@adonisjs/core/http'
import app from '@adonisjs/core/services/app'
import fs from 'node:fs/promises'

export default class DocumentsController {
  /**
   * Liste tous les documents avec possibilité de recherche
   */
  async index({ request, response }: HttpContext) {
    try {
      const query = request.input('q', '')

      let documentsQuery = Document.query()

      // Charger les relations avec gestion d'erreur
      try {
        documentsQuery = documentsQuery.preload('creator').preload('tags')
      } catch (preloadError) {
        console.error('Erreur lors du chargement des relations:', preloadError)
        // Continuer sans précharger les relations
      }

      if (query) {
        documentsQuery = documentsQuery.where((builder) => {
          builder.where('title', 'like', `%${query}%`).orWhere('description', 'like', `%${query}%`)
        })
      }

      const documents = await documentsQuery.orderBy('created_at', 'desc')

      return response.json({
        success: true,
        items: documents.map((doc) => ({
          id: doc.id,
          title: doc.title,
          description: doc.description,
          mimeType: doc.mimeType,
          size: doc.size,
          url: doc.url,
          tags:
            doc.tags?.map((tag) => ({
              id: tag.id,
              name: tag.name,
            })) || [],
          createdBy: doc.creator?.email || 'Inconnu',
          createdAt: doc.createdAt,
        })),
      })
    } catch (error) {
      console.error('Erreur dans documents.index:', error)
      return response.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération des documents',
        error: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      })
    }
  }

  /**
   * Créer un nouveau document (upload)
   */
  async store({ request, response, auth }: HttpContext) {
    try {
      const user = auth.getUserOrFail()
      const file = request.file('file', {
        size: '50mb',
      })

      if (!file) {
        return response.status(400).json({
          success: false,
          message: 'Aucun fichier fourni',
        })
      }

      const uploadsPath = app.makePath('uploads')
      await fs.mkdir(uploadsPath, { recursive: true })

      const fileName = `${cuid()}.${file.extname}`

      // Déplacer le fichier
      await file.move(uploadsPath, {
        name: fileName,
      })

      // Récupérer les autres données
      const title = request.input('title', file.clientName)
      const description = request.input('description', null)
      const tagIds = request.input('tags', [])

      // Créer l'URL du fichier
      const baseUrl = process.env.APP_URL || 'http://localhost:3000'
      const fileUrl = `${baseUrl}/uploads/${fileName}`

      // Créer le document en base de données
      const document = await Document.create({
        title,
        description,
        mimeType: file.type || 'application/octet-stream',
        size: file.size,
        url: fileUrl,
        filePath: fileName,
        createdBy: user.id,
      })

      // Attacher les tags si fournis
      if (tagIds && tagIds.length > 0) {
        const ids = Array.isArray(tagIds) ? tagIds : JSON.parse(tagIds)
        await document.related('tags').attach(ids)
      }

      await document.load('tags')
      await document.load('creator')

      return response.status(201).json({
        success: true,
        message: 'Document créé avec succès',
        document: {
          id: document.id,
          title: document.title,
          description: document.description,
          mimeType: document.mimeType,
          size: document.size,
          url: document.url,
          tags: document.tags.map((tag) => ({
            id: tag.id,
            name: tag.name,
          })),
          createdBy: document.creator.email,
          createdAt: document.createdAt,
        },
      })
    } catch (error) {
      return response.status(500).json({
        success: false,
        message: 'Erreur lors de la création du document',
        error: error.message,
      })
    }
  }

  /**
   * Afficher un document spécifique
   */
  async show({ params, response }: HttpContext) {
    try {
      const document = await Document.query()
        .where('id', params.id)
        .preload('creator')
        .preload('tags')
        .firstOrFail()

      return response.json({
        success: true,
        document: {
          id: document.id,
          title: document.title,
          description: document.description,
          mimeType: document.mimeType,
          size: document.size,
          url: document.url,
          tags: document.tags.map((tag) => ({
            id: tag.id,
            name: tag.name,
          })),
          createdBy: document.creator.email,
          createdAt: document.createdAt,
        },
      })
    } catch (error) {
      return response.status(404).json({
        success: false,
        message: 'Document non trouvé',
      })
    }
  }

  /**
   * Mettre à jour un document
   */
  async update({ params, request, response, auth }: HttpContext) {
    try {
      const user = auth.getUserOrFail()
      const document = await Document.findOrFail(params.id)

      // Vérifier que l'utilisateur est le créateur
      if (document.createdBy !== user.id) {
        return response.status(403).json({
          success: false,
          message: "Vous n'êtes pas autorisé à modifier ce document",
        })
      }

      const { title, description, tags } = request.only(['title', 'description', 'tags'])

      if (title) document.title = title
      if (description !== undefined) document.description = description

      await document.save()

      // Mettre à jour les tags
      if (tags) {
        const tagIds = Array.isArray(tags) ? tags : JSON.parse(tags)
        await document.related('tags').sync(tagIds)
      }

      await document.load('tags')
      await document.load('creator')

      return response.json({
        success: true,
        message: 'Document mis à jour avec succès',
        document: {
          id: document.id,
          title: document.title,
          description: document.description,
          tags: document.tags.map((tag) => ({
            id: tag.id,
            name: tag.name,
          })),
        },
      })
    } catch (error) {
      return response.status(500).json({
        success: false,
        message: 'Erreur lors de la mise à jour du document',
        error: error.message,
      })
    }
  }

  /**
   * Supprimer un document
   */
  async destroy({ params, response, auth }: HttpContext) {
    try {
      const user = auth.getUserOrFail()
      const document = await Document.findOrFail(params.id)

      // Vérifier que l'utilisateur est le créateur
      if (document.createdBy !== user.id) {
        return response.status(403).json({
          success: false,
          message: "Vous n'êtes pas autorisé à supprimer ce document",
        })
      }

      // Supprimer le fichier physique
      const filePath = app.makePath('uploads', document.filePath)
      try {
        await fs.unlink(filePath)
      } catch (error) {
        console.error('Erreur lors de la suppression du fichier:', error)
      }

      // Supprimer le document de la base de données
      await document.delete()

      return response.json({
        success: true,
        message: 'Document supprimé avec succès',
      })
    } catch (error) {
      return response.status(500).json({
        success: false,
        message: 'Erreur lors de la suppression du document',
        error: error.message,
      })
    }
  }
}
